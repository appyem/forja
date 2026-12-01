"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Package,
  ShoppingBag,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Bell,
  TrendingUp,
} from "lucide-react";
import { getSubscriptionTrafficLightCounts } from "@/services/admin/subscriptions";
import { getAllProductsForAdmin } from "@/services/admin/products";
import { getAllOrdersForAdmin } from "@/services/admin/orders";

interface DashboardMetrics {
  subscriptionCounts: {
    expired: number;
    reminder1Day: number;
    reminder2Days: number;
    reminder1Week: number;
    active: number;
  };
  totalProducts: number;
  totalOrders: number;
  pendingOrders: number;
}

export default function AdminDashboardPage() {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const loadMetrics = async () => {
      try {
        const [subscriptionCounts, products, orders] = await Promise.all([
          getSubscriptionTrafficLightCounts(),
          getAllProductsForAdmin(),
          getAllOrdersForAdmin(),
        ]);

        if (isMounted) {
          setMetrics({
            subscriptionCounts,
            totalProducts: products.length,
            totalOrders: orders.length,
            pendingOrders: orders.filter((o) => o.status === "pending_payment").length,
          });
        }
      } catch (error: unknown) {
        console.error("[admin/dashboard] Error al cargar métricas:", error);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadMetrics();
    return () => { isMounted = false; };
  }, []);

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-appy-cyan-digital border-t-transparent" />
          <p className="text-sm text-appy-white-tech/60">Cargando métricas...</p>
        </div>
      </div>
    );
  }

  const trafficLight = metrics?.subscriptionCounts || {
    expired: 0,
    reminder1Day: 0,
    reminder2Days: 0,
    reminder1Week: 0,
    active: 0,
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-white">
          Panel <span className="text-appy-cyan-digital">APPYGO</span>
        </h1>
        <p className="mt-2 text-sm text-appy-white-tech/60">
          Servicios 100% originales y renovables. Gestión simplificada por WhatsApp.
        </p>
      </div>

      {/* Métricas del Semáforo */}
      <div className="mb-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-bold text-white">
            <Bell className="h-5 w-5 text-appy-cyan-digital" />
            Semáforo de Renovaciones
          </h2>
          <Link
            href="/admin/semaforo"
            className="inline-flex items-center gap-1 rounded-lg bg-appy-cyan-digital px-4 py-2 text-sm font-bold text-appy-blue-deep transition hover:bg-white"
          >
            Ver semáforo completo
            <TrendingUp className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wider text-red-400">Vencidas</p>
              <AlertTriangle className="h-4 w-4 text-red-400" />
            </div>
            <p className="mt-3 text-3xl font-bold text-white">{trafficLight.expired}</p>
          </div>

          <div className="rounded-2xl border border-orange-500/20 bg-orange-500/10 p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wider text-orange-400">1 día</p>
              <Clock className="h-4 w-4 text-orange-400" />
            </div>
            <p className="mt-3 text-3xl font-bold text-white">{trafficLight.reminder1Day}</p>
          </div>

          <div className="rounded-2xl border border-yellow-500/20 bg-yellow-500/10 p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wider text-yellow-400">2 días</p>
              <Clock className="h-4 w-4 text-yellow-400" />
            </div>
            <p className="mt-3 text-3xl font-bold text-white">{trafficLight.reminder2Days}</p>
          </div>

          <div className="rounded-2xl border border-green-500/20 bg-green-500/10 p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wider text-green-400">1 semana</p>
              <Bell className="h-4 w-4 text-green-400" />
            </div>
            <p className="mt-3 text-3xl font-bold text-white">{trafficLight.reminder1Week}</p>
          </div>

          <div className="rounded-2xl border border-appy-cyan-digital/20 bg-appy-cyan-digital/10 p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wider text-appy-cyan-digital">Activas</p>
              <CheckCircle2 className="h-4 w-4 text-appy-cyan-digital" />
            </div>
            <p className="mt-3 text-3xl font-bold text-white">{trafficLight.active}</p>
          </div>
        </div>
      </div>

      {/* Métricas Generales */}
      <div className="mb-8">
        <h2 className="mb-4 text-lg font-bold text-white">Métricas Generales</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-2xl border border-appy-cyan-digital/15 bg-appy-blue-deep/60 p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wider text-appy-white-tech/60">Productos Activos</p>
              <Package className="h-4 w-4 text-appy-cyan-digital" />
            </div>
            <p className="mt-3 text-3xl font-bold text-white">{metrics?.totalProducts || 0}</p>
          </div>

          <div className="rounded-2xl border border-appy-cyan-digital/15 bg-appy-blue-deep/60 p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wider text-appy-white-tech/60">Total de Activaciones</p>
              <ShoppingBag className="h-4 w-4 text-appy-cyan-digital" />
            </div>
            <p className="mt-3 text-3xl font-bold text-white">{metrics?.totalOrders || 0}</p>
          </div>

          <div className="rounded-2xl border border-appy-cyan-digital/15 bg-appy-blue-deep/60 p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wider text-appy-white-tech/60">Pendientes de Pago</p>
              <Clock className="h-4 w-4 text-appy-cyan-digital" />
            </div>
            <p className="mt-3 text-3xl font-bold text-white">{metrics?.pendingOrders || 0}</p>
          </div>
        </div>
      </div>

      {/* Accesos Rápidos */}
      <div>
        <h2 className="mb-4 text-lg font-bold text-white">Accesos Rápidos</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            href="/admin/productos"
            className="group rounded-2xl border border-appy-cyan-digital/15 bg-appy-blue-deep/60 p-6 transition hover:border-appy-cyan-digital/40 hover:shadow-xl hover:shadow-appy-blue-electric/10"
          >
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-appy-blue-electric to-appy-cyan-digital text-white shadow-lg">
              <Package className="h-5 w-5" />
            </div>
            <p className="mt-4 text-sm font-semibold text-white group-hover:text-appy-cyan-digital transition">
              Gestionar productos
            </p>
          </Link>

          <Link
            href="/admin/pedidos"
            className="group rounded-2xl border border-appy-cyan-digital/15 bg-appy-blue-deep/60 p-6 transition hover:border-appy-cyan-digital/40 hover:shadow-xl hover:shadow-appy-blue-electric/10"
          >
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-appy-cyan-digital to-appy-blue-electric text-white shadow-lg">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <p className="mt-4 text-sm font-semibold text-white group-hover:text-appy-cyan-digital transition">
              Ver activaciones
            </p>
          </Link>

          <Link
            href="/admin/semaforo"
            className="group rounded-2xl border border-appy-cyan-digital/15 bg-appy-blue-deep/60 p-6 transition hover:border-appy-cyan-digital/40 hover:shadow-xl hover:shadow-appy-blue-electric/10"
          >
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-appy-blue-electric to-appy-cyan-digital text-white shadow-lg">
              <Bell className="h-5 w-5" />
            </div>
            <p className="mt-4 text-sm font-semibold text-white group-hover:text-appy-cyan-digital transition">
              Semáforo de renovaciones
            </p>
          </Link>

          <Link
            href="/admin/productos/nuevo"
            className="group rounded-2xl border border-appy-cyan-digital/15 bg-appy-blue-deep/60 p-6 transition hover:border-appy-cyan-digital/40 hover:shadow-xl hover:shadow-appy-blue-electric/10"
          >
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-appy-blue-electric to-appy-blue-deep text-white shadow-lg">
              <TrendingUp className="h-5 w-5" />
            </div>
            <p className="mt-4 text-sm font-semibold text-white group-hover:text-appy-cyan-digital transition">
              Nuevo producto
            </p>
          </Link>
        </div>
      </div>
    </div>
  );
}
