import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { MovementType } from '@prisma/client';
import { ERROR_MESSAGES } from '../common/constants/messages';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMovementDto } from './dto/create-movement.dto';
import { ListMovementsDto } from './dto/list-movements.dto';
import { StockService } from '../stock/stock.service';

@Injectable()
export class MovementsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly stockService: StockService,
  ) {}

  async create(dto: CreateMovementDto) {
    this.validateQuantity(dto);

    return this.prisma.$transaction(async (tx) => {
      const product = await tx.product.findUnique({
        where: { id: dto.productId },
      });
      if (!product) {
        throw new NotFoundException(ERROR_MESSAGES.PRODUCT_NOT_FOUND);
      }

      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${dto.productId}))`;

      const currentStock = await this.stockService.getStockValue(
        dto.productId,
        tx,
      );
      const delta = this.calculateDelta(dto);
      const nextStock = currentStock + delta;

      if (nextStock < 0) {
        throw new ConflictException(ERROR_MESSAGES.INSUFFICIENT_STOCK);
      }

      const reference = dto.reference?.trim();
      const notes = dto.notes?.trim();

      const movement = await tx.inventoryMovement.create({
        data: {
          productId: dto.productId,
          type: dto.type,
          quantity: dto.quantity,
          reference: reference?.length ? reference : null,
          notes: notes?.length ? notes : null,
        },
      });

      return { movement, stock: nextStock };
    });
  }

  async listByProduct(dto: ListMovementsDto) {
    const product = await this.prisma.product.findUnique({
      where: { id: dto.productId },
    });
    if (!product) {
      throw new NotFoundException(ERROR_MESSAGES.PRODUCT_NOT_FOUND);
    }

    const [items, total] = await this.prisma.$transaction([
      this.prisma.inventoryMovement.findMany({
        where: { productId: dto.productId },
        orderBy: { createdAt: 'desc' },
        skip: dto.offset,
        take: dto.limit,
      }),
      this.prisma.inventoryMovement.count({
        where: { productId: dto.productId },
      }),
    ]);

    return { items, total };
  }

  private calculateDelta(dto: CreateMovementDto): number {
    if (dto.type === MovementType.IN) {
      return dto.quantity;
    }

    if (dto.type === MovementType.OUT) {
      return dto.quantity * -1;
    }

    return dto.quantity;
  }

  private validateQuantity(dto: CreateMovementDto): void {
    if (dto.type === MovementType.IN || dto.type === MovementType.OUT) {
      if (dto.quantity <= 0) {
        throw new BadRequestException(ERROR_MESSAGES.INVALID_MOVEMENT_QUANTITY);
      }
    }

    if (dto.type === MovementType.ADJUST && dto.quantity === 0) {
      throw new BadRequestException(ERROR_MESSAGES.INVALID_MOVEMENT_QUANTITY);
    }
  }
}
