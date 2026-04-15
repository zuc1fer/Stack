export type MovementType = "restock" | "sale" | "adjustment";

export type Business = {
  id: string;
  name: string;
  slug: string;
  industry: string | null;
  email: string | null;
  phone: string | null;
  currency: string;
  created_at: string;
  updated_at: string;
};

export type User = {
  id: string;
  business_id: string;
  full_name: string;
  email: string;
  is_active: boolean;
  is_owner: boolean;
  created_at: string;
  updated_at: string;
};

export type Supplier = {
  id: string;
  business_id: string;
  name: string;
  contact_name: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type Product = {
  id: string;
  business_id: string;
  supplier_id?: string | null;
  supplier: Supplier | null;
  sku: string;
  name: string;
  description: string | null;
  category: string | null;
  unit: string;
  cost_price: number | string;
  selling_price: number | string;
  quantity_in_stock: number;
  reorder_level: number;
  created_at: string;
  updated_at: string;
};

export type StockMovement = {
  id: string;
  business_id: string;
  product_id: string;
  product_name: string;
  movement_type: MovementType;
  quantity: number;
  unit_cost: number | string | null;
  note: string | null;
  created_at: string;
  updated_at: string;
};

export type DashboardLowStockItem = {
  id: string;
  name: string;
  sku: string;
  quantity_in_stock: number;
  reorder_level: number;
};

export type DashboardStockSnapshot = {
  id: string;
  name: string;
  quantity_in_stock: number;
  reorder_level: number;
};

export type DashboardRecentMovement = {
  id: string;
  product_name: string;
  movement_type: MovementType;
  quantity: number;
  created_at: string;
};

export type DashboardOverview = {
  business_name: string;
  total_products: number;
  total_suppliers: number;
  total_stock_units: number;
  inventory_value: number | string;
  low_stock_count: number;
  low_stock_items: DashboardLowStockItem[];
  stock_snapshot: DashboardStockSnapshot[];
  recent_movements: DashboardRecentMovement[];
};

export type SessionResponse = {
  user: User;
  business: Business;
};

export type AuthResponse = SessionResponse & {
  access_token: string;
  token_type: "bearer";
};

export type RegisterBusinessPayload = {
  business: {
    name: string;
    slug: string;
    industry?: string;
    email?: string;
    phone?: string;
    currency: string;
  };
  owner: {
    full_name: string;
    email: string;
    password: string;
  };
};

export type LoginPayload = {
  email: string;
  password: string;
};

export type CreateSupplierPayload = {
  name: string;
  contact_name?: string;
  email?: string;
  phone?: string;
  address?: string;
  notes?: string;
};

export type CreateProductPayload = {
  supplier_id?: string;
  sku: string;
  name: string;
  description?: string;
  category?: string;
  unit: string;
  cost_price: number;
  selling_price: number;
  reorder_level: number;
};

export type UpdateProductPayload = Partial<CreateProductPayload>;

export type CreateStockMovementPayload = {
  product_id: string;
  movement_type: MovementType;
  quantity: number;
  unit_cost?: number;
  note?: string;
};
