"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, Package, Zap, Users, LogOut, ArrowLeft, ShieldCheck, Bell } from "lucide-react";
import { logoutUser } from "@/services/auth";

const links = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/productos", label: "Servicios", icon: Package },
  { href: "/admin/pedidos", label: "Activaciones", icon: Zap },
  { href: "/admin/clientes", label: "Clientes", icon: Users },
  { href: "/admin/semaforo", label: "Semáforo", icon: Bell },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await logoutUser();
    router.push("/");
  };

  return (
    <aside className="flex w-64 flex-col border-r border-appy-cyan-digital/10 bg-appy-blue-deep">
      <div className="flex h-20 items-center gap-3 border-b border-appy-cyan-digital/10 px-6">
        <div className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br from-appy-blue-electric to-appy-cyan-digital shadow-lg shadow-appy-blue-electric/30">
          <Image
            src="/appygo-logo.png"
            alt="APPYGO"
            width={32}
            height={32}
            className="h-8 w-8 object-contain"
          />
        </div>
        <div>
          <span className="text-lg font-extrabold tracking-tight text-white">
            APPY<span className="text-appy-cyan-digital">GO</span>
          </span>
          <p className="flex items-center gap-1 text-[10px] font-medium text-appy-cyan-digital/80">
            <ShieldCheck className="h-3 w-3" /> Admin · ORIGINAL
          </p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 p-4">
        {links.map((link) => {
          const isActive = pathname === link.href;
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                isActive
                  ? "bg-appy-cyan-digital/15 text-appy-cyan-digital"
                  : "text-appy-white-tech/70 hover:bg-appy-cyan-digital/5 hover:text-white"
              }`}
            >
              <Icon className="h-5 w-5" />
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-appy-cyan-digital/10 p-4 space-y-2">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-appy-white-tech/70 transition hover:bg-appy-cyan-digital/5 hover:text-white"
        >
          <ArrowLeft className="h-5 w-5" />
          Volver a la tienda
        </Link>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-red-400 transition hover:bg-red-500/10"
        >
          <LogOut className="h-5 w-5" />
          Cerrar sesión
        </button>
      </div>
    </aside>
  );
}
