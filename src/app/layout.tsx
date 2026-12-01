import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://forja-co-iota.vercel.app"),
  title: "APPYGO - Todo el Streaming y digital. A un Clic.",
  description:
    "Plataforma de gestión de suscripciones digitales: Netflix, Spotify, Disney+, HBO Max y más. Activa tus servicios en minutos.",
  icons: {
    icon: [{ url: "/appygo-logo.png", type: "image/png" }],
    apple: [{ url: "/appygo-logo.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    locale: "es_CO",
    siteName: "APPYGO",
    title: "APPYGO - Todo el Streaming y digital. A un Clic.",
    description:
      "Plataforma de gestión de suscripciones digitales: Netflix, Spotify, Disney+, HBO Max y más. Activa tus servicios en minutos.",
    images: [
      {
        url: "/appygo-logo.png",
        width: 1200,
        height: 630,
        alt: "APPYGO - Todo el Streaming y digital. A un Clic.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "APPYGO - Todo el Streaming y digital. A un Clic.",
    description:
      "Plataforma de gestión de suscripciones digitales: Netflix, Spotify, Disney+, HBO Max y más.",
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
        <SiteHeader />
        <main className="min-h-screen">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
