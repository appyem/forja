import type { Metadata } from "next";
import { ProductCard } from "@/components/catalog/ProductCard";
import { getActiveProducts, getProductsByCategory } from "@/services/products";
import { Search } from "lucide-react";

export const metadata: Metadata = {
  title: "Catálogo APPYGO",
  description:
    "Explora todos los servicios digitales APPYGO: streaming, música, gaming, IA, educación y más.",
};

interface CatalogPageProps {
  searchParams: Promise<{ cat?: string; q?: string }>;
}

const CATEGORIES = [
  { id: "todas", name: "Todas" },
  { id: "streaming", name: "🎬 APPYGO PLAY" },
  { id: "deportes", name: "⚽ APPYGO SPORTS" },
  { id: "musica", name: "🎵 APPYGO MUSIC" },
  { id: "productividad", name: "🛠️ APPYGO TOOLS" },
  { id: "ia", name: "🤖 APPYGO AI" },
  { id: "educacion", name: "📚 APPYGO LEARN" },
  { id: "gaming", name: "🎮 APPYGO GAMING" },
  { id: "especiales", name: "🎁 APPYGO BOX" },
];

export default async function CatalogPage({ searchParams }: CatalogPageProps) {
  const params = await searchParams;
  const categoryFilter = params.cat ?? "todas";
  const searchQuery = (params.q ?? "").toLowerCase().trim();

  const products =
    categoryFilter === "todas"
      ? await getActiveProducts()
      : await getProductsByCategory(categoryFilter);

  const filteredProducts = searchQuery
    ? products.filter(
        (p) =>
          p.name.toLowerCase().includes(searchQuery) ||
          p.description.toLowerCase().includes(searchQuery)
      )
    : products;

  const activeCategory = CATEGORIES.find((c) => c.id === categoryFilter) ?? CATEGORIES[0];

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          Catálogo
        </h1>
        <p className="mt-2 text-sm text-appy-white-tech/60">
          {filteredProducts.length}{" "}
          {filteredProducts.length === 1 ? "producto disponible" : "productos disponibles"}
          {activeCategory.id !== "todas" ? ` en ${activeCategory.name}` : ""}
        </p>
      </div>

      <div className="mb-8 flex flex-col gap-4 rounded-2xl border border-appy-cyan-digital/20 bg-appy-blue-deep/60 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const isActive = cat.id === categoryFilter;
            const href = cat.id === "todas" ? "/catalogo" : `/catalogo?cat=${cat.id}`;
            return (
              <a
                key={cat.id}
                href={href}
                className={
                  "rounded-full px-4 py-1.5 text-sm font-semibold transition " +
                  (isActive
                    ? "bg-appy-cyan-digital text-appy-blue-deep"
                    : "bg-appy-cyan-digital/10 text-appy-cyan-digital hover:bg-appy-cyan-digital/20")
                }
              >
                {cat.name}
              </a>
            );
          })}
        </div>

        <form action="/catalogo" method="GET" className="flex w-full items-center gap-2 sm:w-72">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-appy-white-tech/40" />
            <input
              type="search"
              name="q"
              defaultValue={searchQuery}
              placeholder="Buscar producto..."
              className="w-full rounded-xl border border-appy-cyan-digital/20 bg-appy-blue-deep py-2 pl-9 pr-3 text-sm text-white placeholder:text-appy-white-tech/40 focus:border-appy-cyan-digital focus:outline-none focus:ring-2 focus:ring-appy-cyan-digital/30"
            />
          </div>
          {categoryFilter !== "todas" && (
            <input type="hidden" name="cat" value={categoryFilter} />
          )}
        </form>
      </div>

      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-appy-cyan-digital/20 bg-appy-blue-deep/40 py-16 text-center">
          <p className="text-lg font-semibold text-white">
            No encontramos productos
          </p>
          <p className="mt-1 text-sm text-appy-white-tech/60">
            Intenta con otra categoría o término de búsqueda.
          </p>
          <a
            href="/catalogo"
            className="mt-4 inline-flex items-center rounded-xl bg-appy-cyan-digital px-4 py-2 text-sm font-semibold text-appy-blue-deep transition hover:bg-white"
          >
            Ver todos los productos
          </a>
        </div>
      )}
    </section>
  );
}
