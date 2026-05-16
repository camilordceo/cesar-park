import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cesar-Park",
  description: "Rehabilitación cognitiva diaria",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
