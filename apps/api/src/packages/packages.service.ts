import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { ERROR_MESSAGES } from '../common/constants/messages';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePackageDto } from './dto/create-package.dto';
import { UpdatePackageDto } from './dto/update-package.dto';

type PackageWithItems = Prisma.PackageGetPayload<{
  include: { items: { include: { product: true } } };
}>;

@Injectable()
export class PackagesService {
  constructor(private readonly prisma: PrismaService) {}

  async list(): Promise<PackageWithItems[]> {
    return this.prisma.package.findMany({
      where: { isActive: true },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
      orderBy: { capacity: 'asc' },
    });
  }

  async findById(id: string): Promise<PackageWithItems | null> {
    return this.prisma.package.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });
  }

  async listAll(): Promise<PackageWithItems[]> {
    return this.prisma.package.findMany({
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
      orderBy: { capacity: 'asc' },
    });
  }

  async create(dto: CreatePackageDto): Promise<PackageWithItems> {
    // Verificar que todos los productos existen
    const productIds = Array.from(new Set(dto.items.map((item) => item.productId)));
    const products = await this.prisma.product.findMany({
      where: { id: { in: productIds } },
      select: { id: true },
    });

    if (products.length !== productIds.length) {
      throw new NotFoundException(ERROR_MESSAGES.PRODUCT_NOT_FOUND);
    }

    return this.prisma.package.create({
      data: {
        name: dto.name.trim(),
        description: dto.description?.trim() ?? null,
        price: dto.price,
        capacity: dto.capacity,
        isActive: true,
        items: {
          create: dto.items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
        },
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });
  }

  async update(id: string, dto: UpdatePackageDto): Promise<PackageWithItems> {
    const existing = await this.prisma.package.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException('Paquete no encontrado');
    }

    // Si se actualizan los items, verificar que los productos existen
    if (dto.items) {
      const productIds = Array.from(new Set(dto.items.map((item) => item.productId)));
      const products = await this.prisma.product.findMany({
        where: { id: { in: productIds } },
        select: { id: true },
      });

      if (products.length !== productIds.length) {
        throw new NotFoundException(ERROR_MESSAGES.PRODUCT_NOT_FOUND);
      }

      // Eliminar items existentes y crear nuevos
      await this.prisma.packageItem.deleteMany({
        where: { packageId: id },
      });
    }

    return this.prisma.package.update({
      where: { id },
      data: {
        ...(dto.name && { name: dto.name.trim() }),
        ...(dto.description !== undefined && {
          description: dto.description?.trim() ?? null,
        }),
        ...(dto.price !== undefined && { price: dto.price }),
        ...(dto.capacity !== undefined && { capacity: dto.capacity }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
        ...(dto.items && {
          items: {
            create: dto.items.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
            })),
          },
        }),
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });
  }

  async delete(id: string): Promise<PackageWithItems> {
    const existing = await this.prisma.package.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException('Paquete no encontrado');
    }

    // Soft delete: marcar como inactivo
    return this.prisma.package.update({
      where: { id },
      data: { isActive: false },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });
  }
}
