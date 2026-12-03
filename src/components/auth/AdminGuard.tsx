"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { subscribeToAuthStateChanged, logoutUser } from "@/services/auth";
import { Loader2 } from "lucide-react";

export function AdminGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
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
        // ✅ Verificar Custom Claim directamente del token
        const tokenResult = await firebaseUser.getIdTokenResult();
        const isAdmin = tokenResult.claims.admin === true;

        if (!isMounted) return;

        if (isAdmin) {
          setStatus("authorized");
        } else {
          console.warn("[AdminGuard] Acceso no autorizado - usuario sin claim admin:", firebaseUser.uid);
          setStatus("unauthorized");
          router.replace("/cuenta");
        }
      } catch (error) {
        console.error("[AdminGuard] Error al verificar token:", error instanceof Error ? error.message : "Error desconocido");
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

  // ✅ Cerrar sesión automáticamente cuando el usuario salga de /admin
  useEffect(() => {
    if (status === "authorized" && !pathname.startsWith("/admin")) {
      // El usuario está logueado como admin pero navegó fuera del panel
      // Cerrar sesión por seguridad
      logoutUser().then(() => {
        console.log("[AdminGuard] Sesión cerrada automáticamente al salir del panel admin");
      });
    }
  }, [pathname, status]);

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
