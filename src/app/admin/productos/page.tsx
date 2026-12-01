'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { getAllProductsForAdmin, deleteProduct } from '@/services/admin/products';
import { Product } from '@/lib/types';
import { formatCOP } from '@/lib/utils/format';

const APPYGO_CATEGORIES: Record<string, string> = {
  streaming: '🎬 Streaming',
  music: '🎵 Música',
  gaming: '🎮 Gaming',
  software: '💻 Software',
  education: '📚 Educación',
  fitness: '💪 Fitness',
  productivity: '⚡ Productividad',
  entertainment: '🎭 Entretenimiento',
};

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const data = await getAllProductsForAdmin();
      setProducts(data);
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`¿Estás seguro de eliminar "${name}"?`)) return;
    
    try {
      await deleteProduct(id);
      setProducts(products.filter(p => p.id !== id));
    } catch (error) {
      console.error('Error deleting product:', error);
      alert('Error al eliminar el producto');
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <p className="text-appy-white-tech/60">Cargando productos...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-appy-cyan-digital">Productos APPYGO</h1>
        <Link
          href="/admin/productos/nuevo"
          className="bg-appy-cyan-digital text-appy-blue-deep font-bold px-6 py-3 rounded-lg hover:bg-appy-cyan-digital/90"
        >
          + Nuevo Producto
        </Link>
      </div>

      {products.length === 0 ? (
        <div className="text-center py-16 bg-appy-blue-deep rounded-xl border border-appy-cyan-digital/20">
          <p className="text-appy-white-tech/60 mb-4">No hay productos registrados</p>
          <Link
            href="/admin/productos/nuevo"
            className="inline-block bg-appy-cyan-digital text-appy-blue-deep font-bold px-6 py-3 rounded-lg hover:bg-appy-cyan-digital/90"
          >
            Crear primer producto
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {products.map((product) => (
            <div
              key={product.id}
              className="bg-appy-blue-deep p-6 rounded-xl border border-appy-cyan-digital/20 hover:border-appy-cyan-digital/40 transition"
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-sm bg-appy-cyan-digital/20 text-appy-cyan-digital px-3 py-1 rounded-full">
                      {APPYGO_CATEGORIES[product.categoryId] || product.categoryId}
                    </span>
                    {!product.isActive && (
                      <span className="text-sm bg-red-500/20 text-red-400 px-3 py-1 rounded-full">
                        Inactivo
                      </span>
                    )}
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-1">{product.name}</h3>
                  <p className="text-appy-white-tech/60 text-sm mb-3">{product.description}</p>
                  <div className="flex gap-6 text-sm">
                    <div>
                      <span className="text-appy-white-tech/60">Precio: </span>
                      <span className="text-appy-cyan-digital font-semibold">
                        {formatCOP(product.promotionalPrice || product.price)}
                      </span>
                      {product.promotionalPrice && product.promotionalPrice < product.price && (
                        <span className="text-appy-white-tech/40 line-through ml-2">
                          {formatCOP(product.price)}
                        </span>
                      )}
                    </div>
                    <div>
                      <span className="text-appy-white-tech/60">Stock: </span>
                      <span className="text-white font-semibold">{product.stock}</span>
                    </div>
                    <div>
                      <span className="text-appy-white-tech/60">Duración: </span>
                      <span className="text-white font-semibold">{product.planDuration} meses</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Link
                    href={`/admin/productos/${product.id}/editar`}
                    className="px-4 py-2 bg-appy-blue-deep border border-appy-cyan-digital/30 text-white rounded-lg hover:bg-appy-cyan-digital/10"
                  >
                    Editar
                  </Link>
                  <button
                    onClick={() => handleDelete(product.id, product.name)}
                    className="px-4 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30"
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
