import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { buildResponse } from '../common/dto/api-response.dto';
import { StockService } from './stock.service';

@ApiTags('Stock')
@Controller('stock')
export class StockController {
  constructor(private readonly stockService: StockService) {}

  @Get()
  @ApiOperation({ summary: 'Get global stock for every product' })
  async getGlobalStock() {
    const stock = await this.stockService.getGlobalStock();
    return buildResponse(stock);
  }

  @Get(':productId')
  @ApiOperation({ summary: 'Get stock for a single product' })
  async getProductStock(
    @Param('productId', new ParseUUIDPipe()) productId: string,
  ) {
    const stock = await this.stockService.getStockForProduct(productId);
    return buildResponse(stock);
  }
}
