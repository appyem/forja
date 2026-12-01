import type { Metadata } from "next";
import { AdminGuard } from "@/components/auth/AdminGuard";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

export const metadata: Metadata = {
  title: "Panel de Administración | APPYGO",
  description: "Gestión de servicios digitales, activaciones y clientes de APPYGO.",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminGuard>
      <div className="flex min-h-screen bg-appy-blue-deep">
        <AdminSidebar />
        <main className="flex-1 p-6 lg:p-10">{children}</main>
      </div>
    </AdminGuard>
  );
}
