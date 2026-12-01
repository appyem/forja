"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  Loader2,
  MessageCircle,
  Trash2,
  XCircle,
  CheckCircle2,
  ShieldCheck,
  Smartphone,

} from "lucide-react";
import { getOrderById, updateOrderStatus, deleteOrder } from "@/services/admin/orders";
import { getProductById } from "@/services/admin/products";
import {
  createSubscription,
  getFirstRegisteredNameByPhone,
} from "@/services/admin/subscriptions";
import { formatCOP } from "@/lib/utils/format";
import type { Order, OrderStatus } from "@/lib/types";

const STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
  { value: "pending_payment", label: "Pendiente de pago" },
  { value: "paid", label: "Pagado" },
  { value: "processing", label: "En proceso" },
  { value: "shipped", label: "Activado (credenciales enviadas)" },
  { value: "delivered", label: "Entregado / Confirmado" },
  { value: "cancelled", label: "No activado / Cancelado" },
];

const STATUS_COLORS: Record<OrderStatus, string> = {
  pending_payment: "bg-yellow-500/10 text-yellow-400",
  paid: "bg-appy-cyan-digital/10 text-appy-cyan-digital",
  processing: "bg-appy-blue-electric/10 text-appy-blue-electric",
  shipped: "bg-green-500/10 text-green-400",
  delivered: "bg-green-500/20 text-green-300",
  cancelled: "bg-red-500/10 text-red-400",
};

