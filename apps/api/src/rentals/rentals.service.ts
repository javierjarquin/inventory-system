import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { MovementType, Prisma, RentalItem } from '@prisma/client';
import { ERROR_MESSAGES } from '../common/constants/messages';
import { PrismaService } from '../prisma/prisma.service';
import { StockService } from '../stock/stock.service';
import { CreateRentalDto } from './dto/create-rental.dto';
import { ListRentalsDto } from './dto/list-rentals.dto';

const INVALID_RENTAL_DATES = 'Fechas de renta inválidas';
const RETURN_BEFORE_RENTAL = 'La fecha de entrega debe ser posterior a la fecha de renta';

type RentalWithItems = Prisma.RentalGetPayload<{ include: { items: true } }>;

@Injectable()
export class RentalsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly stockService: StockService,
  ) {}

  async create(dto: CreateRentalDto): Promise<RentalWithItems> {
    const rentalDate = new Date(dto.rentalDate);
    const returnDate = new Date(dto.returnDate);

    if (Number.isNaN(rentalDate.getTime()) || Number.isNaN(returnDate.getTime())) {
      throw new BadRequestException(INVALID_RENTAL_DATES);
    }

    if (returnDate < rentalDate) {
      throw new BadRequestException(RETURN_BEFORE_RENTAL);
    }

    return this.prisma.$transaction(async (tx) => {
      const productIds = Array.from(new Set(dto.items.map((item) => item.productId)));
      const products = await tx.product.findMany({
        where: { id: { in: productIds } },
        select: { id: true, name: true },
      });

      if (products.length !== productIds.length) {
        throw new NotFoundException(ERROR_MESSAGES.PRODUCT_NOT_FOUND);
      }

      const productMap = new Map(products.map((p) => [p.id, p.name]));
      const quantityByProduct = new Map<string, number>();
      dto.items.forEach((item) => {
        const current = quantityByProduct.get(item.productId) ?? 0;
        quantityByProduct.set(item.productId, current + item.quantity);
      });

      for (const [productId, totalQuantity] of quantityByProduct) {
        await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${productId}))`;
        const currentStock = await this.stockService.getStockValue(productId, tx);
        if (currentStock < totalQuantity) {
          const productName = productMap.get(productId) ?? 'Producto';
          throw new ConflictException(
            `Stock insuficiente para "${productName}". Disponible: ${currentStock}, Solicitado: ${totalQuantity}`,
          );
        }
      }

      const rental = await tx.rental.create({
        data: {
          customerName: dto.customerName.trim(),
          customerAddress: dto.customerAddress.trim(),
          customerPhone: dto.customerPhone.trim(),
          rentalDate,
          returnDate,
          shippingAmount: dto.shippingAmount ?? 0,
          packageId: dto.packageId ?? null,
        },
      });

      const items: RentalItem[] = [];
      for (const item of dto.items) {
        const createdItem = await tx.rentalItem.create({
          data: {
            rentalId: rental.id,
            productId: item.productId,
            quantity: item.quantity,
            itemAmount: item.itemAmount,
          },
        });
        items.push(createdItem);

        await tx.inventoryMovement.create({
          data: {
            productId: item.productId,
            type: MovementType.OUT,
            quantity: item.quantity,
            reference: `RENTAL:${rental.id}`,
            notes: `Rental item ${createdItem.id}`,
          },
        });
      }

      return { ...rental, items };
    });
  }

  async list(dto: ListRentalsDto): Promise<{ items: RentalWithItems[]; total: number }> {
    if (dto.productId) {
      const product = await this.prisma.product.findUnique({
        where: { id: dto.productId },
      });
      if (!product) {
        throw new NotFoundException(ERROR_MESSAGES.PRODUCT_NOT_FOUND);
      }
    }

    const where: Prisma.RentalWhereInput | undefined = dto.productId
      ? { items: { some: { productId: dto.productId } } }
      : undefined;

    const [items, total] = await this.prisma.$transaction([
      this.prisma.rental.findMany({
        where,
        include: {
          items: true,
          package: {
            include: {
              items: {
                include: {
                  product: true,
                },
              },
            },
          },
        },
        orderBy: { rentalDate: 'desc' },
        skip: dto.offset,
        take: dto.limit,
      }),
      this.prisma.rental.count({ where }),
    ]);

    return { items, total };
  }

  async markItemReturned(itemId: string): Promise<RentalItem> {
    return this.prisma.$transaction(async (tx) => {
      const item = await tx.rentalItem.findUnique({
        where: { id: itemId },
      });
      if (!item) {
        throw new NotFoundException(ERROR_MESSAGES.RENTAL_NOT_FOUND);
      }

      if (item.returnedAt) {
        throw new BadRequestException(ERROR_MESSAGES.RENTAL_ALREADY_RETURNED);
      }

      if (item.cancelledAt) {
        throw new BadRequestException(ERROR_MESSAGES.RENTAL_ALREADY_CANCELLED);
      }

      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${item.productId}))`;

      const updated = await tx.rentalItem.update({
        where: { id: itemId },
        data: { returnedAt: new Date() },
      });

      await tx.inventoryMovement.create({
        data: {
          productId: item.productId,
          type: MovementType.IN,
          quantity: item.quantity,
          reference: `RENTAL:${item.rentalId}`,
          notes: `Return item ${item.id}`,
        },
      });

      return updated;
    });
  }

  async cancelItem(itemId: string): Promise<RentalItem> {
    return this.prisma.$transaction(async (tx) => {
      const item = await tx.rentalItem.findUnique({
        where: { id: itemId },
        include: { rental: true },
      });
      if (!item) {
        throw new NotFoundException(ERROR_MESSAGES.RENTAL_NOT_FOUND);
      }

      if (item.cancelledAt) {
        throw new BadRequestException(ERROR_MESSAGES.RENTAL_ALREADY_CANCELLED);
      }

      if (item.returnedAt) {
        throw new BadRequestException(ERROR_MESSAGES.RENTAL_ALREADY_RETURNED);
      }

      if (item.rental.rentalDate <= new Date()) {
        throw new BadRequestException(ERROR_MESSAGES.RENTAL_CANNOT_CANCEL);
      }

      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${item.productId}))`;

      const updated = await tx.rentalItem.update({
        where: { id: itemId },
        data: { cancelledAt: new Date() },
      });

      await tx.inventoryMovement.create({
        data: {
          productId: item.productId,
          type: MovementType.IN,
          quantity: item.quantity,
          reference: `RENTAL:${item.rentalId}`,
          notes: `Cancel item ${item.id}`,
        },
      });

      return updated;
    });
  }
}
