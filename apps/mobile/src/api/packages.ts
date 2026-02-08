import { apiClient } from './client';
import { ApiResponse, Package } from './types';

export interface CreatePackagePayload {
  name: string;
  description?: string;
  price: number;
  capacity: number;
  items: Array<{
    productId: string;
    quantity: number;
  }>;
}

export interface UpdatePackagePayload {
  name?: string;
  description?: string;
  price?: number;
  capacity?: number;
  isActive?: boolean;
  items?: Array<{
    productId: string;
    quantity: number;
  }>;
}

export const fetchPackages = async (): Promise<Package[]> => {
  const response = await apiClient.get<ApiResponse<Package[]>>('/packages');
  return response.data.data;
};

export const fetchAllPackages = async (): Promise<Package[]> => {
  const response = await apiClient.get<ApiResponse<Package[]>>('/packages/all');
  return response.data.data;
};

export const createPackage = async (payload: CreatePackagePayload): Promise<Package> => {
  const response = await apiClient.post<ApiResponse<Package>>('/packages', payload);
  return response.data.data;
};

export const updatePackage = async (id: string, payload: UpdatePackagePayload): Promise<Package> => {
  const response = await apiClient.patch<ApiResponse<Package>>(`/packages/${id}`, payload);
  return response.data.data;
};

export const deletePackage = async (id: string): Promise<Package> => {
  const response = await apiClient.delete<ApiResponse<Package>>(`/packages/${id}`);
  return response.data.data;
};
