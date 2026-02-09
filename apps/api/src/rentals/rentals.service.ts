import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { MovementType, Payment, Prisma, RentalItem } from '@prisma/client';
import { ERROR_MESSAGES } from '../common/constants/messages';
import { PrismaService } from '../prisma/prisma.service';
import { StockService } from '../stock/stock.service';
import { AddPaymentDto } from './dto/add-payment.dto';
import { CreateRentalDto } from './dto/create-rental.dto';
import { IncomeReportDto, IncomeReportResponse } from './dto/income-report.dto';
import { ListRentalsDto } from './dto/list-rentals.dto';
import { UpdateDepositDto } from './dto/update-deposit.dto';

const INVALID_RENTAL_DATES = 'Fechas de renta inválidas';
const RETURN_BEFORE_RENTAL = 'La fecha de entrega debe ser posterior a la fecha de renta';

type RentalWithItems = Prisma.RentalGetPayload<{ include: { items: true } }>;
type RentalWithPayments = Prisma.RentalGetPayload<{
  include: {
    items: true;
    payments: true;
    package: {
      include: {
        items: {
          include: {
            product: true;
          };
        };
      };
    };
  };
}>;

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
          depositAmount: dto.depositAmount ?? 0,
          depositStatus: dto.depositAmount && dto.depositAmount > 0 ? 'HELD' : null,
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

      // Crear pago inicial si existe
      const payments: Payment[] = [];
      if (dto.initialPayment && dto.initialPayment.amount > 0) {
        const payment = await tx.payment.create({
          data: {
            rentalId: rental.id,
            amount: dto.initialPayment.amount,
            paymentMethod: dto.initialPayment.paymentMethod,
            notes: dto.initialPayment.notes ?? 'Pago inicial',
          },
        });
        payments.push(payment);
      }

      return { ...rental, items, payments };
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
          payments: { orderBy: { createdAt: 'desc' } },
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

  async addPayment(rentalId: string, dto: AddPaymentDto): Promise<Payment> {
    return this.prisma.$transaction(async (tx) => {
      const rental = await tx.rental.findUnique({
        where: { id: rentalId },
        include: { items: true, payments: true },
      });

      if (!rental) {
        throw new NotFoundException(ERROR_MESSAGES.RENTAL_NOT_FOUND);
      }

      // Calcular totales
      const totalAmount =
        rental.items.reduce((sum, item) => sum + item.itemAmount, 0) +
        rental.shippingAmount;
      const totalPaid = rental.payments.reduce((sum, p) => sum + p.amount, 0);
      const balance = totalAmount - totalPaid;

      if (dto.amount > balance) {
        throw new BadRequestException(
          `El pago de $${dto.amount} excede el saldo pendiente de $${balance}`,
        );
      }

      return await tx.payment.create({
        data: {
          rentalId,
          amount: dto.amount,
          paymentMethod: dto.paymentMethod,
          notes: dto.notes,
        },
      });
    });
  }

  async updateDeposit(rentalId: string, dto: UpdateDepositDto) {
    return this.prisma.$transaction(async (tx) => {
      const rental = await tx.rental.findUnique({ where: { id: rentalId } });

      if (!rental) {
        throw new NotFoundException(ERROR_MESSAGES.RENTAL_NOT_FOUND);
      }

      if (rental.depositAmount === 0) {
        throw new BadRequestException('Esta renta no tiene depósito');
      }

      if (dto.status === 'DEDUCTED' && !dto.deductionReason) {
        throw new BadRequestException(
          'Debe proporcionar una razón para deducir el depósito',
        );
      }

      return await tx.rental.update({
        where: { id: rentalId },
        data: {
          depositStatus: dto.status,
          depositDeductionReason:
            dto.status === 'DEDUCTED' ? dto.deductionReason : null,
          depositReturnedAt: dto.status === 'RETURNED' ? new Date() : null,
        },
      });
    });
  }

  async getIncomeReport(dto: IncomeReportDto): Promise<IncomeReportResponse> {
    const startDate = dto.startDate
      ? new Date(dto.startDate)
      : new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const endDate = dto.endDate ? new Date(dto.endDate) : new Date();

    const rentals = await this.prisma.rental.findMany({
      where: {
        rentalDate: { gte: startDate, lte: endDate },
      },
      include: { items: true, payments: true },
      orderBy: { rentalDate: 'desc' },
    });

    const rentalsData = rentals.map((rental) => {
      const totalAmount =
        rental.items.reduce((sum, item) => sum + item.itemAmount, 0) +
        rental.shippingAmount;
      const totalPaid = rental.payments.reduce((sum, p) => sum + p.amount, 0);
      const balance = totalAmount - totalPaid;
      const paymentStatus: 'PAID' | 'PARTIAL' | 'PENDING' =
        balance === 0 ? 'PAID' : totalPaid > 0 ? 'PARTIAL' : 'PENDING';

      return {
        id: rental.id,
        customerName: rental.customerName,
        rentalDate: rental.rentalDate.toISOString(),
        returnDate: rental.returnDate.toISOString(),
        totalAmount,
        totalPaid,
        balance,
        paymentStatus,
        depositAmount: rental.depositAmount,
        depositStatus: rental.depositStatus,
      };
    });

    const totals = {
      totalRentals: rentals.length,
      totalRevenue: rentalsData.reduce((sum, r) => sum + r.totalAmount, 0),
      totalCollected: rentalsData.reduce((sum, r) => sum + r.totalPaid, 0),
      totalPending: rentalsData.reduce((sum, r) => sum + r.balance, 0),
      totalDepositsHeld: rentals
        .filter((r) => r.depositStatus === 'HELD')
        .reduce((sum, r) => sum + r.depositAmount, 0),
      totalDepositsReturned: rentals
        .filter((r) => r.depositStatus === 'RETURNED')
        .reduce((sum, r) => sum + r.depositAmount, 0),
      totalDepositsDeducted: rentals
        .filter((r) => r.depositStatus === 'DEDUCTED')
        .reduce((sum, r) => sum + r.depositAmount, 0),
    };

    return {
      period: { start: startDate.toISOString(), end: endDate.toISOString() },
      totals,
      rentals: rentalsData,
    };
  }

  async getById(id: string): Promise<RentalWithPayments> {
    const rental = await this.prisma.rental.findUnique({
      where: { id },
      include: {
        items: true,
        payments: { orderBy: { createdAt: 'desc' } },
        package: { include: { items: { include: { product: true } } } },
      },
    });

    if (!rental) {
      throw new NotFoundException(ERROR_MESSAGES.RENTAL_NOT_FOUND);
    }

    return rental;
  }
}