export default function AdminOrderDetailPage() {
  const router = useRouter();
  const params = useParams();
  const orderId = params.id as string;

  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [activationMessage, setActivationMessage] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadOrder = async () => {
      try {
        const data = await getOrderById(orderId);
        if (isMounted) {
          if (data) {
            setOrder(data);
          } else {
            router.push("/admin/pedidos");
          }
        }
      } catch {
        if (isMounted) {
          router.push("/admin/pedidos");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadOrder();

    return () => {
      isMounted = false;
    };
  }, [orderId, router]);

  const handleStatusChange = async (newStatus: OrderStatus) => {
    if (!order) return;

    setIsUpdating(true);
    try {
      await updateOrderStatus(order.id, newStatus);
      setOrder({ ...order, status: newStatus });
    } catch (error: unknown) {
      console.error("[admin/pedidos] Error al actualizar estado:", error);
      alert("No se pudo actualizar el estado de la activación");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCancel = async () => {
    if (!order) return;
    const confirmed = window.confirm(
      "¿Marcar esta activación como NO ACTIVADA / CANCELADA? Úsalo si el pago no se concretó."
    );
    if (!confirmed) return;
    await handleStatusChange("cancelled");
  };

  const handleDelete = async () => {
    if (!order) return;
    const confirmed = window.confirm(
      "¿ELIMINAR esta activación de forma permanente? Esta acción no se puede deshacer."
    );
    if (!confirmed) return;

    setIsDeleting(true);
    try {
      await deleteOrder(order.id);
      router.push("/admin/pedidos");
    } catch (error: unknown) {
      console.error("[admin/pedidos] Error al eliminar:", error);
      alert("No se pudo eliminar la activación");
      setIsDeleting(false);
    }
  };

  const handleActivateWhatsApp = async () => {
    if (!order) return;
    const phone = order.shippingAddress.phone.replace(/\D/g, "");
    if (!phone) {
      alert("El cliente no tiene teléfono registrado.");
      return;
    }

    setIsUpdating(true);
    setActivationMessage(null);

    try {
      // 1. Obtener el nombre original del cliente (primera inscripción con ese teléfono)
      const clientName = await getFirstRegisteredNameByPhone(
        phone,
        order.shippingAddress.fullName
      );

      // 2. Crear una suscripción por cada ítem del pedido
      const createdSubs: string[] = [];
      const skippedItems: string[] = [];

      for (const item of order.items) {
        try {
          const product = await getProductById(item.productId);
          const planDuration = product?.planDuration;

          if (!planDuration) {
            skippedItems.push(item.name);
            continue;
          }

          const subId = await createSubscription({
            productId: item.productId,
            productName: item.name,
            clientPhone: phone,
            clientName,
            planDuration,
            orderId: order.id,
          });
          createdSubs.push(subId);
        } catch (err) {
          console.error(`Error creando suscripción para ${item.name}:`, err);
          skippedItems.push(item.name);
        }
      }

      // 3. Abrir WhatsApp con mensaje pre-llenado
      const items = order.items.map((i) => `• ${i.name}`).join("\n");
      const message = `Hola ${clientName} 👋\n\nTu servicio de APPYGO ha sido activado exitosamente ✅\n\nServicios activados:\n${items}\n\n🛡️ Servicio 100% ORIGINAL y renovable.\n\nTus credenciales de acceso:\n[Escribe aquí usuario y contraseña]\n\n¿Necesitas ayuda? Escríbenos por este mismo número.\n\n— Equipo APPYGO | Todo lo digital. A un clic.`;
      const url = `https://wa.me/57${phone}?text=${encodeURIComponent(message)}`;
      window.open(url, "_blank");

      // 4. Actualizar estado del pedido
      await updateOrderStatus(order.id, "shipped");
      setOrder({ ...order, status: "shipped" });

      // 5. Feedback al admin
      let msg = `✅ Activación completada. ${createdSubs.length} suscripción(es) creada(s).`;
      if (skippedItems.length > 0) {
        msg += `\n⚠️ ${skippedItems.length} servicio(s) sin duración configurada: ${skippedItems.join(", ")}. Edítalos en productos para agregar la duración.`;
      }
      setActivationMessage(msg);
    } catch (error: unknown) {
      console.error("[admin/pedidos] Error al activar:", error);
      alert("No se pudo completar la activación");
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-appy-cyan-digital" />
          <p className="text-sm text-appy-white-tech/60">Cargando activación...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return null;
  }

  const canActivate = order.status === "pending_payment" || order.status === "paid";

  return (
    <div>
      <Link
        href="/admin/pedidos"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-appy-white-tech/60 transition hover:text-appy-cyan-digital"
      >
        <ArrowLeft className="h-4 w-4" />
        Volver a activaciones
      </Link>

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Activación <span className="text-appy-cyan-digital">#{order.id.slice(0, 8)}</span>
          </h1>
          <p className="mt-1 text-sm text-appy-white-tech/60">
            Realizado el {new Date(order.createdAt).toLocaleDateString("es-CO")}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-appy-white-tech/80">Estado:</label>
          <select
            value={order.status}
            onChange={(e) => handleStatusChange(e.target.value as OrderStatus)}
            disabled={isUpdating}
            className="rounded-lg border border-appy-cyan-digital/20 bg-appy-blue-deep px-3 py-1.5 text-sm font-semibold text-white focus:border-appy-cyan-digital focus:outline-none focus:ring-2 focus:ring-appy-cyan-digital/30 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {STATUS_OPTIONS.map((status) => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Mensaje de feedback de activación */}
      {activationMessage && (
        <div className="mb-6 rounded-lg border border-appy-cyan-digital/30 bg-appy-cyan-digital/10 p-4 text-sm text-appy-cyan-digital whitespace-pre-line">
          {activationMessage}
        </div>
      )}

      {/* Barra de acciones */}
      <div className="mb-6 flex flex-wrap gap-3">
        {canActivate && (
          <button
            onClick={handleActivateWhatsApp}
            disabled={isUpdating}
            className="inline-flex items-center gap-2 rounded-xl bg-appy-cyan-digital px-4 py-2.5 text-sm font-bold text-appy-blue-deep shadow-lg transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isUpdating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <MessageCircle className="h-4 w-4" />
            )}
            {isUpdating ? "Activando..." : "Activar y enviar credenciales por WhatsApp"}
          </button>
        )}
        <button
          onClick={handleCancel}
          disabled={isUpdating || order.status === "cancelled"}
          className="inline-flex items-center gap-2 rounded-xl border border-yellow-500/30 bg-yellow-500/10 px-4 py-2.5 text-sm font-semibold text-yellow-400 transition hover:bg-yellow-500/20 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <XCircle className="h-4 w-4" />
          No activar / Cancelar
        </button>
        <button
          onClick={handleDelete}
          disabled={isDeleting}
          className="inline-flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm font-semibold text-red-400 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
          Eliminar
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-2xl border border-appy-cyan-digital/15 bg-appy-blue-deep/60 p-6">
            <h2 className="mb-4 text-lg font-bold text-white">Servicios activados</h2>
            <div className="space-y-4">
              {order.items.map((item, index) => (
                <div key={index} className="flex gap-4 border-b border-appy-cyan-digital/10 pb-4 last:border-0 last:pb-0">
                  <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-appy-blue-deep">
                    <Image src={item.image} alt={item.name} fill className="object-cover" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-white">{item.name}</p>
                    <p className="text-sm text-appy-white-tech/60">SKU: {item.sku}</p>
                    <div className="mt-1 flex items-center gap-4 text-sm">
                      <span className="text-appy-white-tech/70">Cantidad: {item.quantity}</span>
                      <span className="font-semibold text-appy-cyan-digital">{formatCOP(item.price)} c/u</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-appy-cyan-digital/15 bg-appy-blue-deep/60 p-6">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-white">
              <Smartphone className="h-5 w-5 text-appy-cyan-digital" />
              Datos del Cliente
            </h2>
            <div className="space-y-2 text-sm">
              <p className="font-semibold text-white">{order.shippingAddress.fullName}</p>
              <p className="text-appy-cyan-digital">📱 {order.shippingAddress.phone}</p>
              {order.shippingAddress.city && order.shippingAddress.city !== "Nacional" && (
                <p className="text-appy-white-tech/70">
                  Ubicación: {order.shippingAddress.city}, {order.shippingAddress.department}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-appy-cyan-digital/15 bg-appy-blue-deep/60 p-6">
            <h2 className="mb-4 text-lg font-bold text-white">Resumen</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-appy-white-tech/70">
                <span>Subtotal</span>
                <span>{formatCOP(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-appy-white-tech/70">
                <span>Entrega digital</span>
                <span className="font-semibold text-appy-cyan-digital">Gratuita</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-green-400">
                  <span>Descuento</span>
                  <span>-{formatCOP(order.discount)}</span>
                </div>
              )}
              <div className="border-t border-appy-cyan-digital/10 pt-3">
                <div className="flex justify-between text-lg font-bold text-white">
                  <span>Total</span>
                  <span>{formatCOP(order.total)}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-appy-cyan-digital/15 bg-appy-blue-deep/60 p-6">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-white">
              <ShieldCheck className="h-5 w-5 text-appy-cyan-digital" />
              Forma de Activación
            </h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-appy-white-tech/60">Método:</span>
                <span className="font-semibold text-white">
                  {order.paymentMethod === "contraentrega" ? "WhatsApp / Transferencia" : order.paymentMethod || "No especificado"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-appy-white-tech/60">Estado:</span>
                <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${STATUS_COLORS[order.status]}`}>
                  {(order.status === "shipped" || order.status === "delivered") && <CheckCircle2 className="h-3 w-3" />}
                  {STATUS_OPTIONS.find((s) => s.value === order.status)?.label}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
