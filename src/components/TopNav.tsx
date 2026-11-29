"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  RotateCcw,
  Trash2,
  Compass,
  LayoutGrid,
  GraduationCap,
  HeartHandshake,
  Home,
  LogOut,
} from "lucide-react";
import {
  clearAllObservations,
  hasAnyObservations,
  loadStudents,
  resetClassroomData,
} from "@/lib/storage";
import { logoutTeacher } from "@/components/TeacherAuthGate";

interface TopNavProps {
  onReset?: () => void;
}

export function TopNav({ onReset }: TopNavProps) {
  const pathname = usePathname();
  const [hasData, setHasData] = useState(true);

  useEffect(() => {
    setHasData(hasAnyObservations(loadStudents()));
  }, [pathname]);

  const links = [
    { href: "/", label: "Ana Sayfa", icon: Home },
    { href: "/play", label: "Sınıf Tahtası", icon: LayoutGrid },
    { href: "/teacher", label: "Öğretmen Paneli", icon: GraduationCap },
    { href: "/parent/ali", label: "Veli Görünümü", icon: HeartHandshake },
  ];

  const handleToggleData = () => {
    if (hasData) {
      clearAllObservations();
      setHasData(false);
    } else {
      resetClassroomData();
      setHasData(true);
    }
    if (onReset) {
      onReset();
    } else {
      window.location.reload();
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-[#faf6ee]/90 backdrop-blur-md print:hidden">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="group flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#261b16] text-[#f2db8f] shadow-xs transition-transform group-hover:scale-105">
            <Compass className="h-5 w-5" />
          </span>
          <div>
            <span className="block text-base font-extrabold tracking-tight text-[#261b16]">
              Rota Eğitim
            </span>
            <span className="block text-[11px] font-medium text-stone-500">
              Öğrenme Gözlemi & Sokratik Destek
            </span>
          </div>
        </Link>

        <nav className="flex flex-wrap items-center gap-1">
          {links.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href.replace("/ali", ""));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-bold transition ${
                  active
                    ? "bg-[#261b16] text-[#faf6ee]"
                    : "text-stone-600 hover:bg-stone-200/60 hover:text-[#261b16]"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={handleToggleData}
            title={
              hasData
                ? "Tüm gözlem kayıtlarını sıfırla (boş sınıfla baştan başla)"
                : "Örnek 6 öğrencili demo gözlem verilerini geri yükle"
            }
            className={`ml-1.5 flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
              hasData
                ? "border-stone-200 bg-white text-stone-600 hover:border-amber-400 hover:text-[#261b16]"
                : "border-amber-400 bg-amber-50 text-[#261b16] hover:bg-amber-100"
            }`}
          >
            {hasData ? (
              <>
                <Trash2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Gözlemleri Temizle</span>
              </>
            ) : (
              <>
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Demo Verisi Yükle</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => logoutTeacher()}
            title="Öğretmen oturumundan çıkış yap"
            className="flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-bold text-stone-600 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Çıkış</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
