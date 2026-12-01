import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { CartProvider } from "@/components/cart/CartContext";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "APPYGO - Servicios de streaming y suscripciones digitales",
  description: "Plataforma de gestión de suscripciones digitales: Netflix, Spotify, Disney+, HBO Max y más. Activa tus servicios en minutos.",
  icons: {
    icon: [
      { url: "/appygo-logo.png", type: "image/png" },
      { url: "/appygo-logo.png", rel: "shortcut icon" },
    ],
    apple: [
      { url: "/appygo-logo.png", sizes: "180x180", type: "image/png" },
    ],
  },
  openGraph: {
    type: "website",
    locale: "es_CO",
    url: "https://appygo.com",
    siteName: "APPYGO",
    title: "APPYGO - Servicios de streaming y suscripciones digitales",
    description: "Plataforma de gestión de suscripciones digitales: Netflix, Spotify, Disney+, HBO Max y más. Activa tus servicios en minutos.",
    images: [
      {
        url: "/appygo-logo.png",
        width: 1200,
        height: 630,
        alt: "APPYGO Logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "APPYGO - Servicios de streaming y suscripciones digitales",
    description: "Plataforma de gestión de suscripciones digitales: Netflix, Spotify, Disney+, HBO Max y más.",
    images: ["/appygo-logo.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className={inter.className}>
        <CartProvider>
          <SiteHeader />
          <main className="min-h-screen">{children}</main>
          <SiteFooter />
        </CartProvider>
      </body>
    </html>
  );
}
