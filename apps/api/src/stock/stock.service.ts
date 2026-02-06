import { Injectable, NotFoundException } from '@nestjs/common';
import { MovementType, Prisma } from '@prisma/client';
import { ERROR_MESSAGES } from '../common/constants/messages';
import { PrismaService } from '../prisma/prisma.service';

export interface ProductStock {
  id: string;
  name: string;
  sku: string | null;
  unit: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  stock: number;
}

type TransactionClient = Prisma.TransactionClient;

@Injectable()
export class StockService {
  constructor(private readonly prisma: PrismaService) {}

  async getStockValue(
    productId: string,
    tx?: TransactionClient,
  ): Promise<number> {
    const client = tx ?? this.prisma;

    const [inAgg, outAgg, adjustAgg] = await Promise.all([
      client.inventoryMovement.aggregate({
        where: { productId, type: MovementType.IN },
        _sum: { quantity: true },
      }),
      client.inventoryMovement.aggregate({
        where: { productId, type: MovementType.OUT },
        _sum: { quantity: true },
      }),
      client.inventoryMovement.aggregate({
        where: { productId, type: MovementType.ADJUST },
        _sum: { quantity: true },
      }),
    ]);

    const incoming = inAgg._sum.quantity ?? 0;
    const outgoing = outAgg._sum.quantity ?? 0;
    const adjustments = adjustAgg._sum.quantity ?? 0;

    return incoming - outgoing + adjustments;
  }

  async getGlobalStock(): Promise<ProductStock[]> {
    return this.prisma.$queryRaw<ProductStock[]>`
      SELECT p.id,
             p.name,
             p.sku,
             p.unit,
             p."isActive",
             p."createdAt",
             p."updatedAt",
             COALESCE(SUM(CASE
               WHEN m.type = 'IN' THEN m.quantity
               WHEN m.type = 'OUT' THEN -m.quantity
               WHEN m.type = 'ADJUST' THEN m.quantity
             END), 0)::int AS stock
      FROM "Product" p
      LEFT JOIN "InventoryMovement" m ON m."productId" = p.id
      GROUP BY p.id
      ORDER BY p."name" ASC;
    `;
  }

  async getStockForProduct(productId: string): Promise<ProductStock> {
    const rows = await this.prisma.$queryRaw<ProductStock[]>`
      SELECT p.id,
             p.name,
             p.sku,
             p.unit,
             p."isActive",
             p."createdAt",
             p."updatedAt",
             COALESCE(SUM(CASE
               WHEN m.type = 'IN' THEN m.quantity
               WHEN m.type = 'OUT' THEN -m.quantity
               WHEN m.type = 'ADJUST' THEN m.quantity
             END), 0)::int AS stock
      FROM "Product" p
      LEFT JOIN "InventoryMovement" m ON m."productId" = p.id
      WHERE p.id = ${productId}
      GROUP BY p.id
      LIMIT 1;
    `;

    if (!rows.length) {
      throw new NotFoundException(ERROR_MESSAGES.PRODUCT_NOT_FOUND);
    }

    return rows[0];
  }
}
