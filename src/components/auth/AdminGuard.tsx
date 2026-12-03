"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { subscribeToAuthStateChanged } from "@/services/auth";
import { Loader2 } from "lucide-react";

export function AdminGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectParam = searchParams.get("redirect");
  const [status, setStatus] = useState<"loading" | "authorized" | "unauthorized">("loading");

  useEffect(() => {
    let isMounted = true;

    const unsubscribe = subscribeToAuthStateChanged(async (firebaseUser) => {
      if (!isMounted) return;

      if (!firebaseUser) {
        setStatus("unauthorized");
        // Redirigir al login con la ruta actual como redirect
        const currentPath = window.location.pathname;
        router.replace(`/login?redirect=${encodeURIComponent(currentPath)}`);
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
