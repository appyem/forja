"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, CheckCircle, CreditCard, MessageCircle, Sparkles } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCartStore } from "@/stores/cartStore";
import { checkoutSchema, type CheckoutFormData } from "@/lib/validations/checkout";
import { formatCOP } from "@/lib/utils/format";
import { createOrder } from "@/actions/checkout";

const SHIPPING_COST = 0;
const WHATSAPP_NUMBER = "573147662813";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, getSubtotal, getItemCount, clearCart } = useCartStore();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [justSubmitted, setJustSubmitted] = useState(false);
  const subtotal = getSubtotal();
  const total = subtotal + SHIPPING_COST;
  const itemCount = getItemCount();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      paymentMethod: "contraentrega",
      acceptTerms: false,
    },
  });

  useEffect(() => {
    if (!justSubmitted && itemCount === 0) {
      router.push("/carrito");
    }
  }, [justSubmitted, itemCount, router]);

  const onSubmit = async (data: CheckoutFormData) => {
    setErrorMessage(null);
    setJustSubmitted(true);

    const result = await createOrder({
      fullName: data.fullName,
      phone: data.phone,
      paymentMethod: data.paymentMethod,
      items,
      subtotal,
      shippingCost: SHIPPING_COST,
      total,
    });

    if (result.success) {
      // Abrir WhatsApp con el mensaje del pedido
      const itemsList = result.items.map((item) => `• ${item.name} x${item.quantity}`).join("\n");
      const message = `¡Hola APPYGO! 👋\n\nAcabo de hacer un pedido:\n\n${itemsList}\n\nTotal: ${formatCOP(result.total)}\n\nMis datos:\nNombre: ${result.fullName}\nTeléfono: ${result.phone}\n\n¿Cómo procedo con el pago? 🚀`;
      const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
      
      // Abrir WhatsApp en nueva pestaña
      window.open(whatsappUrl, "_blank");
      
      // Limpiar carrito y redirigir
      clearCart();
      router.push("/?success=true");
    } else {
      setJustSubmitted(false);
      setErrorMessage(result.error || "Error desconocido al procesar el pedido.");
    }
  };

  if (!justSubmitted && itemCount === 0) {
    return (
      <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <p className="text-center text-appy-white-tech/60">Redirigiendo al carrito...</p>
      </section>
    );
  }

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/carrito"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-appy-white-tech/60 transition hover:text-appy-cyan-digital"
      >
        <ArrowLeft className="h-4 w-4" />
        Volver al carrito
      </Link>

      <h1 className="mb-2 flex items-center gap-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
        <Sparkles className="h-7 w-7 text-appy-cyan-digital" />
        Activar tus servicios digitales
      </h1>
      <p className="mb-8 text-sm text-appy-white-tech/60">
        Completa tus datos y recibe tu código de activación al instante.
      </p>

      {errorMessage && (
        <div className="mb-6 flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          {/* 1. Datos de Contacto */}
          <div className="rounded-2xl border border-appy-cyan-digital/15 bg-appy-blue-deep/60 p-6">
            <h2 className="mb-4 text-lg font-bold text-white">1. Datos de Contacto</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-sm font-medium text-appy-white-tech/80">Nombre completo *</label>
                <input
                  {...register("fullName")}
                  className="w-full rounded-xl border border-appy-cyan-digital/20 bg-appy-blue-deep px-4 py-2.5 text-sm text-white placeholder:text-appy-white-tech/30 focus:border-appy-cyan-digital focus:outline-none focus:ring-2 focus:ring-appy-cyan-digital/30"
                  placeholder="Juan Pérez"
                />
                {errors.fullName && <p className="mt-1 text-xs text-red-400">{errors.fullName.message}</p>}
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-sm font-medium text-appy-white-tech/80">Teléfono / WhatsApp *</label>
                <input
                  {...register("phone")}
                  className="w-full rounded-xl border border-appy-cyan-digital/20 bg-appy-blue-deep px-4 py-2.5 text-sm text-white placeholder:text-appy-white-tech/30 focus:border-appy-cyan-digital focus:outline-none focus:ring-2 focus:ring-appy-cyan-digital/30"
                  placeholder="300 123 4567"
                />
                {errors.phone && <p className="mt-1 text-xs text-red-400">{errors.phone.message}</p>}
              </div>
            </div>
          </div>

          {/* 2. Forma de Activación */}
          <div className="rounded-2xl border border-appy-cyan-digital/15 bg-appy-blue-deep/60 p-6">
            <h2 className="mb-4 text-lg font-bold text-white">2. Forma de Activación</h2>
            <div className="space-y-3">
              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-appy-cyan-digital/20 p-4 transition hover:border-appy-cyan-digital has-[:checked]:border-appy-cyan-digital has-[:checked]:bg-appy-cyan-digital/10">
                <input type="radio" value="contraentrega" {...register("paymentMethod")} className="h-4 w-4 text-appy-cyan-digital" />
                <MessageCircle className="h-5 w-5 text-appy-cyan-digital" />
                <div>
                  <p className="text-sm font-semibold text-white">Pago por WhatsApp / Transferencia</p>
                  <p className="text-xs text-appy-white-tech/60">Confirma tu pedido y recibe instrucciones de pago. Tu código se activa tras confirmar.</p>
                </div>
              </label>
              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-appy-cyan-digital/20 p-4 opacity-50">
                <input type="radio" value="mercadopago" disabled className="h-4 w-4" />
                <CreditCard className="h-5 w-5 text-appy-white-tech/40" />
                <div>
                  <p className="text-sm font-semibold text-appy-white-tech/50">Pago con tarjeta (Próximamente)</p>
                  <p className="text-xs text-appy-white-tech/40">Procesado de forma segura por Mercado Pago</p>
                </div>
              </label>
            </div>
            {errors.paymentMethod && <p className="mt-2 text-xs text-red-400">{errors.paymentMethod.message}</p>}
          </div>

          {/* 3. Términos */}
          <div className="flex items-start gap-3">
            <input
              type="checkbox"
              {...register("acceptTerms")}
              className="mt-1 h-4 w-4 rounded border-appy-cyan-digital/30 bg-appy-blue-deep text-appy-cyan-digital focus:ring-appy-cyan-digital"
            />
            <label className="text-sm text-appy-white-tech/70">
              Acepto los <Link href="/terminos" className="text-appy-cyan-digital underline">términos y condiciones</Link> y la <Link href="/privacidad" className="text-appy-cyan-digital underline">política de privacidad</Link>. Entiendo que mis datos serán usados para procesar esta activación.
            </label>
          </div>
          {errors.acceptTerms && <p className="text-xs text-red-400">{errors.acceptTerms.message}</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-xl bg-appy-cyan-digital px-6 py-4 text-base font-bold text-appy-blue-deep shadow-lg transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? "Activando..." : `Activar servicios ahora (${formatCOP(total)})`}
          </button>
        </div>

        {/* Resumen */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 rounded-2xl border border-appy-cyan-digital/15 bg-appy-blue-deep/60 p-6 shadow-xl">
            <h2 className="text-lg font-bold text-white">Resumen de activación</h2>
            <div className="mt-4 max-h-64 space-y-4 overflow-y-auto pr-2">
              {items.map((item) => (
                <div key={item.productId} className="flex gap-3">
                  <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-appy-blue-deep">
                    <Image src={item.image} alt={item.name} fill className="object-cover" />
                    <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-appy-cyan-digital text-[10px] font-bold text-appy-blue-deep">
                      {item.quantity}
                    </span>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-white line-clamp-2">{item.name}</p>
                    <p className="text-xs text-appy-white-tech/60">{formatCOP(item.price)} c/u</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 space-y-3 border-t border-appy-cyan-digital/10 pt-4 text-sm">
              <div className="flex justify-between text-appy-white-tech/70">
                <span>Subtotal ({itemCount} servicios)</span>
                <span>{formatCOP(subtotal)}</span>
              </div>
              <div className="flex justify-between text-appy-white-tech/70">
                <span>Entrega digital</span>
                <span className="font-semibold text-appy-cyan-digital">Gratuita</span>
              </div>
              <div className="border-t border-appy-cyan-digital/10 pt-3">
                <div className="flex justify-between text-lg font-bold text-white">
                  <span>Total a activar</span>
                  <span>{formatCOP(total)}</span>
                </div>
                <p className="mt-1 text-xs text-appy-white-tech/50">Impuestos incluidos</p>
              </div>
            </div>
            <div className="mt-6 flex items-center gap-2 rounded-xl border border-appy-cyan-digital/20 bg-appy-cyan-digital/10 p-3 text-xs text-appy-cyan-digital">
              <CheckCircle className="h-4 w-4 flex-shrink-0" />
              <span>Activación segura. Recibe tu código por WhatsApp tras confirmar el pago.</span>
            </div>
          </div>
        </div>
      </form>
    </section>
  );
}
