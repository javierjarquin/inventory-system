import { IsDateString, IsOptional } from 'class-validator';

export class IncomeReportDto {
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;
}

export interface IncomeReportResponse {
  period: {
    start: string;
    end: string;
  };
  totals: {
    totalRentals: number;
    totalRevenue: number;
    totalCollected: number;
    totalPending: number;
    totalDepositsHeld: number;
    totalDepositsReturned: number;
    totalDepositsDeducted: number;
  };
  rentals: Array<{
    id: string;
    customerName: string;
    rentalDate: string;
    returnDate: string;
    totalAmount: number;
    totalPaid: number;
    balance: number;
    paymentStatus: 'PAID' | 'PARTIAL' | 'PENDING';
    depositAmount: number;
    depositStatus: string | null;
  }>;
}
