"use server";

import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import type { CartItem } from "@/lib/types";

interface CreateOrderParams {
  fullName: string;
  phone: string;
  paymentMethod: string;
  items: CartItem[];
  subtotal: number;
  shippingCost: number;
  total: number;
  guestEmail?: string;
}

export async function createOrder(data: CreateOrderParams) {
  try {
    const orderData = {
      userId: "guest",
      guestEmail: data.guestEmail || "",
      items: data.items,
      subtotal: data.subtotal,
      shippingCost: data.shippingCost,
      discount: 0,
      total: data.total,
      currency: "COP" as const,
      shippingAddress: {
        fullName: data.fullName,
        phone: data.phone,
        department: "Digital",
        city: "Nacional",
        address: "Entrega digital - sin envío físico",
        addressDetail: "",
      },
      status: "pending_payment" as const,
      paymentStatus: "pending" as const,
      paymentMethod: data.paymentMethod,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    const docRef = await addDoc(collection(db, "orders"), orderData);

    return { 
      success: true, 
      orderId: docRef.id,
      phone: data.phone,
      items: data.items,
      fullName: data.fullName,
      total: data.total
    };
  } catch (error: unknown) {
    console.error("[actions/checkout] Error al crear pedido:", error);
    return { success: false, error: "No se pudo procesar el pedido. Intenta de nuevo." };
  }
}
