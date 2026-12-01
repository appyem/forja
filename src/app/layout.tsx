import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { InstallButton } from "@/components/pwa/InstallButton";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "APPYGO | Todo lo digital. A un clic.",
    template: "%s | APPYGO",
  },
  description:
    "APPYGO es tu tienda digital de servicios y streaming. Películas, música, deportes, IA, educación, videojuegos y herramientas de productividad en un solo lugar. Una marca de AppyEmpresa S.A.S.",
  manifest: "/manifest.json",
  metadataBase: new URL("https://appygo.com.co"),
  icons: {
    icon: "/favicon.ico",
    apple: "/logo_final.jpeg",
  },
  openGraph: {
    type: "website",
    locale: "es_CO",
    siteName: "APPYGO",
    title: "APPYGO | Todo lo digital. A un clic.",
    description:
      "Encuentra tus plataformas favoritas de streaming, IA, juegos y herramientas digitales en un solo lugar.",
  },
  twitter: {
    card: "summary_large_image",
    title: "APPYGO | Todo lo digital. A un clic.",
    description:
      "Streaming, IA, juegos, educación y más. Activa tu mundo digital.",
  },
};

export const viewport: Viewport = {
  themeColor: "#1167E8",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-appy-blue-deep text-appy-white-tech">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4
                     focus:z-50 focus:rounded-lg focus:bg-appy-blue-electric
                     focus:px-4 focus:py-2 focus:text-white"
        >
          Saltar al contenido
        </a>
        <SiteHeader />
        <main id="main" className="flex-1 relative">
          {children}
        </main>
        <SiteFooter />

        <Suspense fallback={null}>
          <InstallButton />
        </Suspense>
      </body>
    </html>
  );
}
