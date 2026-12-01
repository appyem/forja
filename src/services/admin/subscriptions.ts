import {
  collection,
  doc,
  addDoc,
  updateDoc,
  getDocs,
  getDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import type { Subscription } from "@/lib/types";

/**
 * Crea una nueva suscripción al activar un pedido.
 * El vencimiento se calcula automáticamente: startDate + planDuration meses.
 */
export async function createSubscription(data: {
  productId: string;
  productName: string;
  clientPhone: string;
  clientName: string;
  planDuration: number;
  orderId?: string;
}): Promise<string> {
  try {
    const startDate = new Date();
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + data.planDuration);

    const subData = {
      productId: data.productId,
      productName: data.productName,
      clientPhone: data.clientPhone,
      clientName: data.clientName,
      startDate,
      endDate,
      planDuration: data.planDuration,
      status: "active" as const,
      reminder1Week: false,
      reminder2Days: false,
      reminder1Day: false,
      orderId: data.orderId || null,
      createdAt: serverTimestamp(),
    };

    const docRef = await addDoc(collection(db, "subscriptions"), subData);
    return docRef.id;
  } catch (error: unknown) {
    console.error("[admin/subscriptions] Error al crear suscripción:", error);
    throw new Error("No se pudo crear la suscripción");
  }
}

/**
 * Obtiene todas las suscripciones activas ordenadas por fecha de vencimiento (más próximas primero).
 */
export async function getActiveSubscriptions(): Promise<Subscription[]> {
  try {
    const q = query(
      collection(db, "subscriptions"),
      where("status", "==", "active"),
      orderBy("endDate", "asc")
    );
    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        startDate: data.startDate?.toDate?.() ?? new Date(),
        endDate: data.endDate?.toDate?.() ?? new Date(),
        createdAt: data.createdAt?.toDate?.() ?? new Date(),
      } as Subscription;
    });
  } catch (error: unknown) {
    console.error("[admin/subscriptions] Error al obtener suscripciones:", error);
    return [];
  }
}

/**
 * Obtiene todas las suscripciones (activas + vencidas + renovadas) para el historial.
 */
export async function getAllSubscriptions(): Promise<Subscription[]> {
  try {
    const q = query(
      collection(db, "subscriptions"),
      orderBy("createdAt", "desc")
    );
    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        startDate: data.startDate?.toDate?.() ?? new Date(),
        endDate: data.endDate?.toDate?.() ?? new Date(),
        createdAt: data.createdAt?.toDate?.() ?? new Date(),
      } as Subscription;
    });
  } catch (error: unknown) {
    console.error("[admin/subscriptions] Error al obtener todas las suscripciones:", error);
    return [];
  }
}

/**
 * Obtiene las suscripciones de un cliente por teléfono.
 */
export async function getSubscriptionsByPhone(phone: string): Promise<Subscription[]> {
  try {
    const cleanPhone = phone.replace(/\D/g, "");
    const q = query(
      collection(db, "subscriptions"),
      where("clientPhone", "==", cleanPhone),
      orderBy("createdAt", "desc")
    );
    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        startDate: data.startDate?.toDate?.() ?? new Date(),
        endDate: data.endDate?.toDate?.() ?? new Date(),
        createdAt: data.createdAt?.toDate?.() ?? new Date(),
      } as Subscription;
    });
  } catch (error: unknown) {
    console.error("[admin/subscriptions] Error al obtener suscripciones por teléfono:", error);
    return [];
  }
}

/**
 * Obtiene el nombre original (primera inscripción) de un cliente por teléfono.
 * Si no existe, devuelve el nombre pasado como fallback.
 */
