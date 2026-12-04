import type { Metadata } from "next";
import "./globals.css";
import AppShell from "@/components/layout/AppShell";
export const metadata: Metadata = {
  title: "LectIA · Tu espacio de lectura FIIS-UNI",
  description:
    "Organiza materiales por cursos y semanas. Lee, interpreta y conversa con un tutor académico basado en Llama.",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
