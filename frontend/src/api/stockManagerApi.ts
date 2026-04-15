import { apiRequest } from "./client";
import type {
  AuthResponse,
  CreateProductPayload,
  CreateStockMovementPayload,
  CreateSupplierPayload,
  DashboardOverview,
  LoginPayload,
  Product,
  RegisterBusinessPayload,
  SessionResponse,
  StockMovement,
  Supplier,
  UpdateProductPayload,
} from "../types/api";

export const stockManagerApi = {
  registerBusiness(payload: RegisterBusinessPayload) {
    return apiRequest<AuthResponse>("/auth/register-business", {
      method: "POST",
      body: payload,
    });
  },
  login(payload: LoginPayload) {
    return apiRequest<AuthResponse>("/auth/login", {
      method: "POST",
      body: payload,
    });
  },
  getMe(token: string) {
    return apiRequest<SessionResponse>("/auth/me", { token });
  },
  getDashboardOverview(token: string) {
    return apiRequest<DashboardOverview>("/dashboard/overview", { token });
  },
  listSuppliers(token: string) {
    return apiRequest<Supplier[]>("/suppliers", { token });
  },
  createSupplier(token: string, payload: CreateSupplierPayload) {
    return apiRequest<Supplier>("/suppliers", {
      method: "POST",
      token,
      body: payload,
    });
  },
  listProducts(token: string) {
    return apiRequest<Product[]>("/products", { token });
  },
  createProduct(token: string, payload: CreateProductPayload) {
    return apiRequest<Product>("/products", {
      method: "POST",
      token,
      body: payload,
    });
  },
  updateProduct(token: string, productId: string, payload: UpdateProductPayload) {
    return apiRequest<Product>(`/products/${productId}`, {
      method: "PUT",
      token,
      body: payload,
    });
  },
  listStockMovements(token: string) {
    return apiRequest<StockMovement[]>("/stock-movements", { token });
  },
  createStockMovement(token: string, payload: CreateStockMovementPayload) {
    return apiRequest<StockMovement>("/stock-movements", {
      method: "POST",
      token,
      body: payload,
    });
  },
};
