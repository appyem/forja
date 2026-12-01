"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, Upload, X, Loader2, AlertCircle, ShieldCheck, Clock } from "lucide-react";
import { createProduct } from "@/services/admin/products";
import type { Product } from "@/lib/types";

const APPYGO_CATEGORIES = [
  { value: "streaming", label: "🎬 APPYGO PLAY" },
  { value: "deportes", label: "⚽ APPYGO SPORTS" },
  { value: "musica", label: "🎵 APPYGO MUSIC" },
  { value: "productividad", label: "🛠️ APPYGO TOOLS" },
  { value: "ia", label: "🤖 APPYGO AI" },
  { value: "educacion", label: "📚 APPYGO LEARN" },
  { value: "gaming", label: "🎮 APPYGO GAMING" },
  { value: "especiales", label: "🎁 APPYGO BOX" },
] as const;

const PLAN_OPTIONS = [
  { value: 1, label: "1 mes" },
  { value: 2, label: "2 meses" },
  { value: 3, label: "3 meses" },
  { value: 6, label: "6 meses" },
  { value: 8, label: "8 meses" },
  { value: 12, label: "12 meses" },
] as const;

const productSchema = z.object({
  name: z.string().min(3, "El nombre debe tener al menos 3 caracteres"),
  description: z.string().min(10, "La descripción debe tener al menos 10 caracteres"),
  categoryId: z.enum(["streaming", "deportes", "musica", "productividad", "ia", "educacion", "gaming", "especiales"], {
    message: "Selecciona una categoría válida",
  }),
  price: z.coerce.number().min(1000, "El precio debe ser al menos $1.000 COP"),
  hasPromotionalPrice: z.boolean(),
  promotionalPrice: z.coerce.number().min(0).optional(),
  sku: z.string().min(3, "El SKU debe tener al menos 3 caracteres"),
  stock: z.coerce.number().int().min(0, "El stock no puede ser negativo"),
  planDuration: z.coerce.number().min(1, "Selecciona la duración del plan").max(12),
  isActive: z.boolean(),
  allowsCustomization: z.boolean(),
});

type ProductFormData = z.infer<typeof productSchema>;

const compressAndConvertToBase64 = (file: File, maxWidth = 800, quality = 0.7): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);

    reader.onload = (event: ProgressEvent<FileReader>) => {
      const img = document.createElement("img");
      img.src = event.target?.result as string;

      img.onload = () => {
        const canvas = document.createElement("canvas");
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");

        if (!ctx) {
          reject(new Error("No se pudo obtener el contexto del canvas"));
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        const base64 = canvas.toDataURL("image/jpeg", quality);
        resolve(base64);
      };

      img.onerror = (error: Event | string) => reject(error);
    };

    reader.onerror = (error: ProgressEvent<FileReader>) => reject(error);
  });
};

const inputClass =
  "w-full rounded-xl border border-appy-cyan-digital/20 bg-appy-blue-deep px-4 py-2.5 text-sm text-white placeholder:text-appy-white-tech/30 focus:border-appy-cyan-digital focus:outline-none focus:ring-2 focus:ring-appy-cyan-digital/30";

