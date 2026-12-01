import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://forja-co-iota.vercel.app"),
  title: "APPYGO - Streaming y servicios digitales 100% originales",
  description:
    "Netflix, Spotify, Disney+, HBO Max, IA, Gaming y más. Servicios digitales 100% originales con entrega inmediata. Una marca de AppyEmpresa S.A.S.",
  keywords: ["streaming", "original", "Netflix", "Spotify", "Disney+", "servicios digitales", "APPYGO"],
  authors: [{ name: "AppyEmpresa S.A.S." }],
  creator: "APPYGO",
  publisher: "AppyEmpresa S.A.S.",
  icons: {
    icon: [{ url: "/appygo-logo.png", type: "image/png" }],
    apple: [{ url: "/appygo-logo.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    locale: "es_CO",
    url: "https://forja-co-iota.vercel.app",
    siteName: "APPYGO",
    title: "APPYGO - Streaming y servicios digitales 100% originales",
    description:
      "Netflix, Spotify, Disney+, HBO Max, IA, Gaming y más. Servicios digitales 100% originales con entrega inmediata. Una marca de AppyEmpresa S.A.S.",
    images: [
      {
        url: "/appygo-logo.png",
        width: 1200,
        height: 630,
        alt: "APPYGO - Streaming y servicios digitales 100% originales",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "APPYGO - Streaming y servicios digitales 100% originales",
    description:
      "Netflix, Spotify, Disney+, HBO Max, IA, Gaming y más. Servicios digitales 100% originales con entrega inmediata.",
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
