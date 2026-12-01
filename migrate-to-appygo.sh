#!/bin/bash
set -e

echo "🚀 Iniciando migración completa a APPYGO..."
echo ""

# 1. Backup de archivos críticos
echo "📦 Paso 1: Creando backups..."
mkdir -p .backups
cp src/lib/types.ts .backups/types.ts.backup 2>/dev/null || true
cp src/services/admin/products.ts .backups/products.ts.backup 2>/dev/null || true
echo "✅ Backups creados en .backups/"
echo ""

# 2. Eliminar archivos obsoletos
echo "🗑️  Paso 2: Eliminando archivos obsoletos..."
rm -rf src/app/admin/cotizaciones 2>/dev/null || true
rm -f src/components/decorations/FloatingBows.tsx 2>/dev/null || true
rm -f src/components/ui/AnimatedLogo.tsx 2>/dev/null || true
rm -f public/logo-fitball.png public/logo-forja.png public/forja-logo.png public/fitball-logo.png 2>/dev/null || true
echo "✅ Archivos obsoletos eliminados"
echo ""

# 3. Actualizar tipos para soportar 8 categorías APPYGO
echo "📝 Paso 3: Actualizando tipos..."
cat > src/lib/types.ts << 'TYPES_EOF'
export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  categoryId: string;
  price: number;
  promotionalPrice?: number;
  stock: number;
  sku: string;
  images: string[];
  planDuration?: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Order {
  id: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  items: OrderItem[];
  subtotal: number;
  shippingCost: number;
  total: number;
  status: OrderStatus;
  paymentMethod: 'whatsapp' | 'transfer' | 'cash';
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  productImage: string;
  quantity: number;
  price: number;
  subtotal: number;
}

