import type { Metadata, Viewport } from "next";
import { getLocale } from "@/lib/i18n";
import { ToastProvider } from "@/components/providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "PasariaID — Bersama UMKM, Indonesia Mendunia",
  description:
    "Marketplace produk UMKM Indonesia untuk pasar global. Belanja kerajinan, kopi, batik, dan produk lokal terbaik.",
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#15663d",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();
  return (
    <html lang={locale}>
      <body className="antialiased">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
