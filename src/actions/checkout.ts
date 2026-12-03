"use server";

import { collection, addDoc, serverTimestamp, doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { initializeApp, getApps, cert, getApps as getAdminApps } from "firebase-admin/app";
import { getFirestore as getAdminFirestore } from "firebase-admin/firestore";
import type { CartItem } from "@/lib/types";

// ✅ Inicializar Firebase Admin SDK para operaciones privilegiadas
function getAdminApp() {
  if (getAdminApps().length === 0) {
    return initializeApp({
      credential: cert({
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
      }),
    });
  }
  return getAdminApps()[0];
}

interface CreateOrderParams {
  fullName: string;
  phone: string;
  paymentMethod: string;
  items: CartItem[];
  guestEmail?: string;
}

interface ValidatedItem {
  productId: string;
  name: string;
  sku: string;
  price: number;
  quantity: number;
  image: string;
}

export async function createOrder(data: CreateOrderParams) {
  try {
    // ✅ 1. Validar que haya items
    if (!data.items || data.items.length === 0) {
      return { success: false, error: "El carrito está vacío." };
    }

    // ✅ 2. Validar cada producto en Firestore y recalcular precios
    const validatedItems: ValidatedItem[] = [];
    let calculatedSubtotal = 0;

    for (const cartItem of data.items) {
      const productRef = doc(db, "products", cartItem.productId);
      const productSnap = await getDoc(productRef);

      if (!productSnap.exists()) {
        return { success: false, error: `Producto no encontrado: ${cartItem.name}` };
      }

      const product = productSnap.data();

      if (!product.isActive) {
        return { success: false, error: `Producto no disponible: ${product.name}` };
      }

      if (product.stock > 0 && cartItem.quantity > product.stock) {
        return { success: false, error: `Stock insuficiente para ${product.name}. Solo hay ${product.stock} unidades.` };
      }

      const finalPrice = product.promotionalPrice && product.promotionalPrice > 0
        ? product.promotionalPrice
        : product.price;

      validatedItems.push({
        productId: cartItem.productId,
        name: product.name,
        sku: product.sku || "",
        price: finalPrice,
        quantity: cartItem.quantity,
        image: product.images?.[0] || "",
      });

      calculatedSubtotal += finalPrice * cartItem.quantity;
    }

    // ✅ 3. Crear pedido con datos validados
    const orderData = {
      userId: "guest",
      guestEmail: data.guestEmail || "",
      items: validatedItems,
      subtotal: calculatedSubtotal,
      shippingCost: 0,
      discount: 0,
      total: calculatedSubtotal,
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

    // ✅ 4. Reducir stock usando Admin SDK (no bloqueante - si falla, el pedido igual se crea)
    try {
      const adminApp = getAdminApp();
      const adminDb = getAdminFirestore(adminApp);

      for (const item of validatedItems) {
        const productRef = adminDb.doc(`products/${item.productId}`);
        
        await adminDb.runTransaction(async (transaction) => {
          const freshSnap = await transaction.get(productRef);
          const data = freshSnap.exists ? freshSnap.data() : null;
          if (data && typeof data.stock === "number" && data.stock > 0) {
            const newStock = Math.max(0, data.stock - item.quantity);
            transaction.update(productRef, { stock: newStock });
          }
        });
      }
      
      console.log('[checkout] Stock reducido exitosamente para pedido:', docRef.id);
    } catch (stockError) {
      // Error no bloqueante: el pedido ya se creó, solo falló la reducción de stock
      console.error('[checkout] Error al reducir stock (no bloqueante):', stockError);
      console.error('[checkout] Pedido creado pero stock no actualizado. OrderId:', docRef.id);
    }

    return { 
      success: true, 
      orderId: docRef.id,
      phone: data.phone,
      items: validatedItems,
      fullName: data.fullName,
      total: calculatedSubtotal
    };
  } catch (error: unknown) {
    console.error("[actions/checkout] Error al crear pedido:", error);
    return { success: false, error: "No se pudo procesar el pedido. Intenta de nuevo." };
  }
}
