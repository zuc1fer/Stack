import { QueryClientProvider } from "@tanstack/react-query";
import { Suspense, lazy } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import { AppShell } from "./components/layout/AppShell";
import { ProtectedRoute, PublicOnlyRoute } from "./components/layout/RouteGuards";
import { AuthProvider } from "./hooks/useAuth";
import { queryClient } from "./lib/queryClient";

const LoginPage = lazy(() =>
  import("./features/auth/LoginPage").then((module) => ({ default: module.LoginPage })),
);
const RegisterBusinessPage = lazy(() =>
  import("./features/auth/RegisterBusinessPage").then((module) => ({
    default: module.RegisterBusinessPage,
  })),
);
const DashboardPage = lazy(() =>
  import("./features/dashboard/DashboardPage").then((module) => ({
    default: module.DashboardPage,
  })),
);
const ProductsPage = lazy(() =>
  import("./features/products/ProductsPage").then((module) => ({
    default: module.ProductsPage,
  })),
);
const SuppliersPage = lazy(() =>
  import("./features/suppliers/SuppliersPage").then((module) => ({
    default: module.SuppliersPage,
  })),
);
const StockPage = lazy(() =>
  import("./features/stock/StockPage").then((module) => ({ default: module.StockPage })),
);


function RouteLoadingFallback() {
  return <div className="surface">Loading page...</div>;
}


export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Suspense fallback={<RouteLoadingFallback />}>
            <Routes>
              <Route element={<PublicOnlyRoute />}>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterBusinessPage />} />
              </Route>

              <Route element={<ProtectedRoute />}>
                <Route element={<AppShell />}>
                  <Route path="/" element={<DashboardPage />} />
                  <Route path="/products" element={<ProductsPage />} />
                  <Route path="/suppliers" element={<SuppliersPage />} />
                  <Route path="/stock" element={<StockPage />} />
                </Route>
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}
