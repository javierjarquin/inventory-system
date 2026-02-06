import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, Product } from '@prisma/client';
import { ERROR_MESSAGES } from '../common/constants/messages';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { ProductUnit } from './dto/product-unit.enum';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateProductDto): Promise<Product> {
    try {
      const normalizedSku = this.normalizeSku(dto.sku);
      const normalizedPhotoUrl = this.normalizeOptionalText(dto.photoUrl);
      return await this.prisma.product.create({
        data: {
          name: dto.name.trim(),
          sku: normalizedSku ?? null,
          unit: dto.unit ?? ProductUnit.PIECE,
          photoUrl: normalizedPhotoUrl ?? null,
          isActive: dto.isActive ?? true,
        },
      });
    } catch (error) {
      this.handlePrismaError(error);
      throw error;
    }
  }

  async findAll(): Promise<Product[]> {
    return this.prisma.product.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: string): Promise<Product> {
    const product = await this.prisma.product.findUnique({ where: { id } });
    if (!product) {
      throw new NotFoundException(ERROR_MESSAGES.PRODUCT_NOT_FOUND);
    }

    return product;
  }

  async update(id: string, dto: UpdateProductDto): Promise<Product> {
    try {
      const normalizedSku = this.normalizeSku(dto.sku);
      const normalizedPhotoUrl = this.normalizeOptionalText(dto.photoUrl);
      return await this.prisma.product.update({
        where: { id },
        data: {
          name: dto.name?.trim(),
          sku: normalizedSku,
          unit: dto.unit,
          photoUrl: normalizedPhotoUrl,
          isActive: dto.isActive,
        },
      });
    } catch (error) {
      this.handlePrismaError(error);
      throw error;
    }
  }

  private handlePrismaError(error: unknown): void {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        throw new ConflictException(ERROR_MESSAGES.DUPLICATE_SKU);
      }

      if (error.code === 'P2025') {
        throw new NotFoundException(ERROR_MESSAGES.PRODUCT_NOT_FOUND);
      }
    }
  }

  private normalizeSku(input?: string): string | null | undefined {
    if (input === undefined) {
      return undefined;
    }

    const trimmed = input.trim();
    return trimmed.length ? trimmed : null;
  }

  private normalizeOptionalText(input?: string): string | null | undefined {
    if (input === undefined) {
      return undefined;
    }

    const trimmed = input.trim();
    return trimmed.length ? trimmed : null;
  }
}
