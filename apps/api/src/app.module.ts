import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MovementsModule } from './movements/movements.module';
import { PrismaModule } from './prisma/prisma.module';
import { ProductsModule } from './products/products.module';
import { StockModule } from './stock/stock.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    ProductsModule,
    MovementsModule,
    StockModule,
  ],
})
export class AppModule {}
