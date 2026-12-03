"use server";

import { collection, addDoc, serverTimestamp, doc, getDoc, runTransaction } from "firebase/firestore";
import { db, auth } from "@/lib/firebase/client";
import type { CartItem } from "@/lib/types";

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
      // Obtener producto real de Firestore
      const productRef = doc(db, "products", cartItem.productId);
      const productSnap = await getDoc(productRef);

      if (!productSnap.exists()) {
        return { success: false, error: `Producto no encontrado: ${cartItem.name}` };
      }

      const product = productSnap.data();

      // Validar que esté activo
      if (!product.isActive) {
        return { success: false, error: `Producto no disponible: ${product.name}` };
      }

      // Validar stock
      if (product.stock > 0 && cartItem.quantity > product.stock) {
        return { success: false, error: `Stock insuficiente para ${product.name}. Solo hay ${product.stock} unidades.` };
      }

      // ✅ Calcular precio real (promocional si aplica)
      const finalPrice = product.promotionalPrice && product.promotionalPrice > 0
        ? product.promotionalPrice
        : product.price;

      // Agregar item validado
      validatedItems.push({
        productId: cartItem.productId,
        name: product.name,
        sku: product.sku,
        price: finalPrice,
        quantity: cartItem.quantity,
        image: product.images[0] || "",
      });

      calculatedSubtotal += finalPrice * cartItem.quantity;
    }

    // ✅ 3. Obtener usuario autenticado si existe
    let userId = "guest";
    let userEmail = data.guestEmail || "";
    
    try {
      const currentUser = auth.currentUser;
      if (currentUser) {
        userId = currentUser.uid;
        userEmail = currentUser.email || userEmail;
      }
    } catch {
      // Si no hay usuario autenticado, mantener como guest
    }

    // ✅ 4. Crear pedido con datos validados
    const orderData = {
      userId,
      guestEmail: userEmail,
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

    // ✅ 5. Reducir stock de productos vendidos
    for (const item of validatedItems) {
      const productRef = doc(db, "products", item.productId);
      const productSnap = await getDoc(productRef);
      
      if (productSnap.exists() && productSnap.data().stock > 0) {
        const newStock = Math.max(0, productSnap.data().stock - item.quantity);
        await runTransaction(db, async (transaction) => {
          const freshSnap = await transaction.get(productRef);
          if (freshSnap.exists() && freshSnap.data().stock > 0) {
            transaction.update(productRef, { stock: newStock });
          }
        });
      }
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
