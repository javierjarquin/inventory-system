import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';

export class CreateRentalItemDto {
  @IsUUID()
  productId!: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  quantity!: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  itemAmount!: number;
}

export class CreateRentalDto {
  @IsString()
  @MaxLength(120)
  customerName!: string;

  @IsString()
  @MaxLength(200)
  customerAddress!: string;

  @IsString()
  @MaxLength(40)
  customerPhone!: string;

  @IsDateString()
  rentalDate!: string;

  @IsDateString()
  returnDate!: string;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  shippingAmount!: number;

  @IsOptional()
  @IsUUID()
  packageId?: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateRentalItemDto)
  items!: CreateRentalItemDto[];
}
