import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { DepositStatus } from '@prisma/client';

export class UpdateDepositDto {
  @IsEnum(DepositStatus)
  status!: DepositStatus;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  deductionReason?: string;
}
