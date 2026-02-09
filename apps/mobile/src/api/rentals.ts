import { apiClient } from './client';
import { ApiResponse, DepositStatus, IncomeReport, Payment, PaymentMethod, Rental, RentalItem } from './types';

export interface CreateRentalPayload {
  customerName: string;
  customerAddress: string;
  customerPhone: string;
  rentalDate: string;
  returnDate: string;
  shippingAmount: number;
  packageId?: string;
  items: Array<{
    productId: string;
    quantity: number;
    itemAmount: number;
  }>;
  depositAmount?: number;
  initialPayment?: {
    amount: number;
    paymentMethod: PaymentMethod;
    notes?: string;
  };
}

export const createRental = async (payload: CreateRentalPayload): Promise<Rental> => {
  const response = await apiClient.post<ApiResponse<Rental>>('/rentals', payload);
  return response.data.data;
};

export const fetchRentals = async (): Promise<Rental[]> => {
  const response = await apiClient.get<ApiResponse<Rental[]>>('/rentals');
  return response.data.data;
};

export const markRentalItemReturned = async (itemId: string): Promise<RentalItem> => {
  const response = await apiClient.patch<ApiResponse<RentalItem>>(`/rentals/items/${itemId}/return`);
  return response.data.data;
};

export const cancelRentalItem = async (itemId: string): Promise<RentalItem> => {
  const response = await apiClient.patch<ApiResponse<RentalItem>>(`/rentals/items/${itemId}/cancel`);
  return response.data.data;
};

export const fetchRentalById = async (id: string): Promise<Rental> => {
  const response = await apiClient.get<ApiResponse<Rental>>(`/rentals/${id}`);
  return response.data.data;
};

export const addPayment = async (
  rentalId: string,
  payment: {
    amount: number;
    paymentMethod: PaymentMethod;
    notes?: string;
  }
): Promise<Payment> => {
  const response = await apiClient.post<ApiResponse<Payment>>(
    `/rentals/${rentalId}/payments`,
    payment
  );
  return response.data.data;
};

export const updateDeposit = async (
  rentalId: string,
  update: {
    status: DepositStatus;
    deductionReason?: string;
  }
): Promise<Rental> => {
  const response = await apiClient.patch<ApiResponse<Rental>>(
    `/rentals/${rentalId}/deposit`,
    update
  );
  return response.data.data;
};

export const fetchIncomeReport = async (params?: {
  startDate?: string;
  endDate?: string;
}): Promise<IncomeReport> => {
  const response = await apiClient.get<ApiResponse<IncomeReport>>(
    '/rentals/reports/income',
    { params }
  );
  return response.data.data;
};