export async function getFirstRegisteredNameByPhone(
  phone: string,
  fallbackName: string
): Promise<string> {
  try {
    const cleanPhone = phone.replace(/\D/g, "");
    const q = query(
      collection(db, "subscriptions"),
      where("clientPhone", "==", cleanPhone),
      orderBy("createdAt", "asc")
    );
    const snapshot = await getDocs(q);

    if (snapshot.empty) return fallbackName;
    const firstDoc = snapshot.docs[0].data();
    return firstDoc.clientName || fallbackName;
  } catch (error: unknown) {
    console.error("[admin/subscriptions] Error al obtener nombre original:", error);
    return fallbackName;
  }
}

/**
 * Marca un recordatorio como enviado (anti-spam).
 * reminderKey: "reminder1Week" | "reminder2Days" | "reminder1Day"
 */
export async function markReminderSent(
  subscriptionId: string,
  reminderKey: "reminder1Week" | "reminder2Days" | "reminder1Day"
): Promise<void> {
  try {
    const subRef = doc(db, "subscriptions", subscriptionId);
    await updateDoc(subRef, {
      [reminderKey]: true,
      updatedAt: serverTimestamp(),
    });
  } catch (error: unknown) {
    console.error("[admin/subscriptions] Error al marcar recordatorio:", error);
    throw new Error("No se pudo actualizar el recordatorio");
  }
}

/**
 * Renueva una suscripción vencida (crea una nueva con el mismo plan).
 */
export async function renewSubscription(
  subscriptionId: string,
  newClientName?: string
): Promise<string> {
  try {
    const subRef = doc(db, "subscriptions", subscriptionId);
    const subSnap = await getDoc(subRef);

    if (!subSnap.exists()) {
      throw new Error("Suscripción no encontrada");
    }

    const oldSub = subSnap.data();

    // Marcar la antigua como renovada
    await updateDoc(subRef, {
      status: "renewed",
      updatedAt: serverTimestamp(),
    });

    // Crear la nueva suscripción
    const startDate = new Date();
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + oldSub.planDuration);

    const newSubData = {
      productId: oldSub.productId,
      productName: oldSub.productName,
      clientPhone: oldSub.clientPhone,
      clientName: newClientName || oldSub.clientName,
      startDate,
      endDate,
      planDuration: oldSub.planDuration,
      status: "active" as const,
      reminder1Week: false,
      reminder2Days: false,
      reminder1Day: false,
      renewedFrom: subscriptionId,
      createdAt: serverTimestamp(),
    };

    const newDocRef = await addDoc(collection(db, "subscriptions"), newSubData);
    return newDocRef.id;
  } catch (error: unknown) {
    console.error("[admin/subscriptions] Error al renovar suscripción:", error);
    throw new Error("No se pudo renovar la suscripción");
  }
}

/**
 * Cuenta suscripciones por estado de semáforo (para el Dashboard).
 */
export async function getSubscriptionTrafficLightCounts(): Promise<{
  expired: number;
  reminder1Day: number;
  reminder2Days: number;
  reminder1Week: number;
  active: number;
}> {
  try {
    const now = new Date();
    const oneDayFromNow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const twoDaysFromNow = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000);
    const oneWeekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    const allActive = await getActiveSubscriptions();

    let expired = 0;
    let reminder1Day = 0;
    let reminder2Days = 0;
    let reminder1Week = 0;
    let active = 0;

    allActive.forEach((sub) => {
      const end = sub.endDate;
      if (end <= now) {
        expired++;
      } else if (end <= oneDayFromNow && !sub.reminder1Day) {
        reminder1Day++;
      } else if (end <= twoDaysFromNow && !sub.reminder2Days) {
        reminder2Days++;
      } else if (end <= oneWeekFromNow && !sub.reminder1Week) {
        reminder1Week++;
      } else {
        active++;
      }
    });

    return { expired, reminder1Day, reminder2Days, reminder1Week, active };
  } catch (error: unknown) {
    console.error("[admin/subscriptions] Error al contar semáforo:", error);
    return { expired: 0, reminder1Day: 0, reminder2Days: 0, reminder1Week: 0, active: 0 };
  }
}
