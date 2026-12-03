"use client";

import { useState, useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import { ShoppingBag, Search, Menu, X, User, Home, ChevronDown, Shield } from "lucide-react";
import { subscribeToAuthStateChanged } from "@/services/auth";
import { auth } from "@/lib/firebase/client";
import { useCartStore } from "@/stores/cartStore";

const appyCategories = [
  { slug: "streaming", name: "APPYGO PLAY", emoji: "🎬", href: "/catalogo?cat=streaming" },
  { slug: "deportes", name: "APPYGO SPORTS", emoji: "⚽", href: "/catalogo?cat=deportes" },
  { slug: "musica", name: "APPYGO MUSIC", emoji: "🎵", href: "/catalogo?cat=musica" },
  { slug: "productividad", name: "APPYGO TOOLS", emoji: "🛠️", href: "/catalogo?cat=productividad" },
  { slug: "ia", name: "APPYGO AI", emoji: "🤖", href: "/catalogo?cat=ia" },
  { slug: "educacion", name: "APPYGO LEARN", emoji: "📚", href: "/catalogo?cat=educacion" },
  { slug: "gaming", name: "APPYGO GAMING", emoji: "🎮", href: "/catalogo?cat=gaming" },
  { slug: "especiales", name: "APPYGO BOX", emoji: "🎁", href: "/catalogo?cat=especiales" },
];

function getSnapshot() {
  return useCartStore.getState().getItemCount();
}
function getServerSnapshot() {
  return 0;
}
function subscribe(callback: () => void) {
  return useCartStore.subscribe(callback);
}

export function SiteHeader() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  // Detectar si el usuario es admin
  useEffect(() => {
    const unsubscribe = subscribeToAuthStateChanged(async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const tokenResult = await firebaseUser.getIdTokenResult();
          setIsAdmin(tokenResult.claims.admin === true);
        } catch {
          setIsAdmin(false);
        }
      } else {
        setIsAdmin(false);
      }
    });
    return () => unsubscribe();
  }, []);
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false);
  const itemCount = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  return (
    <header className="sticky top-0 z-40 bg-appy-blue-deep/95 backdrop-blur-md text-appy-white-tech shadow-lg border-b border-appy-cyan-digital/10">
      <div className="mx-auto flex h-20 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3" aria-label="APPYGO — inicio">
          <div className="relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-appy-blue-electric via-appy-cyan-digital to-appy-blue-deep shadow-lg shadow-appy-blue-electric/40 ring-2 ring-appy-cyan-digital/30 transition-transform hover:scale-105">
            <div className="absolute inset-0 bg-gradient-to-b from-white/25 to-transparent" />
            <Image
              src="/appygo-logo.png"
              alt="APPYGO"
              width={48}
              height={48}
              priority
              className="relative z-10 h-full w-full object-contain"
            />
          </div>
          <div className="hidden sm:block">
            <span className="text-xl font-extrabold tracking-tight text-white">
              APPY<span className="text-appy-cyan-digital">GO</span>
            </span>
            <p className="text-[10px] font-medium text-appy-cyan-digital/80 -mt-1">
              Todo el Streaming y digital. A un Clic.
            </p>
          </div>
        </Link>

        <nav aria-label="Principal" className="hidden items-center gap-6 text-sm font-semibold text-appy-white-tech lg:flex">
          <Link href="/" className="flex items-center gap-1 transition hover:text-appy-cyan-digital">
            <Home className="h-4 w-4" /> Inicio
          </Link>
          
          <div
            className="relative"
            onMouseEnter={() => setIsCategoriesOpen(true)}
            onMouseLeave={() => setIsCategoriesOpen(false)}
          >
            <button
              onClick={() => setIsCategoriesOpen(!isCategoriesOpen)}
              className="flex items-center gap-1 transition hover:text-appy-cyan-digital"
            >
              Categorías <ChevronDown className="h-4 w-4" />
            </button>
            {isCategoriesOpen && (
              <div className="absolute top-full left-0 mt-2 w-72 rounded-xl border border-appy-cyan-digital/20 bg-appy-blue-deep/95 backdrop-blur-md p-3 shadow-2xl">
                <div className="grid grid-cols-2 gap-2">
                  {appyCategories.map((cat) => (
                    <Link
                      key={cat.slug}
                      href={cat.href}
                      onClick={() => setIsCategoriesOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-appy-white-tech transition hover:bg-appy-cyan-digital/10 hover:text-appy-cyan-digital"
                    >
                      <span className="text-lg">{cat.emoji}</span>
                      {cat.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Link href="/catalogo" className="transition hover:text-appy-cyan-digital">Catálogo</Link>
        </nav>

        <div className="flex items-center gap-1">
          <Link
            href="/"
            aria-label="Inicio"
            className="rounded-lg p-2 text-appy-white-tech transition hover:bg-white/10 lg:hidden"
          >
            <Home className="h-5 w-5" />
          </Link>
          <Link
            href="/catalogo"
            aria-label="Catálogo"
            className="rounded-lg p-2 text-appy-white-tech transition hover:bg-white/10 lg:hidden"
          >
            <ShoppingBag className="h-5 w-5" />
          </Link>
          <button type="button" aria-label="Buscar" className="rounded-lg p-2 text-appy-white-tech transition hover:bg-white/10">
            <Search className="h-5 w-5" aria-hidden="true" />
          </button>
          <Link href={isAdmin ? "/admin" : "/cuenta"} aria-label={isAdmin ? "Panel Admin" : "Mi cuenta"} className="rounded-lg p-2 text-appy-white-tech transition hover:bg-white/10">
            <User className="h-5 w-5" aria-hidden="true" />
          </Link>
          <Link href="/carrito" aria-label="Carrito" className="relative rounded-lg p-2 text-appy-white-tech transition hover:bg-white/10">
            <ShoppingBag className="h-5 w-5" aria-hidden="true" />
            {itemCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-appy-cyan-digital px-1.5 text-[11px] font-bold text-appy-blue-deep">
                {itemCount}
              </span>
            )}
          </Link>
          <button
            type="button"
            aria-label={isMenuOpen ? "Cerrar menú" : "Abrir menú"}
            className="rounded-lg p-2 text-appy-white-tech transition hover:bg-white/10 lg:hidden"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <div className="border-t border-appy-cyan-digital/10 bg-appy-blue-deep lg:hidden">
          <nav className="flex flex-col space-y-1 p-4">
            <Link href="/" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-appy-white-tech hover:bg-appy-cyan-digital/10" onClick={() => setIsMenuOpen(false)}>
              <Home className="h-4 w-4" /> Inicio
            </Link>
            <Link href="/catalogo" className="rounded-lg px-3 py-2 text-sm font-medium text-appy-white-tech hover:bg-appy-cyan-digital/10" onClick={() => setIsMenuOpen(false)}>
              Catálogo completo
            </Link>
            <div className="my-2 border-t border-appy-cyan-digital/10" />
            <p className="px-3 text-xs font-semibold uppercase tracking-wider text-appy-cyan-digital">Categorías</p>
            {appyCategories.map((cat) => (
              <Link
                key={cat.slug}
                href={cat.href}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-appy-white-tech hover:bg-appy-cyan-digital/10"
                onClick={() => setIsMenuOpen(false)}
              >
                <span>{cat.emoji}</span>
                {cat.name}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
