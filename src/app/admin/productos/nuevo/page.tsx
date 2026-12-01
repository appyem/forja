'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createProduct } from '@/services/admin/products';

const APPYGO_CATEGORIES = [
  { id: 'streaming', name: '🎬 APPYGO PLAY', description: 'Netflix, Disney+, HBO, etc.' },
  { id: 'deportes', name: '⚽ APPYGO SPORTS', description: 'Deportes en vivo' },
  { id: 'musica', name: '🎵 APPYGO MUSIC', description: 'Spotify, Apple Music, etc.' },
  { id: 'productividad', name: '🛠️ APPYGO TOOLS', description: 'Office 365, Adobe, etc.' },
  { id: 'ia', name: '🤖 APPYGO AI', description: 'ChatGPT, Midjourney, etc.' },
  { id: 'educacion', name: '📚 APPYGO LEARN', description: 'Cursos online, certificaciones' },
  { id: 'gaming', name: '🎮 APPYGO GAMING', description: 'Xbox Game Pass, PlayStation Plus, etc.' },
  { id: 'especiales', name: '🎁 APPYGO BOX', description: 'Combos y productos especiales' },
];

const PLAN_DURATIONS = [
  { value: 1, label: '1 mes' },
  { value: 2, label: '2 meses' },
  { value: 3, label: '3 meses' },
  { value: 6, label: '6 meses' },
  { value: 8, label: '8 meses' },
  { value: 12, label: '12 meses' },
];

export default function NewProductPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasPromotionalPrice, setHasPromotionalPrice] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    categoryId: 'streaming',
    price: 0,
    promotionalPrice: 0,
    stock: 0,
    sku: '',
    planDuration: 1,
    isActive: true,
    allowsCustomization: false,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await createProduct({
        name: formData.name,
        description: formData.description,
        categoryId: formData.categoryId,
        price: formData.price,
        promotionalPrice: hasPromotionalPrice && formData.promotionalPrice > 0 ? formData.promotionalPrice : undefined,
        stock: formData.stock,
        sku: formData.sku,
        images: [],
        planDuration: formData.planDuration,
        isActive: formData.isActive,
        allowsCustomization: formData.allowsCustomization,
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
      <Link
        href="/admin/productos"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-appy-white-tech/60 transition hover:text-appy-cyan-digital"
      >
        ← Volver a servicios
      </Link>

      <h1 className="text-3xl font-bold text-appy-cyan-digital mb-8">Nuevo Servicio APPYGO</h1>

      <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
        <div className="bg-appy-blue-deep p-6 rounded-xl border border-appy-cyan-digital/20">
          <h2 className="text-xl font-semibold text-white mb-4">Información Básica</h2>

          <div className="space-y-4">
            <div>
              <label className="block text-appy-white-tech/80 mb-2">Nombre del servicio *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-appy-blue-deep/50 border border-appy-cyan-digital/30 rounded-lg px-4 py-2 text-white"
                placeholder="Ej: Netflix Premium 1 Mes"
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
                placeholder="Describe el servicio, dispositivos compatibles, beneficios..."
              />
            </div>

            <div>
              <label className="block text-appy-white-tech/80 mb-2">Categoría APPYGO *</label>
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
                placeholder="Ej: APPYGO-PLAY-NET-1M"
              />
            </div>
          </div>
        </div>

        <div className="bg-appy-blue-deep p-6 rounded-xl border border-appy-cyan-digital/20">
          <h2 className="text-xl font-semibold text-white mb-4">Precio, Stock y Duración</h2>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-appy-white-tech/80 mb-2">Precio normal (COP) *</label>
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
              <label className="block text-appy-white-tech/80 mb-2">Precio promocional (COP)</label>
              <input
                type="number"
                min="0"
                step="1000"
                value={formData.promotionalPrice}
                onChange={(e) => setFormData({ ...formData, promotionalPrice: parseInt(e.target.value) || 0 })}
                disabled={!hasPromotionalPrice}
                className={`w-full bg-appy-blue-deep/50 border border-appy-cyan-digital/30 rounded-lg px-4 py-2 text-white ${
                  !hasPromotionalPrice ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              />
            </div>

            <div>
              <label className="block text-appy-white-tech/80 mb-2">Stock (códigos) *</label>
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

          <div className="mt-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={hasPromotionalPrice}
                onChange={(e) => {
                  setHasPromotionalPrice(e.target.checked);
                  if (!e.target.checked) {
                    setFormData({ ...formData, promotionalPrice: 0 });
                  }
                }}
                className="w-4 h-4 text-appy-cyan-digital bg-appy-blue-deep/50 border border-appy-cyan-digital/30 rounded focus:ring-appy-cyan-digital"
              />
              <span className="text-appy-white-tech/80">Activar precio promocional</span>
            </label>
          </div>
        </div>

        <div className="bg-appy-blue-deep p-6 rounded-xl border border-appy-cyan-digital/20">
          <h2 className="text-xl font-semibold text-white mb-4">Opciones</h2>

          <div className="space-y-3">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.isActive}
                onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                className="w-5 h-5 text-appy-cyan-digital bg-appy-blue-deep/50 border border-appy-cyan-digital/30 rounded focus:ring-appy-cyan-digital"
              />
              <span className="text-appy-white-tech/80">Servicio activo (visible en la tienda)</span>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.allowsCustomization}
                onChange={(e) => setFormData({ ...formData, allowsCustomization: e.target.checked })}
                className="w-5 h-5 text-appy-cyan-digital bg-appy-blue-deep/50 border border-appy-cyan-digital/30 rounded focus:ring-appy-cyan-digital"
              />
              <span className="text-appy-white-tech/80">Permite personalización (solo APPYGO BOX)</span>
            </label>
          </div>
        </div>

        <div className="flex gap-4">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 bg-appy-cyan-digital text-appy-blue-deep font-bold py-3 rounded-lg hover:bg-appy-cyan-digital/90 disabled:opacity-50"
          >
            {isSubmitting ? 'Creando...' : 'Crear Servicio'}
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
