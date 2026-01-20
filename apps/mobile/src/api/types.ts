export interface ApiResponse<T> {
  data: T;
  meta: Record<string, unknown>;
}

export interface Product {
  id: string;
  name: string;
  sku?: string | null;
  unit: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type MovementType = 'IN' | 'OUT' | 'ADJUST';

export interface InventoryMovement {
  id: string;
  productId: string;
  type: MovementType;
  quantity: number;
  reference?: string | null;
  notes?: string | null;
  createdAt: string;
}

export interface StockRecord extends Product {
  stock: number;
}

export interface MovementListMeta {
  total: number;
  limit: number;
  offset: number;
}