export default function NewProductPage() {
  const router = useRouter();
  const [images, setImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      categoryId: "streaming",
      price: 0,
      hasPromotionalPrice: false,
      promotionalPrice: 0,
      stock: 0,
      planDuration: 1, // ✅ Valor por defecto
      isActive: true,
      allowsCustomization: false,
    },
  });

  const hasPromotionalPrice = useWatch({ control, name: "hasPromotionalPrice", defaultValue: false });
  const selectedDuration = useWatch({ control, name: "planDuration", defaultValue: 1 });

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const newImages = [...images, ...files].slice(0, 5);
    setImages(newImages);
    setImagePreviews(newImages.map((f) => URL.createObjectURL(f)));
  };

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
    setImagePreviews(imagePreviews.filter((_, i) => i !== index));
  };

  const onSubmit = async (data: ProductFormData) => {
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const base64Images = await Promise.all(images.map((f) => compressAndConvertToBase64(f)));

      const productData: Omit<Product, "id" | "slug" | "createdAt" | "updatedAt"> = {
        name: data.name,
        description: data.description,
        categoryId: data.categoryId,
        price: data.price,
        sku: data.sku,
        stock: data.stock,
        planDuration: data.planDuration, // ✅ Duración del plan
        isActive: data.isActive,
        allowsCustomization: data.allowsCustomization,
        images: base64Images,
      };

      if (data.hasPromotionalPrice && data.promotionalPrice && data.promotionalPrice > 0) {
        productData.promotionalPrice = data.promotionalPrice;
      }

      if (data.allowsCustomization) {
        productData.customizationOptions = { hasName: true, hasNumber: true, hasColors: true, maxTextLength: 15 };
      }

      await createProduct(productData);
      router.push("/admin/productos");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Error desconocido al crear el servicio";
      setErrorMessage(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <Link href="/admin/productos" className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-appy-white-tech/60 transition hover:text-appy-cyan-digital">
        <ArrowLeft className="h-4 w-4" /> Volver a servicios
      </Link>

      <h1 className="mb-2 text-2xl font-bold text-white">Nuevo servicio digital</h1>
      <p className="mb-6 flex items-center gap-2 text-sm text-appy-cyan-digital">
        <ShieldCheck className="h-4 w-4" /> Todos los servicios son 100% ORIGINALES y renovables
      </p>

      {errorMessage && (
        <div className="mb-6 flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          <AlertCircle className="h-5 w-5 flex-shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-2xl border border-appy-cyan-digital/15 bg-appy-blue-deep/60 p-6">
            <h2 className="mb-4 text-lg font-bold text-white">Información Básica</h2>
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-appy-white-tech/80">Nombre del servicio *</label>
                <input {...register("name")} className={inputClass} placeholder="Ej: Netflix 1 Mes - Original" />
                {errors.name && <p className="mt-1 text-xs text-red-400">{errors.name.message}</p>}
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-appy-white-tech/80">Descripción *</label>
                <textarea {...register("description")} rows={4} className={inputClass} placeholder="Describe el servicio, duración, dispositivos compatibles..." />
                {errors.description && <p className="mt-1 text-xs text-red-400">{errors.description.message}</p>}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium text-appy-white-tech/80">Categoría APPYGO *</label>
                  <select {...register("categoryId")} className={inputClass}>
                    {APPYGO_CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                  </select>
                  {errors.categoryId && <p className="mt-1 text-xs text-red-400">{errors.categoryId.message}</p>}
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-appy-white-tech/80">SKU *</label>
                  <input {...register("sku")} className={inputClass} placeholder="Ej: APPYGO-PLAY-NET-1M" />
                  {errors.sku && <p className="mt-1 text-xs text-red-400">{errors.sku.message}</p>}
                </div>
              </div>
            </div>
          </div>

          {/* ✅ NUEVO: Selector de Duración del Plan */}
          <div className="rounded-2xl border border-appy-cyan-digital/15 bg-appy-blue-deep/60 p-6">
            <h2 className="mb-2 flex items-center gap-2 text-lg font-bold text-white">
              <Clock className="h-5 w-5 text-appy-cyan-digital" />
              Duración del Plan *
            </h2>
            <p className="mb-4 text-sm text-appy-white-tech/60">
              Selecciona el tiempo de vigencia del servicio. El vencimiento se calculará automáticamente al activarlo.
            </p>
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
              {PLAN_OPTIONS.map((plan) => {
                const isSelected = selectedDuration === plan.value;
                return (
                  <button
                    key={plan.value}
                    type="button"
                    onClick={() => setValue("planDuration", plan.value, { shouldValidate: true })}
                    className={`rounded-xl border-2 px-3 py-3 text-sm font-bold transition ${
                      isSelected
                        ? "border-appy-cyan-digital bg-appy-cyan-digital/15 text-appy-cyan-digital"
                        : "border-appy-cyan-digital/20 bg-appy-blue-deep text-appy-white-tech/70 hover:border-appy-cyan-digital/40"
                    }`}
                  >
                    {plan.label}
                  </button>
                );
              })}
            </div>
            {errors.planDuration && <p className="mt-2 text-xs text-red-400">{errors.planDuration.message}</p>}
          </div>

          <div className="rounded-2xl border border-appy-cyan-digital/15 bg-appy-blue-deep/60 p-6">
            <h2 className="mb-4 text-lg font-bold text-white">Precio e Inventario</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-sm font-medium text-appy-white-tech/80">Precio (COP) *</label>
                <input type="number" {...register("price")} className={inputClass} placeholder="25000" />
                {errors.price && <p className="mt-1 text-xs text-red-400">{errors.price.message}</p>}
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-appy-white-tech/80">Precio Promocional</label>
                <input
                  type="number"
                  {...register("promotionalPrice")}
                  disabled={!hasPromotionalPrice}
                  className={`w-full rounded-xl border px-4 py-2.5 text-sm focus:outline-none focus:ring-2 ${
                    hasPromotionalPrice
                      ? "border-appy-cyan-digital/20 bg-appy-blue-deep text-white focus:border-appy-cyan-digital focus:ring-appy-cyan-digital/30"
                      : "border-appy-cyan-digital/10 bg-appy-blue-deep/40 text-appy-white-tech/30 cursor-not-allowed"
                  }`}
                  placeholder="19000"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-appy-white-tech/80">Stock (códigos disponibles) *</label>
                <input type="number" {...register("stock")} className={inputClass} placeholder="50" />
                {errors.stock && <p className="mt-1 text-xs text-red-400">{errors.stock.message}</p>}
              </div>
            </div>

            <div className="mt-4 flex items-center gap-3">
              <input type="checkbox" {...register("hasPromotionalPrice")} className="h-4 w-4 rounded border-appy-cyan-digital/30 bg-appy-blue-deep text-appy-cyan-digital focus:ring-appy-cyan-digital" />
              <span className="text-sm font-medium text-appy-white-tech/80">Activar precio promocional</span>
            </div>
          </div>

          <div className="rounded-2xl border border-appy-cyan-digital/15 bg-appy-blue-deep/60 p-6">
            <h2 className="mb-4 text-lg font-bold text-white">Opciones</h2>
            <div className="space-y-3">
              <label className="flex items-center gap-3">
                <input type="checkbox" {...register("isActive")} className="h-4 w-4 rounded border-appy-cyan-digital/30 bg-appy-blue-deep text-appy-cyan-digital focus:ring-appy-cyan-digital" />
                <span className="text-sm font-medium text-appy-white-tech/80">Servicio activo (visible en la tienda)</span>
              </label>
              <label className="flex items-center gap-3">
                <input type="checkbox" {...register("allowsCustomization")} className="h-4 w-4 rounded border-appy-cyan-digital/30 bg-appy-blue-deep text-appy-cyan-digital focus:ring-appy-cyan-digital" />
                <span className="text-sm font-medium text-appy-white-tech/80">Permite personalización (solo APPYGO BOX)</span>
              </label>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-appy-cyan-digital/15 bg-appy-blue-deep/60 p-6">
            <h2 className="mb-4 text-lg font-bold text-white">Imágenes</h2>
            <div className="space-y-4">
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-appy-cyan-digital/30 bg-appy-blue-deep/40 p-6 transition hover:border-appy-cyan-digital hover:bg-appy-cyan-digital/5">
                <Upload className="mb-2 h-8 w-8 text-appy-cyan-digital" />
                <span className="text-sm font-medium text-white">Haz clic para subir imágenes</span>
                <span className="mt-1 text-xs text-appy-white-tech/50">Se comprimen automáticamente (máx. 5 imágenes)</span>
                <input type="file" accept="image/*" multiple onChange={handleImageChange} className="hidden" />
              </label>

              {imagePreviews.length > 0 && (
                <div className="grid grid-cols-2 gap-3">
                  {imagePreviews.map((preview, index) => (
                    <div key={index} className="relative aspect-square overflow-hidden rounded-lg border border-appy-cyan-digital/20">
                      <Image src={preview} alt={`Vista previa ${index + 1}`} fill className="object-cover" />
                      <button type="button" onClick={() => removeImage(index)} className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-white transition hover:bg-red-600">
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <button type="submit" disabled={isSubmitting} className="flex w-full items-center justify-center gap-2 rounded-xl bg-appy-cyan-digital px-6 py-3 text-sm font-bold text-appy-blue-deep shadow-lg transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-50">
              {isSubmitting ? (<><Loader2 className="h-4 w-4 animate-spin" />Creando...</>) : "Crear servicio"}
            </button>
            <Link href="/admin/productos" className="flex w-full items-center justify-center rounded-xl border border-appy-cyan-digital/30 px-6 py-3 text-sm font-semibold text-white transition hover:bg-appy-cyan-digital/10">Cancelar</Link>
          </div>
        </div>
      </form>
    </div>
  );
}
