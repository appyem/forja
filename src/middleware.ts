import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // ✅ Proteger todas las rutas /admin/*
  if (pathname.startsWith("/admin")) {
    // Verificar si hay un token de autenticación en las cookies
    const authCookie = request.cookies.get("__session") || 
                       request.cookies.get("firebase:session:fitball-ec5f9");
    
    // Si no hay cookie de autenticación, redirigir al login
    if (!authCookie) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }

    // Si hay cookie pero no es admin, redirigir a /cuenta
    // Nota: La validación completa del claim se hace en el AdminGuard del cliente
    // El middleware solo verifica que exista sesión
  }

  return NextResponse.next();
}

// Configurar en qué rutas se ejecuta el middleware
export const config = {
  matcher: ["/admin/:path*"],
};