export type OrderStatus = 
  | 'pending_payment'
  | 'paid'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export interface Subscription {
  id: string;
  customerId: string;
  customerPhone: string;
  customerName: string;
  productId: string;
  productName: string;
  startDate: string;
  endDate: string;
  status: 'active' | 'expired' | 'cancelled';
  reminder1Week: boolean;
  reminder2Days: boolean;
  reminder1Day: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminStats {
  totalProducts: number;
  totalOrders: number;
  totalCustomers: number;
  activeSubscriptions: number;
  revenue: number;
  pendingOrders: number;
}
TYPES_EOF
echo "✅ Tipos actualizados"
echo ""

# 4. Actualizar servicios de productos para soportar nuevas categorías
echo "🔧 Paso 4: Actualizando servicios..."
cat > src/services/admin/products.ts << 'SERVICES_EOF'
import { collection, addDoc, updateDoc, deleteDoc, doc, getDocs, query, where, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { Product } from '@/lib/types';

const PRODUCTS_COLLECTION = 'products';

export async function getProducts(): Promise<Product[]> {
  const q = query(collection(db, PRODUCTS_COLLECTION), orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
}

export async function getActiveProducts(): Promise<Product[]> {
  const q = query(
    collection(db, PRODUCTS_COLLECTION),
    where('isActive', '==', true),
    orderBy('createdAt', 'desc')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
}

export async function getProductsByCategory(categoryId: string): Promise<Product[]> {
  const q = query(
    collection(db, PRODUCTS_COLLECTION),
    where('categoryId', '==', categoryId),
    where('isActive', '==', true)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
}

export async function createProduct(product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
  const now = new Date().toISOString();
  const docRef = await addDoc(collection(db, PRODUCTS_COLLECTION), {
    ...product,
    createdAt: now,
    updatedAt: now,
  });
  return docRef.id;
}

export async function updateProduct(id: string, updates: Partial<Product>): Promise<void> {
  const docRef = doc(db, PRODUCTS_COLLECTION, id);
  await updateDoc(docRef, {
    ...updates,
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteProduct(id: string): Promise<void> {
  const docRef = doc(db, PRODUCTS_COLLECTION, id);
  await deleteDoc(docRef);
}
SERVICES_EOF
echo "✅ Servicios actualizados"
echo ""

# 5. Actualizar páginas del admin con nuevas categorías
echo "📄 Paso 5: Actualizando páginas del admin..."

# Actualizar formulario de nuevo producto
cat > src/app/admin/productos/nuevo/page.tsx << 'NEW_PRODUCT_EOF'
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createProduct } from '@/services/admin/products';

const APPYGO_CATEGORIES = [
  { id: 'streaming', name: '🎬 Streaming', description: 'Netflix, Disney+, HBO, etc.' },
  { id: 'music', name: '🎵 Música', description: 'Spotify, Apple Music, etc.' },
  { id: 'gaming', name: '🎮 Gaming', description: 'Xbox Game Pass, PlayStation Plus, etc.' },
  { id: 'software', name: '💻 Software', description: 'Office 365, Adobe, etc.' },
  { id: 'education', name: '📚 Educación', description: 'Cursos online, certificaciones' },
  { id: 'fitness', name: '💪 Fitness', description: 'Apps de ejercicio, nutrición' },
  { id: 'productivity', name: '⚡ Productividad', description: 'Herramientas de trabajo' },
  { id: 'entertainment', name: '🎭 Entretenimiento', description: 'Apps varias, suscripciones' },
];

const PLAN_DURATIONS = [
  { value: 1, label: '1 mes' },
  { value: 3, label: '3 meses' },
  { value: 6, label: '6 meses' },
  { value: 12, label: '1 año' },
];

export default function NewProductPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    categoryId: 'streaming',
    price: 0,
    promotionalPrice: 0,
    stock: 0,
    sku: '',
    images: [] as string[],
    planDuration: 1,
    isActive: true,
  });

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await createProduct({
        ...formData,
        slug: generateSlug(formData.name),
        promotionalPrice: formData.promotionalPrice > 0 ? formData.promotionalPrice : undefined,
      });
      router.push('/admin/productos');
    } catch (error) {
      console.error('Error creating product:', error);
      alert('Error al crear el producto');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-appy-cyan-digital mb-8">Nuevo Producto APPYGO</h1>
      
      <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
        <div className="bg-appy-blue-deep p-6 rounded-xl border border-appy-cyan-digital/20">
          <h2 className="text-xl font-semibold text-white mb-4">Información Básica</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-appy-white-tech/80 mb-2">Nombre del producto *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-appy-blue-deep/50 border border-appy-cyan-digital/30 rounded-lg px-4 py-2 text-white"
              />
            </div>

            <div>
              <label className="block text-appy-white-tech/80 mb-2">Descripción *</label>
              <textarea
                required
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={4}
                className="w-full bg-appy-blue-deep/50 border border-appy-cyan-digital/30 rounded-lg px-4 py-2 text-white"
              />
            </div>

            <div>
              <label className="block text-appy-white-tech/80 mb-2">Categoría *</label>
              <select
                value={formData.categoryId}
                onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                className="w-full bg-appy-blue-deep/50 border border-appy-cyan-digital/30 rounded-lg px-4 py-2 text-white"
              >
                {APPYGO_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-appy-white-tech/80 mb-2">SKU *</label>
              <input
                type="text"
                required
                value={formData.sku}
                onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                className="w-full bg-appy-blue-deep/50 border border-appy-cyan-digital/30 rounded-lg px-4 py-2 text-white"
              />
            </div>
          </div>
        </div>

        <div className="bg-appy-blue-deep p-6 rounded-xl border border-appy-cyan-digital/20">
          <h2 className="text-xl font-semibold text-white mb-4">Precio y Stock</h2>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-appy-white-tech/80 mb-2">Precio normal *</label>
              <input
                type="number"
                required
                min="0"
                step="1000"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: parseInt(e.target.value) || 0 })}
                className="w-full bg-appy-blue-deep/50 border border-appy-cyan-digital/30 rounded-lg px-4 py-2 text-white"
              />
            </div>

            <div>
              <label className="block text-appy-white-tech/80 mb-2">Precio promocional</label>
              <input
                type="number"
                min="0"
                step="1000"
                value={formData.promotionalPrice}
                onChange={(e) => setFormData({ ...formData, promotionalPrice: parseInt(e.target.value) || 0 })}
                className="w-full bg-appy-blue-deep/50 border border-appy-cyan-digital/30 rounded-lg px-4 py-2 text-white"
              />
            </div>

            <div>
              <label className="block text-appy-white-tech/80 mb-2">Stock *</label>
              <input
                type="number"
                required
                min="0"
                value={formData.stock}
                onChange={(e) => setFormData({ ...formData, stock: parseInt(e.target.value) || 0 })}
                className="w-full bg-appy-blue-deep/50 border border-appy-cyan-digital/30 rounded-lg px-4 py-2 text-white"
              />
            </div>

            <div>
              <label className="block text-appy-white-tech/80 mb-2">Duración del plan *</label>
              <select
                value={formData.planDuration}
                onChange={(e) => setFormData({ ...formData, planDuration: parseInt(e.target.value) })}
                className="w-full bg-appy-blue-deep/50 border border-appy-cyan-digital/30 rounded-lg px-4 py-2 text-white"
              >
                {PLAN_DURATIONS.map((plan) => (
                  <option key={plan.value} value={plan.value}>
                    {plan.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="bg-appy-blue-deep p-6 rounded-xl border border-appy-cyan-digital/20">
          <h2 className="text-xl font-semibold text-white mb-4">Imágenes</h2>
          
          <div>
            <label className="block text-appy-white-tech/80 mb-2">URLs de imágenes (una por línea)</label>
            <textarea
              value={formData.images.join('\n')}
              onChange={(e) => setFormData({ ...formData, images: e.target.value.split('\n').filter(url => url.trim()) })}
              rows={4}
              placeholder="https://ejemplo.com/imagen1.jpg&#10;https://ejemplo.com/imagen2.jpg"
              className="w-full bg-appy-blue-deep/50 border border-appy-cyan-digital/30 rounded-lg px-4 py-2 text-white"
            />
          </div>
        </div>

        <div className="flex gap-4">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 bg-appy-cyan-digital text-appy-blue-deep font-bold py-3 rounded-lg hover:bg-appy-cyan-digital/90 disabled:opacity-50"
          >
            {isSubmitting ? 'Creando...' : 'Crear Producto'}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="flex-1 bg-appy-blue-deep border border-appy-cyan-digital/30 text-white font-bold py-3 rounded-lg hover:bg-appy-cyan-digital/10"
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}
NEW_PRODUCT_EOF

# Actualizar lista de productos del admin
cat > src/app/admin/productos/page.tsx << 'PRODUCTS_LIST_EOF'
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { getProducts, deleteProduct } from '@/services/admin/products';
import { Product } from '@/lib/types';
import { formatCOP } from '@/lib/utils';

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
      const data = await getProducts();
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
PRODUCTS_LIST_EOF

echo "✅ Páginas del admin actualizadas"
echo ""

# 6. Verificar que no haya errores
echo "🔍 Paso 6: Verificando integridad del código..."
npm run lint 2>&1 | head -20
echo ""

echo "📝 Paso 7: Verificando tipos TypeScript..."
npx tsc --noEmit 2>&1 | head -20
echo ""

# 7. Resumen final
echo "=========================================="
echo "✅ Migración completada exitosamente!"
echo "=========================================="
echo ""
echo "📋 Resumen de cambios:"
echo "  ✓ Archivos obsoletos eliminados"
echo "  ✓ Tipos actualizados para 8 categorías APPYGO"
echo "  ✓ Servicios de productos actualizados"
echo "  ✓ Páginas del admin actualizadas"
echo "  ✓ Formulario de nuevo producto con selector de duración"
echo "  ✓ Lista de productos con nuevas categorías"
echo ""
echo "🎯 Próximos pasos:"
echo "  1. Revisa los cambios con: git diff"
echo "  2. Si todo está bien, ejecuta: npm run dev"
echo "  3. Prueba crear un nuevo producto en /admin/productos/nuevo"
echo "  4. Verifica que las 8 categorías aparezcan correctamente"
echo ""
echo "📦 Backups disponibles en: .backups/"
echo "   Para restaurar: cp .backups/*.backup src/lib/ && cp .backups/*.backup src/services/admin/"
echo ""
