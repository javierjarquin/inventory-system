import { IsUUID } from 'class-validator';
import { PaginationDto } from '../../common/dto/pagination.dto';

export class ListMovementsDto extends PaginationDto {
  @IsUUID()
  productId!: string;
}
