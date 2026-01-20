import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { buildResponse } from '../common/dto/api-response.dto';
import { CreateMovementDto } from './dto/create-movement.dto';
import { ListMovementsDto } from './dto/list-movements.dto';
import { MovementsService } from './movements.service';

@ApiTags('Movements')
@Controller('movements')
export class MovementsController {
  constructor(private readonly movementsService: MovementsService) {}

  @Post()
  @ApiOperation({ summary: 'Register a new inventory movement' })
  async create(@Body() dto: CreateMovementDto) {
    const result = await this.movementsService.create(dto);
    return buildResponse(result.movement, { stock: result.stock });
  }

  @Get()
  @ApiOperation({ summary: 'List movements for a product' })
  @ApiQuery({ name: 'productId', required: true })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'offset', required: false, type: Number })
  async list(@Query() query: ListMovementsDto) {
    const result = await this.movementsService.listByProduct(query);
    return buildResponse(result.items, {
      total: result.total,
      limit: query.limit,
      offset: query.offset,
    });
  }
}
