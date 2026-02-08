import { apiClient } from './client';
import { ApiResponse, Rental, RentalItem } from './types';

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
