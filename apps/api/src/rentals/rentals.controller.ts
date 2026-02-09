import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { buildResponse } from '../common/dto/api-response.dto';
import { AddPaymentDto } from './dto/add-payment.dto';
import { CreateRentalDto } from './dto/create-rental.dto';
import { IncomeReportDto } from './dto/income-report.dto';
import { ListRentalsDto } from './dto/list-rentals.dto';
import { UpdateDepositDto } from './dto/update-deposit.dto';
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

  @Get(':id')
  @ApiOperation({ summary: 'Get rental by ID with payment details' })
  async getById(@Param('id', new ParseUUIDPipe()) id: string) {
    const rental = await this.rentalsService.getById(id);
    return buildResponse(rental);
  }

  @Post(':id/payments')
  @ApiOperation({ summary: 'Add a payment to a rental' })
  async addPayment(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: AddPaymentDto,
  ) {
    const payment = await this.rentalsService.addPayment(id, dto);
    return buildResponse(payment);
  }

  @Patch(':id/deposit')
  @ApiOperation({ summary: 'Update deposit status' })
  async updateDeposit(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateDepositDto,
  ) {
    const rental = await this.rentalsService.updateDeposit(id, dto);
    return buildResponse(rental);
  }

  @Get('reports/income')
  @ApiOperation({ summary: 'Get income report' })
  @ApiQuery({ name: 'startDate', required: false })
  @ApiQuery({ name: 'endDate', required: false })
  async getIncomeReport(@Query() query: IncomeReportDto) {
    const report = await this.rentalsService.getIncomeReport(query);
    return buildResponse(report);
  }
}
