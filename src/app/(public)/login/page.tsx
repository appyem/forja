"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, Mail, Lock, User, AlertCircle } from "lucide-react";
import { loginUser, registerUser } from "@/services/auth";

const authSchema = z.object({
  email: z.string().email("Correo electrónico inválido"),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
  displayName: z.string().optional(),
});

type AuthFormData = z.infer<typeof authSchema>;

const inputClass =
  "w-full rounded-xl border border-appy-cyan-digital/20 bg-appy-blue-deep py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-appy-white-tech/30 focus:border-appy-cyan-digital focus:outline-none focus:ring-2 focus:ring-appy-cyan-digital/30";

export default function LoginPage() {
  const router = useRouter();
  const [isRegistering, setIsRegistering] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<AuthFormData>({
    resolver: zodResolver(authSchema),
    defaultValues: { email: "", password: "", displayName: "" },
  });

  const onSubmit = async (data: AuthFormData) => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      if (isRegistering) {
        const cleanName = data.displayName?.trim() || "";
        if (cleanName.length < 3) {
          setErrorMessage("El nombre es obligatorio para registrarse y debe tener al menos 3 caracteres.");
          setIsLoading(false);
          return;
        }
        const result = await registerUser(data.email, data.password, cleanName);
        if (!result.success) {
          setErrorMessage(result.error || "Error al registrar el usuario.");
        } else {
          router.push("/cuenta");
        }
      } else {
        const result = await loginUser(data.email, data.password);
        if (!result.success) {
          setErrorMessage("Correo o contraseña incorrectos.");
        } else if (result.user) {
          // ✅ Forzar refresh del token para obtener Custom Claims actualizados
          await result.user.getIdToken(true);
          const tokenResult = await result.user.getIdTokenResult();
          const isAdmin = tokenResult.claims.admin === true;
          
          if (isAdmin) {
            router.push("/admin");
          } else {
            router.push("/cuenta");
          }
        }
      }
    } catch {
      setErrorMessage("Ocurrió un error inesperado. Intenta de nuevo.");
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMode = () => {
    setIsRegistering(!isRegistering);
    setErrorMessage(null);
    reset();
  };

  return (
    <section className="mx-auto flex min-h-[80vh] w-full max-w-md flex-col justify-center px-4 py-12 sm:px-6 lg:px-8">
      <Link
        href="/"
        className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-appy-white-tech/60 transition hover:text-appy-cyan-digital"
      >
        <ArrowLeft className="h-4 w-4" />
        Volver al inicio
      </Link>

      <div className="rounded-2xl border border-appy-cyan-digital/15 bg-appy-blue-deep/60 p-8 shadow-xl">
        <div className="mb-6 flex items-center gap-3">
          <Image src="/appygo-logo.png" alt="APPYGO" width={40} height={40} className="h-10 w-10 object-contain" />
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white">
              {isRegistering ? "Crea tu cuenta" : "Bienvenido de nuevo"}
            </h1>
            <p className="text-xs text-appy-cyan-digital">APPYGO | Todo lo digital. A un clic.</p>
          </div>
        </div>

        {errorMessage && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          {isRegistering && (
            <div>
              <label className="mb-1 block text-sm font-medium text-appy-white-tech/80">Nombre completo *</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-appy-white-tech/40" />
                <input {...register("displayName")} className={inputClass} placeholder="Juan Pérez" />
              </div>
            </div>
          )}

          <div>
            <label className="mb-1 block text-sm font-medium text-appy-white-tech/80">Correo electrónico *</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-appy-white-tech/40" />
              <input {...register("email")} type="email" className={inputClass} placeholder="tu@correo.com" />
            </div>
            {errors.email && <p className="mt-1 text-xs text-red-400">{errors.email.message}</p>}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-appy-white-tech/80">Contraseña *</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-appy-white-tech/40" />
              <input {...register("password")} type="password" className={inputClass} placeholder="••••••••" />
            </div>
            {errors.password && <p className="mt-1 text-xs text-red-400">{errors.password.message}</p>}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-appy-cyan-digital px-6 py-3 text-sm font-bold text-appy-blue-deep shadow-lg transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isLoading ? (
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-appy-blue-deep border-t-transparent" />
            ) : (
              isRegistering ? "Crear cuenta" : "Iniciar sesión"
            )}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-appy-white-tech/60">
          {isRegistering ? "¿Ya tienes una cuenta?" : "¿No tienes una cuenta?"}{" "}
          <button
            type="button"
            onClick={toggleMode}
            className="font-semibold text-appy-cyan-digital transition hover:text-white hover:underline"
          >
            {isRegistering ? "Inicia sesión aquí" : "Regístrate gratis"}
          </button>
        </div>
      </div>
    </section>
  );
}
