export interface ApiResponse<T> {
  data: T;
  meta: Record<string, unknown>;
}

export interface Product {
  id: string;
  name: string;
  sku?: string | null;
  unit: string;
  photoUrl?: string | null;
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

export interface Rental {
  id: string;
  customerName: string;
  customerAddress: string;
  customerPhone: string;
  rentalDate: string;
  returnDate: string;
  shippingAmount: number;
  packageId?: string | null;
  package?: Package | null;
  createdAt: string;
  updatedAt: string;
  items: RentalItem[];
}

export interface RentalItem {
  id: string;
  rentalId: string;
  productId: string;
  quantity: number;
  itemAmount: number;
  returnedAt?: string | null;
  cancelledAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface StockRecord extends Product {
  stock: number;
}

export interface MovementListMeta {
  total: number;
  limit: number;
  offset: number;
}

export interface Package {
  id: string;
  name: string;
  description?: string | null;
  price: number;
  capacity: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  items: PackageItem[];
}

export interface PackageItem {
  id: string;
  packageId: string;
  productId: string;
  product: Product;
  quantity: number;
  createdAt: string;
  updatedAt: string;
}

export interface AuthUser {
  id: string;
  name: string;
  username: string;
  email: string;
}
