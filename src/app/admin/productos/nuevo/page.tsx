'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createProduct } from '@/services/admin/products';
import { compressAndConvertToBase64 } from '@/lib/utils';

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
    description: '',
    categoryId: 'streaming',
    price: 0,
    promotionalPrice: 0,
    stock: 0,
    sku: '',
    images: [] as string[],
    planDuration: 1,
    isActive: true,
    allowsCustomization: false,
  });

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newImages: string[] = [];
    for (let i = 0; i < files.length; i++) {
      const base64 = await compressAndConvertToBase64(files[i]);
      newImages.push(base64);
    }

    setFormData({ ...formData, images: [...formData.images, ...newImages] });
  };

  const removeImage = (index: number) => {
    const newImages = formData.images.filter((_, i) => i !== index);
    setFormData({ ...formData, images: newImages });
  };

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
            <label className="block text-appy-white-tech/80 mb-2">
              Subir imágenes (se pueden seleccionar múltiples)
            </label>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageUpload}
              className="w-full bg-appy-blue-deep/50 border border-appy-cyan-digital/30 rounded-lg px-4 py-2 text-white file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-appy-cyan-digital file:text-appy-blue-deep file:font-semibold hover:file:bg-appy-cyan-digital/90"
            />
          </div>

          {formData.images.length > 0 && (
            <div className="mt-4 grid grid-cols-3 gap-3">
              {formData.images.map((img, index) => (
                <div key={index} className="relative group">
                  <img
                    src={img}
                    alt={`Preview ${index + 1}`}
                    className="w-full h-32 object-cover rounded-lg border border-appy-cyan-digital/20"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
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
              <span className="text-appy-white-tech/80">Producto activo</span>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.allowsCustomization}
                onChange={(e) => setFormData({ ...formData, allowsCustomization: e.target.checked })}
                className="w-5 h-5 text-appy-cyan-digital bg-appy-blue-deep/50 border border-appy-cyan-digital/30 rounded focus:ring-appy-cyan-digital"
              />
              <span className="text-appy-white-tech/80">Permite personalización</span>
            </label>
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
