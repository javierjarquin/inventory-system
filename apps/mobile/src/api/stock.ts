import { apiClient } from './client';
import { ApiResponse, StockRecord } from './types';

export const fetchStock = async (): Promise<StockRecord[]> => {
  const response = await apiClient.get<ApiResponse<StockRecord[]>>('/stock');
  return response.data.data;
};

export const fetchProductStock = async (productId: string): Promise<StockRecord> => {
  const response = await apiClient.get<ApiResponse<StockRecord>>(`/stock/${productId}`);
  return response.data.data;
};
