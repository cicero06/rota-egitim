import type { Metadata } from "next";
import { TeacherAuthGate } from "@/components/TeacherAuthGate";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rota Eğitim | Öğrenme Gözlemi ve Eğitimci Onaylı Sokratik Destek",
  description:
    "Rota Eğitim: Kalabalık anaokulu sınıflarında tüm sınıfın katıldığı çok yönlü etkinliklerle öğretmen gözlemlerini kanıta dayalı Yaşayan Öğrenme Pasaportuna dönüştüren EdTech platformu.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <body className="min-h-screen bg-[#faf6ee] text-[#261b16] antialiased selection:bg-[#f2db8f] selection:text-[#261b16]">
        <TeacherAuthGate>{children}</TeacherAuthGate>
      </body>
    </html>
  );
}
