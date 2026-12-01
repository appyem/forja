"use client";

import Link from "next/link";
import Image from "next/image";
import { Trash2, Minus, Plus, ArrowLeft, ShoppingBag, Zap } from "lucide-react";
import { useSyncExternalStore } from "react";
import { useCartStore } from "@/stores/cartStore";
import { formatCOP } from "@/lib/utils/format";

const SHIPPING_COST = 0; // Entrega digital gratuita

// ✅ SSR-safe para evitar hydration mismatch
function getSnapshot() {
  return useCartStore.getState().getItemCount();
}
function getServerSnapshot() {
  return 0;
}
function subscribe(callback: () => void) {
  return useCartStore.subscribe(callback);
}

export default function CartPage() {
  const { items, updateQuantity, removeItem, getSubtotal, clearCart } = useCartStore();
  const itemCount = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const subtotal = getSubtotal();
  const total = subtotal + SHIPPING_COST;

  // Estado vacío
  if (itemCount === 0) {
    return (
      <section className="mx-auto w-full max-w-7xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-appy-cyan-digital/10">
          <ShoppingBag className="h-12 w-12 text-appy-cyan-digital" />
        </div>
        <h1 className="mt-6 text-2xl font-bold text-white">Tu carrito está vacío</h1>
        <p className="mt-2 text-appy-white-tech/60">
          Parece que aún no has agregado servicios digitales. ¡Explora nuestro catálogo!
        </p>
        <Link
          href="/catalogo"
          className="mt-8 inline-flex items-center gap-2 rounded-xl bg-appy-cyan-digital px-6 py-3 text-sm font-bold text-appy-blue-deep transition hover:bg-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Ir al catálogo
        </Link>
      </section>
    );
  }

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-8 text-3xl font-extrabold tracking-tight text-white">
        Tu Carrito <span className="text-appy-cyan-digital">({itemCount} {itemCount === 1 ? "servicio" : "servicios"})</span>
      </h1>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Lista de Servicios */}
        <div className="lg:col-span-2">
          <div className="space-y-4">
            {items.map((item) => (
              <div
                key={item.productId}
                className="flex flex-col gap-4 rounded-2xl border border-appy-cyan-digital/15 bg-appy-blue-deep/60 p-4 sm:flex-row sm:items-center"
              >
                {/* Imagen */}
                <div className="relative h-24 w-24 flex-shrink-0 overflow-hidden rounded-xl bg-appy-blue-deep">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-cover"
                  />
                </div>

                {/* Info y Controles */}
                <div className="flex flex-1 flex-col justify-between sm:flex-row sm:items-center">
                  <div className="flex-1">
                    <h3 className="font-semibold text-white">{item.name}</h3>
                    <p className="text-sm text-appy-white-tech/60">SKU: {item.sku}</p>
                    {item.customization && (
                      <p className="mt-1 text-xs text-appy-cyan-digital">
                        Personalizado: {item.customization.name && `Nombre: ${item.customization.name}`}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between sm:mt-0 sm:flex-col sm:items-end sm:gap-2">
                    <p className="font-bold text-appy-cyan-digital">{formatCOP(item.price)}</p>
                    
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => updateQuantity(item.productId, item.quantity - 1, 999)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-appy-cyan-digital/30 text-white transition hover:bg-appy-cyan-digital/10"
                        aria-label="Disminuir cantidad"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-8 text-center font-semibold text-white">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.productId, item.quantity + 1, 999)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-appy-cyan-digital/30 text-white transition hover:bg-appy-cyan-digital/10"
                        aria-label="Aumentar cantidad"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={() => removeItem(item.productId)}
                    className="mt-4 sm:mt-0 sm:ml-4"
                    aria-label="Eliminar servicio"
                  >
                    <Trash2 className="h-5 w-5 text-appy-white-tech/60 transition hover:text-red-400" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={clearCart}
            className="mt-6 text-sm font-medium text-appy-white-tech/60 underline transition hover:text-red-400"
          >
            Vaciar carrito completo
          </button>
        </div>

        {/* Resumen de Activación */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 rounded-2xl border border-appy-cyan-digital/15 bg-appy-blue-deep/60 p-6 shadow-xl">
            <h2 className="text-lg font-bold text-white">Resumen de activación</h2>
            
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between text-appy-white-tech/70">
                <span>Subtotal</span>
                <span>{formatCOP(subtotal)}</span>
              </div>
              <div className="flex justify-between text-appy-white-tech/70">
                <span>Entrega digital</span>
                <span className="font-semibold text-appy-cyan-digital">Gratuita</span>
              </div>
              <div className="border-t border-appy-cyan-digital/10 pt-3">
                <div className="flex justify-between text-base font-bold text-white">
                  <span>Total a activar</span>
                  <span>{formatCOP(total)}</span>
                </div>
                <p className="mt-1 text-xs text-appy-white-tech/50">Impuestos incluidos</p>
              </div>
            </div>

            <Link
              href="/checkout"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-appy-cyan-digital px-6 py-3.5 text-sm font-bold text-appy-blue-deep shadow-lg transition hover:bg-white"
            >
              <Zap className="h-4 w-4" />
              Activar servicios
            </Link>

            <Link
              href="/catalogo"
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-appy-cyan-digital/30 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-appy-cyan-digital/10"
            >
              <ArrowLeft className="h-4 w-4" />
              Seguir explorando
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
