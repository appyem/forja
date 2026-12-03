"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { subscribeToAuthStateChanged, getUserProfile } from "@/services/auth";
import { Loader2 } from "lucide-react";

export function AdminGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [status, setStatus] = useState<"loading" | "authorized" | "unauthorized">("loading");

  useEffect(() => {
    let isMounted = true;

    const unsubscribe = subscribeToAuthStateChanged(async (firebaseUser) => {
      if (!isMounted) return;

      if (!firebaseUser) {
        setStatus("unauthorized");
        router.replace("/login?redirect=/admin");
        return;
      }

      try {
        const profile = await getUserProfile(firebaseUser.uid);
        if (!isMounted) return;

        const role = String(profile?.role || "").trim().toLowerCase();
        
        if (role === "admin") {
          setStatus("authorized");
        } else {
          // Log seguro: solo registra el intento, no expone datos del usuario
          console.warn("[AdminGuard] Acceso no autorizado intentado para usuario:", firebaseUser.uid);
          setStatus("unauthorized");
          router.replace("/cuenta");
        }
      } catch (error) {
        // Log seguro de errores sin exponer detalles internos
        console.error("[AdminGuard] Error al verificar permisos:", error instanceof Error ? error.message : "Error desconocido");
        if (!isMounted) return;
        setStatus("unauthorized");
        router.replace("/cuenta");
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [router]);

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-appy-blue-deep">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-appy-cyan-digital" />
          <p className="text-sm text-appy-white-tech/60">Verificando permisos...</p>
        </div>
      </div>
    );
  }

  if (status === "unauthorized") {
    return null;
  }

  return <>{children}</>;
}
