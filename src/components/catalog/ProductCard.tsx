import Link from "next/link";
import Image from "next/image";
import { Zap } from "lucide-react";
import type { Product } from "@/lib/types";
import { formatCOP, getFinalPrice, getDiscountPercentage } from "@/lib/utils/format";
import { AddToCartButton } from "@/components/cart/AddToCartButton";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const finalPrice = getFinalPrice(product.price, product.promotionalPrice);
  const discount = getDiscountPercentage(product.price, product.promotionalPrice);
  const mainImage = product.images[0] || "/appygo-logo.png";

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-appy-cyan-digital/15 bg-appy-blue-deep/60 transition hover:-translate-y-1 hover:border-appy-cyan-digital/40 hover:shadow-xl hover:shadow-appy-blue-electric/20">
      {/* Imagen */}
      <Link
        href={`/producto/${product.slug}`}
        className="relative block aspect-square overflow-hidden bg-appy-blue-deep"
        aria-label={`Ver detalles de ${product.name}`}
      >
        <Image
          src={mainImage}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition duration-500 group-hover:scale-105"
        />

        {/* Badge de descuento */}
        {discount && (
          <span className="absolute left-3 top-3 rounded-full bg-appy-cyan-digital px-2.5 py-1 text-xs font-bold text-appy-blue-deep shadow-md">
            -{discount}%
          </span>
        )}

        {/* Badge de entrega inmediata */}
        <span className="absolute right-3 top-3 rounded-full bg-appy-blue-electric/90 px-2.5 py-1 text-xs font-semibold text-white shadow-md flex items-center gap-1">
          <Zap className="h-3 w-3" />
          Entrega inmediata
        </span>
      </Link>

      {/* Contenido */}
      <div className="flex flex-1 flex-col p-4">
        <Link href={`/producto/${product.slug}`} className="group/title">
          <h3 className="line-clamp-2 text-sm font-semibold text-white transition group-hover/title:text-appy-cyan-digital">
            {product.name}
          </h3>
        </Link>

        {/* Precios */}
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-lg font-bold text-appy-cyan-digital">
            {formatCOP(finalPrice)}
          </span>
          {discount && (
            <span className="text-sm text-appy-white-tech/40 line-through">
              {formatCOP(product.price)}
            </span>
          )}
        </div>

        {/* Stock disponible */}
        {product.stock > 0 && product.stock <= 5 && (
          <p className="mt-1 text-xs font-medium text-appy-cyan-digital/80">
            ¡Solo {product.stock} disponibles!
          </p>
        )}

        {/* Botón unificado */}
        <AddToCartButton product={product} />
      </div>
    </article>
  );
}
