import { apiClient } from './client';
import { ApiResponse, Product } from './types';

export interface CreateProductPayload {
  name: string;
  sku?: string;
  unit?: string;
  photoUrl?: string;
}

export const fetchProducts = async (): Promise<Product[]> => {
  const response = await apiClient.get<ApiResponse<Product[]>>('/products');
  return response.data.data;
};

export const createProduct = async (payload: CreateProductPayload): Promise<Product> => {
  const response = await apiClient.post<ApiResponse<Product>>('/products', payload);
  return response.data.data;
};
