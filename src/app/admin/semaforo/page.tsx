"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Loader2,
  MessageCircle,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Bell,
  BellOff,
  Flame,
} from "lucide-react";
import { getActiveSubscriptions, markReminderSent } from "@/services/admin/subscriptions";
import type { Subscription } from "@/lib/types";

interface TrafficLightState {
  color: "expired" | "1day" | "2days" | "1week" | "active";
  label: string;
  daysRemaining: number;
}

function getTrafficLightState(sub: Subscription): TrafficLightState {
  const now = new Date();
  const end = sub.endDate;
  const diffMs = end.getTime() - now.getTime();
  const daysRemaining = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  if (diffMs <= 0) {
    return { color: "expired", label: "Vencida", daysRemaining: 0 };
  } else if (daysRemaining <= 1 && !sub.reminder1Day) {
    return { color: "1day", label: "1 día", daysRemaining };
  } else if (daysRemaining <= 2 && !sub.reminder2Days) {
    return { color: "2days", label: "2 días", daysRemaining };
  } else if (daysRemaining <= 7 && !sub.reminder1Week) {
    return { color: "1week", label: "1 semana", daysRemaining };
  } else {
    return { color: "active", label: "Activa", daysRemaining };
  }
}

const COLOR_STYLES: Record<TrafficLightState["color"], { bg: string; text: string; border: string }> = {
  expired: { bg: "bg-red-500/10", text: "text-red-400", border: "border-red-500/30" },
  "1day": { bg: "bg-orange-500/10", text: "text-orange-400", border: "border-orange-500/30" },
  "2days": { bg: "bg-yellow-500/10", text: "text-yellow-400", border: "border-yellow-500/30" },
  "1week": { bg: "bg-green-500/10", text: "text-green-400", border: "border-green-500/30" },
  active: { bg: "bg-appy-cyan-digital/10", text: "text-appy-cyan-digital", border: "border-appy-cyan-digital/30" },
};

