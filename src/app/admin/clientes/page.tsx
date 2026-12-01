"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Loader2, Users, ShoppingBag, TrendingUp, Eye, MessageCircle, Search } from "lucide-react";
import { getAllOrdersForAdmin } from "@/services/admin/orders";
import { formatCOP } from "@/lib/utils/format";
import type { Order } from "@/lib/types";

interface ClientSummary {
  phone: string;
  names: string[];
  orderCount: number;
  totalSpent: number;
  lastOrderDate: Date;
  lastOrderId: string;
  orders: Order[];
}

export default function AdminClientsPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedClient, setSelectedClient] = useState<ClientSummary | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadOrders = async () => {
      try {
        const data = await getAllOrdersForAdmin();
        if (isMounted) setOrders(data);
      } catch (error: unknown) {
        console.error("[admin/clientes] Error:", error);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadOrders();
    return () => { isMounted = false; };
  }, []);

  // Agrupar órdenes por teléfono
  const clientsMap = new Map<string, ClientSummary>();
  orders.forEach((order) => {
    const phone = order.shippingAddress.phone.replace(/\D/g, "");
    if (!phone) return;

    const existing = clientsMap.get(phone);
    if (existing) {
      existing.orderCount += 1;
      existing.totalSpent += order.total;
      if (!existing.names.includes(order.shippingAddress.fullName)) {
        existing.names.push(order.shippingAddress.fullName);
      }
      if (new Date(order.createdAt) > existing.lastOrderDate) {
        existing.lastOrderDate = new Date(order.createdAt);
        existing.lastOrderId = order.id;
      }
      existing.orders.push(order);
    } else {
      clientsMap.set(phone, {
        phone,
        names: [order.shippingAddress.fullName],
        orderCount: 1,
        totalSpent: order.total,
        lastOrderDate: new Date(order.createdAt),
        lastOrderId: order.id,
        orders: [order],
      });
    }
  });

  const clients = Array.from(clientsMap.values()).sort(
    (a, b) => b.totalSpent - a.totalSpent
  );

  const filteredClients = clients.filter((c) => {
    const term = searchTerm.toLowerCase();
    return (
      c.phone.includes(term) ||
      c.names.some((n) => n.toLowerCase().includes(term))
    );
  });

  const totalClients = clients.length;
  const totalRevenue = clients.reduce((sum, c) => sum + c.totalSpent, 0);
  const avgTicket = totalClients > 0 ? totalRevenue / totalClients : 0;

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-appy-cyan-digital" />
        <p className="ml-3 text-sm text-appy-white-tech/60">Cargando clientes...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">
          Clientes <span className="text-appy-cyan-digital">({totalClients})</span>
        </h1>
        <p className="mt-1 text-sm text-appy-white-tech/60">
          Identificados por teléfono · Historial de activaciones
        </p>
      </div>

      {/* Métricas */}
      <div className="grid gap-4 sm:grid-cols-3 mb-6">
        <div className="rounded-2xl border border-appy-cyan-digital/15 bg-appy-blue-deep/60 p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-appy-white-tech/60">Clientes únicos</p>
            <Users className="h-4 w-4 text-appy-cyan-digital" />
          </div>
          <p className="mt-3 text-3xl font-bold text-white">{totalClients}</p>
        </div>
        <div className="rounded-2xl border border-appy-cyan-digital/15 bg-appy-blue-deep/60 p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-appy-white-tech/60">Ingresos totales</p>
            <TrendingUp className="h-4 w-4 text-appy-cyan-digital" />
          </div>
          <p className="mt-3 text-3xl font-bold text-white">{formatCOP(totalRevenue)}</p>
        </div>
        <div className="rounded-2xl border border-appy-cyan-digital/15 bg-appy-blue-deep/60 p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-appy-white-tech/60">Ticket promedio</p>
            <ShoppingBag className="h-4 w-4 text-appy-cyan-digital" />
          </div>
          <p className="mt-3 text-3xl font-bold text-white">{formatCOP(avgTicket)}</p>
        </div>
      </div>

      {/* Buscador */}
      <div className="mb-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-appy-white-tech/40" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por teléfono o nombre..."
            className="w-full rounded-xl border border-appy-cyan-digital/20 bg-appy-blue-deep/60 py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-appy-white-tech/40 focus:border-appy-cyan-digital focus:outline-none focus:ring-2 focus:ring-appy-cyan-digital/30"
          />
        </div>
      </div>

      {/* Tabla de clientes */}
      {filteredClients.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-appy-cyan-digital/20 bg-appy-blue-deep/40 py-16 text-center">
          <Users className="mb-3 h-12 w-12 text-appy-cyan-digital/40" />
          <p className="text-lg font-semibold text-white">No hay clientes aún</p>
          <p className="mt-1 text-sm text-appy-white-tech/60">Los clientes aparecerán aquí cuando realicen su primera compra.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-appy-cyan-digital/15 bg-appy-blue-deep/60 shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-appy-cyan-digital/10 bg-appy-blue-deep/80">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-appy-white-tech/60">Teléfono</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-appy-white-tech/60">Nombre(s)</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-appy-white-tech/60">Compras</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-appy-white-tech/60">Total gastado</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-appy-white-tech/60">Última compra</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-appy-white-tech/60">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-appy-cyan-digital/10">
                {filteredClients.map((client) => (
                  <tr key={client.phone} className="transition hover:bg-appy-cyan-digital/5">
                    <td className="px-4 py-3 text-sm">
                      <p className="font-semibold text-appy-cyan-digital">📱 {client.phone}</p>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <p className="text-white">{client.names.join(", ")}</p>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <span className="inline-flex items-center rounded-full bg-appy-cyan-digital/10 px-2 py-0.5 text-xs font-semibold text-appy-cyan-digital">
                        {client.orderCount} {client.orderCount === 1 ? "compra" : "compras"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-white">
                      {formatCOP(client.totalSpent)}
                    </td>
                    <td className="px-4 py-3 text-sm text-appy-white-tech/60">
                      {client.lastOrderDate.toLocaleDateString("es-CO")}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <a
                          href={`https://wa.me/57${client.phone}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg bg-appy-cyan-digital px-3 py-1.5 text-xs font-bold text-appy-blue-deep transition hover:bg-white"
                          title="Enviar mensaje por WhatsApp"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          WhatsApp
                        </a>
                        <button
                          onClick={() => setSelectedClient(client)}
                          className="inline-flex items-center gap-1 rounded-lg border border-appy-cyan-digital/20 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-appy-cyan-digital/10"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Ver historial
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal de historial */}
      {selectedClient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={() => setSelectedClient(null)}>
          <div className="w-full max-w-2xl rounded-2xl border border-appy-cyan-digital/20 bg-appy-blue-deep p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-white">Historial de {selectedClient.names[0]}</h2>
              <button onClick={() => setSelectedClient(null)} className="text-appy-white-tech/60 hover:text-white">✕</button>
            </div>
            <p className="mb-4 text-sm text-appy-cyan-digital">📱 {selectedClient.phone}</p>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {selectedClient.orders.map((order) => (
                <div key={order.id} className="rounded-xl border border-appy-cyan-digital/10 bg-appy-blue-deep/60 p-4">
                  <div className="flex items-center justify-between mb-2">
                    <Link href={`/admin/pedidos/${order.id}`} className="text-sm font-semibold text-appy-cyan-digital hover:underline">
                      #{order.id.slice(0, 8)}
                    </Link>
                    <span className="text-xs text-appy-white-tech/60">
                      {new Date(order.createdAt).toLocaleDateString("es-CO")}
                    </span>
                  </div>
                  <div className="space-y-1">
                    {order.items.map((item, i) => (
                      <p key={i} className="text-sm text-white">• {item.name} x{item.quantity}</p>
                    ))}
                  </div>
                  <p className="mt-2 text-sm font-bold text-appy-cyan-digital">{formatCOP(order.total)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
