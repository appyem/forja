"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Loader2, Package, Eye, MessageCircle, CheckCircle2, Clock } from "lucide-react";
import { getAllOrdersForAdmin, updateOrderStatus } from "@/services/admin/orders";
import { formatCOP } from "@/lib/utils/format";
import type { Order, OrderStatus } from "@/lib/types";

const STATUS_LABELS: Record<OrderStatus, { label: string; color: string }> = {
  pending_payment: { label: "Pendiente pago", color: "bg-yellow-500/10 text-yellow-400" },
  paid: { label: "Pagado", color: "bg-appy-cyan-digital/10 text-appy-cyan-digital" },
  processing: { label: "En proceso", color: "bg-appy-blue-electric/10 text-appy-blue-electric" },
  shipped: { label: "Activado", color: "bg-green-500/10 text-green-400" },
  delivered: { label: "Entregado", color: "bg-green-500/20 text-green-300" },
  cancelled: { label: "Cancelado", color: "bg-red-500/10 text-red-400" },
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const loadOrders = async () => {
      try {
        const data = await getAllOrdersForAdmin();
        if (isMounted) setOrders(data);
      } catch (error: unknown) {
        console.error("[admin/pedidos] Error:", error);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };
    loadOrders();
    return () => { isMounted = false; };
  }, []);

  const handleQuickActivate = async (order: Order) => {
    const phone = order.shippingAddress.phone.replace(/\D/g, "");
    if (!phone) {
      alert("El cliente no tiene teléfono registrado.");
      return;
    }
    const items = order.items.map((i) => `• ${i.name}`).join("\n");
    const message = `Hola ${order.shippingAddress.fullName} 👋\n\nTu servicio de APPYGO ha sido activado exitosamente ✅\n\nServicios activados:\n${items}\n\n🛡️ Servicio 100% ORIGINAL y renovable.\n\nTus credenciales de acceso:\n[Escribe aquí usuario y contraseña]\n\n¿Necesitas ayuda? Escríbenos por este mismo número.\n\n— Equipo APPYGO | Todo lo digital. A un clic.`;
    const url = `https://wa.me/57${phone}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank");

    // Marcar como activado automáticamente
    try {
      await updateOrderStatus(order.id, "shipped");
      setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status: "shipped" } : o)));
    } catch (e) {
      console.error("No se pudo actualizar el estado:", e);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-appy-cyan-digital" />
        <p className="ml-3 text-sm text-appy-white-tech/60">Cargando activaciones...</p>
      </div>
    );
  }

  const pendingCount = orders.filter((o) => o.status === "pending_payment").length;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Activaciones <span className="text-appy-cyan-digital">({orders.length})</span>
          </h1>
          <p className="mt-1 text-sm text-appy-white-tech/60">
            {pendingCount > 0 && `${pendingCount} pendiente${pendingCount > 1 ? "s" : ""} de pago · `}
            Gestión por WhatsApp
          </p>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-appy-cyan-digital/20 bg-appy-blue-deep/40 py-16 text-center">
          <Package className="mb-3 h-12 w-12 text-appy-cyan-digital/40" />
          <p className="text-lg font-semibold text-white">No hay activaciones aún</p>
          <p className="mt-1 text-sm text-appy-white-tech/60">Las activaciones aparecerán aquí cuando los clientes compren.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-appy-cyan-digital/15 bg-appy-blue-deep/60 shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-appy-cyan-digital/10 bg-appy-blue-deep/80">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-appy-white-tech/60">ID</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-appy-white-tech/60">Cliente</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-appy-white-tech/60">Total</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-appy-white-tech/60">Estado</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-appy-white-tech/60">Fecha</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-appy-white-tech/60">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-appy-cyan-digital/10">
                {orders.map((order) => {
                  const status = STATUS_LABELS[order.status] || STATUS_LABELS.pending_payment;
                  const phone = order.shippingAddress.phone.replace(/\D/g, "");
                  const isPending = order.status === "pending_payment" || order.status === "paid";
                  return (
                    <tr key={order.id} className="transition hover:bg-appy-cyan-digital/5">
                      <td className="px-4 py-3 text-sm font-mono text-appy-white-tech/60">{order.id.slice(0, 8)}</td>
                      <td className="px-4 py-3 text-sm">
                        <p className="font-semibold text-white">{order.shippingAddress.fullName}</p>
                        <p className="text-xs text-appy-cyan-digital">📱 {order.shippingAddress.phone}</p>
                      </td>
                      <td className="px-4 py-3 text-sm font-semibold text-appy-cyan-digital">{formatCOP(order.total)}</td>
                      <td className="px-4 py-3 text-sm">
                        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${status.color}`}>
                          {order.status === "shipped" || order.status === "delivered" ? <CheckCircle2 className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                          {status.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-appy-white-tech/60">
                        {new Date(order.createdAt).toLocaleDateString("es-CO")}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          {isPending && phone && (
                            <button
                              onClick={() => handleQuickActivate(order)}
                              className="inline-flex items-center gap-1 rounded-lg bg-appy-cyan-digital px-3 py-1.5 text-xs font-bold text-appy-blue-deep transition hover:bg-white"
                              title="Confirmar pago y enviar credenciales por WhatsApp"
                            >
                              <MessageCircle className="h-3.5 w-3.5" />
                              Activar
                            </button>
                          )}
                          <Link
                            href={`/admin/pedidos/${order.id}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-appy-cyan-digital/20 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-appy-cyan-digital/10"
                          >
                            <Eye className="h-3.5 w-3.5" /> Ver
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
