"use client";

import React, { useEffect, useState } from "react";
import { Compass, Lock, Mail, ShieldCheck, ArrowRight } from "lucide-react";

const AUTH_STORAGE_KEY = "rota_teacher_session_v1";

export const DEMO_TEACHER = {
  name: "Zeynep Öğretmen",
  school: "Rota Eğitim · Papatyalar Sınıfı",
  email: "zeynep@rotaegitim.edu.tr",
  passcode: "rota2026",
};

export function logoutTeacher(): void {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
    window.dispatchEvent(new Event("rota-auth-change"));
  }
}

export function getLoggedInTeacher(): { name: string; email: string } | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as { name: string; email: string }) : null;
  } catch {
    return null;
  }
}

export function TeacherAuthGate({ children }: { children: React.ReactNode }) {
  const [checked, setChecked] = useState<boolean>(false);
  const [isAuthed, setIsAuthed] = useState<boolean>(false);
  const [email, setEmail] = useState<string>(DEMO_TEACHER.email);
  const [password, setPassword] = useState<string>(DEMO_TEACHER.passcode);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => {
      setIsAuthed(Boolean(getLoggedInTeacher()));
      setChecked(true);
    };
    sync();
    window.addEventListener("rota-auth-change", sync);
    return () => window.removeEventListener("rota-auth-change", sync);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPass = password.trim();

    if (
      cleanEmail === DEMO_TEACHER.email &&
      cleanPass === DEMO_TEACHER.passcode
    ) {
      window.localStorage.setItem(
        AUTH_STORAGE_KEY,
        JSON.stringify({ name: DEMO_TEACHER.name, email: DEMO_TEACHER.email })
      );
      setError(null);
      setIsAuthed(true);
      window.dispatchEvent(new Event("rota-auth-change"));
    } else {
      setError("E-posta veya öğretmen şifresi hatalı. Aşağıdaki demo bilgileriyle giriş yapabilirsiniz.");
    }
  };

  if (!checked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#faf6ee] text-sm font-bold text-stone-500">
        Rota Eğitim yükleniyor...
      </div>
    );
  }

  if (isAuthed) {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#faf6ee] px-4 py-10 text-[#261b16]">
      <div className="w-full max-w-md rounded-3xl border border-stone-200/90 bg-white p-8 shadow-sm">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#261b16] text-[#f2db8f] shadow-xs">
            <Compass className="h-6 w-6" />
          </span>
          <h1 className="mt-4 text-2xl font-black tracking-tight text-[#261b16]">
            Rota Eğitim · Öğretmen Girişi
          </h1>
          <p className="mt-1.5 text-xs font-medium leading-relaxed text-stone-500">
            Sınıf tahtası, öğrenci gözlem kayıtları ve veli raporlarına yalnızca
            yetkili öğretmen hesabı ile erişilebilir.
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="text-xs font-extrabold uppercase tracking-wider text-stone-500">
              Öğretmen E-posta
            </label>
            <div className="relative mt-1.5">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-11 w-full rounded-xl border border-stone-200 bg-[#faf6ee]/60 pl-10 pr-3.5 text-sm font-semibold text-[#261b16] outline-none focus:border-[#c9971c] focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-extrabold uppercase tracking-wider text-stone-500">
              Öğretmen Şifresi
            </label>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11 w-full rounded-xl border border-stone-200 bg-[#faf6ee]/60 pl-10 pr-3.5 text-sm font-semibold text-[#261b16] outline-none focus:border-[#c9971c] focus:bg-white"
              />
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-bold text-rose-800">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#261b16] text-sm font-extrabold text-[#faf6ee] transition hover:bg-[#45342b]"
          >
            <span>Öğretmen Olarak Giriş Yap</span>
            <ArrowRight className="h-4 w-4 text-[#f2db8f]" />
          </button>
        </form>

        {/* Demo Credentials Helper */}
        <div className="mt-6 rounded-2xl border border-[#f2db8f] bg-[#fdf8e9] p-4 text-xs">
          <div className="font-black text-[#866113]">Demo Öğretmen Hesabı</div>
          <div className="mt-1 space-y-0.5 font-semibold text-stone-700">
            <div>
              E-posta: <code className="font-bold text-[#261b16]">{DEMO_TEACHER.email}</code>
            </div>
            <div>
              Şifre: <code className="font-bold text-[#261b16]">{DEMO_TEACHER.passcode}</code>
            </div>
          </div>
        </div>

        <p className="mt-5 flex items-center justify-center gap-1.5 text-[11px] font-medium text-stone-400">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
          <span>KVKK uyumlu · Veriler yalnızca bu cihazda sentetik demo olarak tutulur</span>
        </p>
      </div>
    </div>
  );
}
