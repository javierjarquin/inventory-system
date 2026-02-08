import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { buildResponse } from '../common/dto/api-response.dto';
import { CreatePackageDto } from './dto/create-package.dto';
import { UpdatePackageDto } from './dto/update-package.dto';
import { PackagesService } from './packages.service';

@ApiTags('Packages')
@Controller('packages')
export class PackagesController {
  constructor(private readonly packagesService: PackagesService) {}

  @Get()
  @ApiOperation({ summary: 'List active packages' })
  async list() {
    const packages = await this.packagesService.list();
    return buildResponse(packages);
  }

  @Get('all')
  @ApiOperation({ summary: 'List all packages (including inactive)' })
  async listAll() {
    const packages = await this.packagesService.listAll();
    return buildResponse(packages);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get package by ID' })
  async findOne(@Param('id', new ParseUUIDPipe()) id: string) {
    const pkg = await this.packagesService.findById(id);
    return buildResponse(pkg);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new package' })
  async create(@Body() dto: CreatePackageDto) {
    const pkg = await this.packagesService.create(dto);
    return buildResponse(pkg);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a package' })
  async update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdatePackageDto,
  ) {
    const pkg = await this.packagesService.update(id, dto);
    return buildResponse(pkg);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Deactivate a package (soft delete)' })
  async delete(@Param('id', new ParseUUIDPipe()) id: string) {
    const pkg = await this.packagesService.delete(id);
    return buildResponse(pkg);
  }
}
