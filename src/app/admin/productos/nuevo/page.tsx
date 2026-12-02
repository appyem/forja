'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { createProduct } from '@/services/admin/products';
import { getProducts } from '@/services/admin/products'; // Necesario para validar SKU
import { Upload, X } from 'lucide-react';

const APPYGO_CATEGORIES = [
  { id: 'streaming', name: ' APPYGO PLAY', description: 'Netflix, Disney+, HBO, etc.' },
  { id: 'deportes', name: '⚽ APPYGO SPORTS', description: 'Deportes en vivo' },
  { id: 'musica', name: '🎵 APPYGO MUSIC', description: 'Spotify, Apple Music, etc.' },
  { id: 'productividad', name: '🛠️ APPYGO TOOLS', description: 'Office 365, Adobe, etc.' },
  { id: 'ia', name: ' APPYGO AI', description: 'ChatGPT, Midjourney, etc.' },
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

// Función para comprimir y convertir a Base64 (igual que en editar)
const compressAndConvertToBase64 = (file: File, maxWidth = 800, quality = 0.7): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event: ProgressEvent<FileReader>) => {
      const img = document.createElement('img');
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('No se pudo obtener el contexto del canvas'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const base64 = canvas.toDataURL('image/jpeg', quality);
        resolve(base64);
      };
      img.onerror = (error) => reject(error);
    };
    reader.onerror = (error) => reject(error);
  });
};

export default function NewProductPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasPromotionalPrice, setHasPromotionalPrice] = useState(false);
  
  // Estado del formulario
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

  // Estado para imágenes
  const [images, setImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const newImages = [...images, ...files].slice(0, 5); // Máximo 5 imágenes
    setImages(newImages);
    const previews = newImages.map((file) => URL.createObjectURL(file));
    setImagePreviews(previews);
  };

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
    setImagePreviews(imagePreviews.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 1. Validar que haya al menos una imagen (opcional, pero recomendado)
    if (images.length === 0) {
      alert('Por favor sube al menos una imagen del servicio.');
      return;
    }

    // 2. Validar SKU Único
    setIsSubmitting(true);
    try {
      const allProducts = await getProducts();
      const skuExists = allProducts.some((p) => p.sku.toLowerCase() === formData.sku.toLowerCase());
      
      if (skuExists) {
        alert(`❌ El SKU "${formData.sku}" ya está en uso. Por favor usa uno diferente.`);
        setIsSubmitting(false);
        return;
      }

      // 3. Comprimir imágenes
      const base64Images = await Promise.all(
        images.map((file) => compressAndConvertToBase64(file))
      );

      // 4. Crear producto
      await createProduct({
        name: formData.name,
        description: formData.description,
        categoryId: formData.categoryId,
        price: formData.price,
        promotionalPrice: hasPromotionalPrice && formData.promotionalPrice > 0 ? formData.promotionalPrice : undefined,
        stock: formData.stock,
        sku: formData.sku,
        images: base64Images,
        planDuration: formData.planDuration,
        isActive: formData.isActive,
        allowsCustomization: formData.allowsCustomization,
      });

      router.push('/admin/productos');
    } catch (error) {
      console.error('Error creating product:', error);
      alert('Error al crear el producto. Verifica los datos e inténtalo de nuevo.');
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
        {/* Información Básica */}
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
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-appy-white-tech/80 mb-2">Categoría APPYGO *</label>
                <select
                  value={formData.categoryId}
                  onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                  className="w-full bg-appy-blue-deep/50 border border-appy-cyan-digital/30 rounded-lg px-4 py-2 text-white"
                >
                  {APPYGO_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-appy-white-tech/80 mb-2">SKU (Único) *</label>
                <input
                  type="text"
                  required
                  value={formData.sku}
                  onChange={(e) => setFormData({ ...formData, sku: e.target.value.toUpperCase() })}
                  className="w-full bg-appy-blue-deep/50 border border-appy-cyan-digital/30 rounded-lg px-4 py-2 text-white font-mono uppercase"
                  placeholder="Ej: NET-1M-PREM"
                />
                <p className="text-xs text-appy-white-tech/50 mt-1">Debe ser único en todo el sistema.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Precio, Stock y Duración */}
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
                className={`w-full bg-appy-blue-deep/50 border border-appy-cyan-digital/30 rounded-lg px-4 py-2 text-white ${!hasPromotionalPrice ? 'opacity-50 cursor-not-allowed' : ''}`}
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
                  <option key={plan.value} value={plan.value}>{plan.label}</option>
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
                  if (!e.target.checked) setFormData({ ...formData, promotionalPrice: 0 });
                }}
                className="w-4 h-4 text-appy-cyan-digital bg-appy-blue-deep/50 border border-appy-cyan-digital/30 rounded focus:ring-appy-cyan-digital"
              />
              <span className="text-appy-white-tech/80">Activar precio promocional</span>
            </label>
          </div>
        </div>

        {/* Imágenes */}
        <div className="bg-appy-blue-deep p-6 rounded-xl border border-appy-cyan-digital/20">
          <h2 className="text-xl font-semibold text-white mb-4">Imágenes del Servicio</h2>
          <div className="space-y-4">
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-appy-cyan-digital/30 bg-appy-blue-deep/40 p-6 transition hover:border-appy-cyan-digital hover:bg-appy-cyan-digital/5">
              <Upload className="mb-2 h-8 w-8 text-appy-cyan-digital" />
              <span className="text-sm font-medium text-white">Haz clic para subir imágenes</span>
              <span className="mt-1 text-xs text-appy-white-tech/50">Se comprimen automáticamente (máx. 5 imágenes)</span>
              <input type="file" accept="image/*" multiple onChange={handleImageChange} className="hidden" />
            </label>
            
            {imagePreviews.length > 0 && (
              <div className="grid grid-cols-3 gap-3">
                {imagePreviews.map((preview, index) => (
                  <div key={index} className="relative aspect-square overflow-hidden rounded-lg border border-appy-cyan-digital/20">
                    <Image src={preview} alt={`Preview ${index + 1}`} fill className="object-cover" />
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-white transition hover:bg-red-600"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Opciones */}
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
            {isSubmitting ? 'Verificando y creando...' : 'Crear Servicio'}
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