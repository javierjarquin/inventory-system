import { apiClient } from './client';
import { ApiResponse, InventoryMovement, MovementListMeta, MovementType } from './types';

export interface CreateMovementPayload {
  productId: string;
  type: MovementType;
  quantity: number;
  reference?: string;
  notes?: string;
}

export const createMovement = async (
  payload: CreateMovementPayload,
): Promise<{ movement: InventoryMovement; stock: number }> => {
  const response = await apiClient.post<ApiResponse<InventoryMovement>>('/movements', payload);
  const meta = response.data.meta as { stock?: number };
  const stock = typeof meta?.stock === 'number' ? meta.stock : 0;
  return { movement: response.data.data, stock };
};

export const fetchMovements = async (
  productId: string,
  options: { limit?: number; offset?: number } = {},
): Promise<{ items: InventoryMovement[]; meta: MovementListMeta }> => {
  const { limit = 20, offset = 0 } = options;
  const response = await apiClient.get<ApiResponse<InventoryMovement[]>>('/movements', {
    params: { productId, limit, offset },
  });

  const meta = response.data.meta as MovementListMeta;
  return { items: response.data.data, meta };
};
