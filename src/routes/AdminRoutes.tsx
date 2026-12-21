import { Route, Routes } from "react-router-dom";
import { AdminLayout } from "../components/layout/AdminLayout";
import { CategoriesPage } from "../pages/admin/CategoriesPage";
import { DashboardPage } from "../pages/admin/DashboardPage";
import { OrdersAdminPage } from "../pages/admin/OrdersAdminPage";
import { ProductFormPage } from "../pages/admin/ProductFormPage";
import { ProductsAdminPage } from "../pages/admin/ProductsAdminPage";

export default function AdminRoutes() {
  return (
    <Routes>
      <Route element={<AdminLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="productos" element={<ProductsAdminPage />} />
        <Route path="productos/:id" element={<ProductFormPage />} />
        <Route path="categorias" element={<CategoriesPage />} />
        <Route path="ordenes" element={<OrdersAdminPage />} />
      </Route>
    </Routes>
  );
}
