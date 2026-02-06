import { IsOptional, IsUUID } from 'class-validator';
import { PaginationDto } from '../../common/dto/pagination.dto';

export class ListRentalsDto extends PaginationDto {
  @IsOptional()
  @IsUUID()
  productId?: string;
}
