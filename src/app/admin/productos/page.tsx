"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Plus, Edit2, Trash2, Loader2, Package, AlertTriangle, Tag, ShieldCheck } from "lucide-react";
import { getAllProductsForAdmin, deleteProduct } from "@/services/admin/products";
import { formatCOP } from "@/lib/utils/format";
import type { Product } from "@/lib/types";

const CATEGORY_LABELS: Record<string, string> = {
  streaming: "🎬 APPYGO PLAY",
  deportes: "⚽ APPYGO SPORTS",
  musica: "🎵 APPYGO MUSIC",
  productividad: "🛠️ APPYGO TOOLS",
  ia: "🤖 APPYGO AI",
  educacion: "📚 APPYGO LEARN",
  gaming: "🎮 APPYGO GAMING",
  especiales: "🎁 APPYGO BOX",
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    const loadProducts = async () => {
      try {
        const data = await getAllProductsForAdmin();
        if (isMounted) setProducts(data);
      } catch (error: unknown) {
        console.error("[admin/productos] Error:", error);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };
    loadProducts();
    return () => { isMounted = false; };
  }, []);

  const handleDelete = async (productId: string, productName: string) => {
    const confirmed = window.confirm(`¿Eliminar "${productName}"? Esta acción no se puede deshacer.`);
    if (!confirmed) return;
    setDeletingId(productId);
    try {
      await deleteProduct(productId);
      setProducts((prev) => prev.filter((p) => p.id !== productId));
    } catch (error: unknown) {
      console.error("[admin/productos] Error al eliminar:", error);
      alert("No se pudo eliminar el producto.");
    } finally {
      setDeletingId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-appy-cyan-digital" />
        <p className="ml-3 text-sm text-appy-white-tech/60">Cargando productos...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Productos <span className="text-appy-cyan-digital">digitales</span></h1>
          <p className="mt-1 text-sm text-appy-white-tech/60">
            {products.length} {products.length === 1 ? "servicio registrado" : "servicios registrados"}
          </p>
        </div>
        <Link
          href="/admin/productos/nuevo"
          className="inline-flex items-center gap-2 rounded-xl bg-appy-cyan-digital px-4 py-2.5 text-sm font-bold text-appy-blue-deep shadow-lg transition hover:bg-white"
        >
          <Plus className="h-4 w-4" />
          Nuevo servicio
        </Link>
      </div>

      {products.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-appy-cyan-digital/20 bg-appy-blue-deep/40 py-16 text-center">
          <Package className="mb-3 h-12 w-12 text-appy-cyan-digital/40" />
          <p className="text-lg font-semibold text-white">No hay servicios aún</p>
          <p className="mt-1 text-sm text-appy-white-tech/60">Crea tu primer servicio digital para empezar a vender.</p>
          <Link
            href="/admin/productos/nuevo"
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-appy-cyan-digital px-4 py-2 text-sm font-bold text-appy-blue-deep transition hover:bg-white"
          >
            <Plus className="h-4 w-4" />
            Crear servicio
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-appy-cyan-digital/15 bg-appy-blue-deep/60 shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-appy-cyan-digital/10 bg-appy-blue-deep/80">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-appy-white-tech/60">Servicio</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-appy-white-tech/60">SKU</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-appy-white-tech/60">Precio</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-appy-white-tech/60">Stock</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-appy-white-tech/60">Estado</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-appy-white-tech/60">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-appy-cyan-digital/10">
                {products.map((product) => (
                  <tr key={product.id} className="transition hover:bg-appy-cyan-digital/5">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-lg bg-appy-blue-deep">
                          <Image src={product.images[0] || "/appygo-logo.png"} alt={product.name} fill className="object-cover" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-white">{product.name}</p>
                          <p className="truncate text-xs text-appy-white-tech/60">
                            {CATEGORY_LABELS[product.categoryId] || product.categoryId}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-appy-white-tech/70">{product.sku}</td>
                    <td className="px-4 py-3 text-sm">
                      <p className="font-semibold text-appy-cyan-digital">{formatCOP(product.promotionalPrice ?? product.price)}</p>
                      {product.promotionalPrice && product.promotionalPrice < product.price && (
                        <p className="text-xs text-appy-white-tech/40 line-through">{formatCOP(product.price)}</p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {product.stock <= 0 ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-red-500/10 px-2 py-0.5 text-xs font-semibold text-red-400">
                          <AlertTriangle className="h-3 w-3" /> Agotado
                        </span>
                      ) : product.stock <= 5 ? (
                        <span className="inline-flex items-center rounded-full bg-appy-cyan-digital/10 px-2 py-0.5 text-xs font-semibold text-appy-cyan-digital">
                          {product.stock} uds.
                        </span>
                      ) : (
                        <span className="text-appy-white-tech/70">{product.stock} uds.</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <div className="flex flex-col gap-1.5">
                        {product.isActive ? (
                          <span className="inline-flex w-fit items-center rounded-full bg-green-500/10 px-2 py-0.5 text-xs font-semibold text-green-400">Activo</span>
                        ) : (
                          <span className="inline-flex w-fit items-center rounded-full bg-appy-white-tech/10 px-2 py-0.5 text-xs font-semibold text-appy-white-tech/60">Inactivo</span>
                        )}
                        {product.promotionalPrice && product.promotionalPrice > 0 && product.promotionalPrice < product.price && (
                          <span className="inline-flex w-fit items-center gap-1 rounded-full bg-appy-cyan-digital/10 px-2 py-0.5 text-xs font-semibold text-appy-cyan-digital">
                            <Tag className="h-3 w-3" /> Promoción
                          </span>
                        )}
                        <span className="inline-flex w-fit items-center gap-1 rounded-full bg-appy-blue-electric/10 px-2 py-0.5 text-xs font-semibold text-appy-blue-electric">
                          <ShieldCheck className="h-3 w-3" /> ORIGINAL
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/admin/productos/${product.id}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-appy-cyan-digital/20 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-appy-cyan-digital/10"
                        >
                          <Edit2 className="h-3.5 w-3.5" /> Editar
                        </Link>
                        <button
                          onClick={() => handleDelete(product.id, product.name)}
                          disabled={deletingId === product.id}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-500/20 px-3 py-1.5 text-xs font-semibold text-red-400 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {deletingId === product.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
