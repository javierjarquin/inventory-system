import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { buildResponse } from '../common/dto/api-response.dto';
import { CreateRentalDto } from './dto/create-rental.dto';
import { ListRentalsDto } from './dto/list-rentals.dto';
import { RentalsService } from './rentals.service';

@ApiTags('Rentals')
@Controller('rentals')
export class RentalsController {
  constructor(private readonly rentalsService: RentalsService) {}

  @Post()
  @ApiOperation({ summary: 'Register a new rental' })
  async create(@Body() dto: CreateRentalDto) {
    const rental = await this.rentalsService.create(dto);
    return buildResponse(rental);
  }

  @Get()
  @ApiOperation({ summary: 'List rentals' })
  @ApiQuery({ name: 'productId', required: false })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'offset', required: false, type: Number })
  async list(@Query() query: ListRentalsDto) {
    const result = await this.rentalsService.list(query);
    return buildResponse(result.items, {
      total: result.total,
      limit: query.limit,
      offset: query.offset,
    });
  }

  @Patch('items/:id/return')
  @ApiOperation({ summary: 'Mark rental item as returned' })
  async markReturned(@Param('id', new ParseUUIDPipe()) id: string) {
    const item = await this.rentalsService.markItemReturned(id);
    return buildResponse(item);
  }

  @Patch('items/:id/cancel')
  @ApiOperation({ summary: 'Cancel a future rental item' })
  async cancel(@Param('id', new ParseUUIDPipe()) id: string) {
    const item = await this.rentalsService.cancelItem(id);
    return buildResponse(item);
  }
}