export default function AdminTrafficLightPage() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | TrafficLightState["color"]>("all");
  const [sendingReminder, setSendingReminder] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadSubscriptions = async () => {
      try {
        const data = await getActiveSubscriptions();
        if (isMounted) setSubscriptions(data);
      } catch (error: unknown) {
        console.error("[admin/semaforo] Error:", error);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadSubscriptions();
    return () => { isMounted = false; };
  }, []);

  const handleSendReminder = async (sub: Subscription, state: TrafficLightState) => {
    setSendingReminder(sub.id);

    try {
      const planLabel = `${sub.planDuration} ${sub.planDuration === 1 ? "mes" : "meses"}`;
      const message = `Hola ${sub.clientName} 👋\n\nTe recordamos que tu suscripción de **${sub.productName}** vence en **${state.daysRemaining} día${state.daysRemaining !== 1 ? "s" : ""}**.\n\n🛡️ Servicio 100% ORIGINAL y renovable (${planLabel}).\n\n¿Quieres renovarla? Responde aquí y te activamos al instante 🚀\n\n— Equipo APPYGO | Todo lo digital. A un clic.`;

      const phone = sub.clientPhone.replace(/\D/g, "");
      const url = `https://wa.me/57${phone}?text=${encodeURIComponent(message)}`;
      window.open(url, "_blank");

      let reminderKey: "reminder1Day" | "reminder2Days" | "reminder1Week";
      if (state.color === "1day") reminderKey = "reminder1Day";
      else if (state.color === "2days") reminderKey = "reminder2Days";
      else reminderKey = "reminder1Week";

      await markReminderSent(sub.id, reminderKey);

      setSubscriptions((prev) =>
        prev.map((s) =>
          s.id === sub.id ? { ...s, [reminderKey]: true } : s
        )
      );
    } catch (error: unknown) {
      console.error("[admin/semaforo] Error al enviar recordatorio:", error);
      alert("No se pudo enviar el recordatorio");
    } finally {
      setSendingReminder(null);
    }
  };

  const subscriptionsWithState = subscriptions.map((sub) => ({
    sub,
    state: getTrafficLightState(sub),
  }));

  const filteredSubscriptions = filter === "all"
    ? subscriptionsWithState
    : subscriptionsWithState.filter((s) => s.state.color === filter);

  const counts = {
    expired: subscriptionsWithState.filter((s) => s.state.color === "expired").length,
    "1day": subscriptionsWithState.filter((s) => s.state.color === "1day").length,
    "2days": subscriptionsWithState.filter((s) => s.state.color === "2days").length,
    "1week": subscriptionsWithState.filter((s) => s.state.color === "1week").length,
    active: subscriptionsWithState.filter((s) => s.state.color === "active").length,
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-appy-cyan-digital" />
        <p className="ml-3 text-sm text-appy-white-tech/60">Cargando semáforo...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">
          🚦 Semáforo de Renovaciones
        </h1>
        <p className="mt-1 text-sm text-appy-white-tech/60">
          Recordatorios automáticos anti-spam por WhatsApp
        </p>
      </div>

      {/* Filtros */}
      <div className="mb-6 flex flex-wrap gap-2">
        <button
          onClick={() => setFilter("all")}
          className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
            filter === "all"
              ? "bg-appy-cyan-digital text-appy-blue-deep"
              : "border border-appy-cyan-digital/20 text-white hover:bg-appy-cyan-digital/10"
          }`}
        >
          Todos ({subscriptions.length})
        </button>
        <button
          onClick={() => setFilter("expired")}
          className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
            filter === "expired"
              ? "bg-red-500 text-white"
              : "border border-red-500/20 text-red-400 hover:bg-red-500/10"
          }`}
        >
          🔴 Vencidas ({counts.expired})
        </button>
        <button
          onClick={() => setFilter("1day")}
          className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
            filter === "1day"
              ? "bg-orange-500 text-white"
              : "border border-orange-500/20 text-orange-400 hover:bg-orange-500/10"
          }`}
        >
          🟠 1 día ({counts["1day"]})
        </button>
        <button
          onClick={() => setFilter("2days")}
          className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
            filter === "2days"
              ? "bg-yellow-500 text-appy-blue-deep"
              : "border border-yellow-500/20 text-yellow-400 hover:bg-yellow-500/10"
          }`}
        >
          🟡 2 días ({counts["2days"]})
        </button>
        <button
          onClick={() => setFilter("1week")}
          className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
            filter === "1week"
              ? "bg-green-500 text-white"
              : "border border-green-500/20 text-green-400 hover:bg-green-500/10"
          }`}
        >
          🟢 1 semana ({counts["1week"]})
        </button>
        <button
          onClick={() => setFilter("active")}
          className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
            filter === "active"
              ? "bg-appy-cyan-digital text-appy-blue-deep"
              : "border border-appy-cyan-digital/20 text-appy-cyan-digital hover:bg-appy-cyan-digital/10"
          }`}
        >
          ⚪ Activas ({counts.active})
        </button>
      </div>

      {/* Tabla */}
      {filteredSubscriptions.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-appy-cyan-digital/20 bg-appy-blue-deep/40 py-16 text-center">
          <CheckCircle2 className="mb-3 h-12 w-12 text-appy-cyan-digital/40" />
          <p className="text-lg font-semibold text-white">No hay suscripciones en este estado</p>
          <p className="mt-1 text-sm text-appy-white-tech/60">Todo está bajo control.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-appy-cyan-digital/15 bg-appy-blue-deep/60 shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-appy-cyan-digital/10 bg-appy-blue-deep/80">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-appy-white-tech/60">Estado</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-appy-white-tech/60">Cliente</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-appy-white-tech/60">Servicio</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-appy-white-tech/60">Vencimiento</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-appy-white-tech/60">Plan</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-appy-white-tech/60">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-appy-cyan-digital/10">
                {filteredSubscriptions.map(({ sub, state }) => {
                  const colors = COLOR_STYLES[state.color];
                  const canSendReminder = state.color !== "expired" && state.color !== "active";
                  const isSending = sendingReminder === sub.id;

                  return (
                    <tr key={sub.id} className="transition hover:bg-appy-cyan-digital/5">
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${colors.bg} ${colors.text} ${colors.border} border`}>
                          {state.color === "expired" && <AlertTriangle className="h-3 w-3" />}
                          {state.color === "1day" && <Flame className="h-3 w-3" />}
                          {state.color === "2days" && <Clock className="h-3 w-3" />}
                          {state.color === "1week" && <Clock className="h-3 w-3" />}
                          {state.color === "active" && <CheckCircle2 className="h-3 w-3" />}
                          {state.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <p className="font-semibold text-white">{sub.clientName}</p>
                        <p className="text-xs text-appy-cyan-digital">📱 {sub.clientPhone}</p>
                      </td>
                      <td className="px-4 py-3 text-sm text-white">{sub.productName}</td>
                      <td className="px-4 py-3 text-sm text-appy-white-tech/70">
                        {new Date(sub.endDate).toLocaleDateString("es-CO")}
                        {state.color !== "expired" && (
                          <span className="ml-2 text-xs text-appy-white-tech/50">
                            (en {state.daysRemaining} día{state.daysRemaining !== 1 ? "s" : ""})
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm text-appy-white-tech/70">
                        {sub.planDuration} {sub.planDuration === 1 ? "mes" : "meses"}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {canSendReminder ? (
                          <button
                            onClick={() => handleSendReminder(sub, state)}
                            disabled={isSending}
                            className="inline-flex items-center gap-1 rounded-lg bg-appy-cyan-digital px-3 py-1.5 text-xs font-bold text-appy-blue-deep transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {isSending ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Bell className="h-3.5 w-3.5" />
                            )}
                            Recordar
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-lg border border-appy-cyan-digital/10 px-3 py-1.5 text-xs font-semibold text-appy-white-tech/40">
                            <BellOff className="h-3.5 w-3.5" />
                            Sin acción
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Info box */}
      <div className="mt-6 rounded-2xl border border-appy-cyan-digital/15 bg-appy-blue-deep/40 p-6">
        <h3 className="mb-2 text-sm font-bold text-white">Cómo funciona el anti-spam</h3>
        <ul className="space-y-1 text-xs text-appy-white-tech/70">
          <li>• <span className="text-orange-400">🟠 1 día:</span> Solo se envía si NO se ha enviado antes (bandera <code>reminder1Day</code> en false).</li>
          <li>• <span className="text-yellow-400">🟡 2 días:</span> Solo se envía si NO se ha enviado antes (bandera <code>reminder2Days</code> en false).</li>
          <li>• <span className="text-green-400">🟢 1 semana:</span> Solo se envía si NO se ha enviado antes (bandera <code>reminder1Week</code> en false).</li>
          <li>• Una vez enviado el recordatorio de un nivel, el botón desaparece para esa suscripción hasta que entre en la ventana del siguiente nivel.</li>
        </ul>
      </div>
    </div>
  );
}
