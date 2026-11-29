"use client";

import Link from "next/link";
import {
  ArrowRight,
  GraduationCap,
  HeartHandshake,
  Compass,
  Brain,
  Clock,
  ShieldCheck,
  Users,
  LayoutGrid,
} from "lucide-react";
import { TopNav } from "@/components/TopNav";
import { DOMAIN_ORDER, LEARNING_DOMAINS } from "@/data/intelligences";
import { CLASSROOM_ACTIVITIES } from "@/data/scenarios";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#faf6ee] text-[#261b16]">
      <TopNav />

      <main className="mx-auto max-w-7xl px-4 py-10 sm:py-12">
        {/* Warm Editorial Hero — No Glow Blobs, Clean Typography */}
        <section className="rounded-3xl border border-stone-200/90 bg-white p-8 shadow-xs sm:p-12">
          <div className="grid items-center gap-10 lg:grid-cols-[1.35fr_0.65fr]">
            <div>
              <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[#a97c14]">
                <Compass className="h-4 w-4" />
                Etiketlemeyen Gözlem · Eğitimci Onaylı Sokratik Destek
              </p>
              <h1 className="mt-3 text-3xl font-black leading-[1.15] tracking-tight text-[#261b16] sm:text-5xl">
                Keşfet, gözlemle,{" "}
                <span className="text-[#c9971c]">etiketlemeden</span> destekle.
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-stone-600 sm:text-lg">
                <strong className="text-[#261b16]">Rota Eğitim</strong>, anaokulu
                sınıflarında tüm sınıfın katıldığı 8 öğrenme alanı etkinliğiyle
                öğretmen gözlemlerini kanıta dayalı{" "}
                <strong className="text-[#261b16]">Yaşayan Öğrenme Pasaportuna</strong>{" "}
                dönüştürür; ileriki yaşlarda çocuğun kendi kendine öğrenmesini
                destekleyen Sokratik bir rehbere evrilir.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/play"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#261b16] px-6 py-3.5 text-sm font-extrabold text-[#faf6ee] transition hover:bg-[#45342b]"
                >
                  <Users className="h-4 w-4 text-[#f2db8f]" />
                  <span>Sınıf Tahtasını Başlat</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/teacher"
                  className="inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-[#faf6ee] px-6 py-3.5 text-sm font-bold text-[#261b16] transition hover:border-stone-400 hover:bg-stone-100"
                >
                  <GraduationCap className="h-4 w-4 text-[#a97c14]" />
                  <span>Öğretmen Paneli</span>
                </Link>
              </div>
            </div>

            {/* Clean Warm Summary Card */}
            <div className="rounded-2xl border border-[#f2db8f] bg-[#fdf8e9] p-6">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#261b16] text-[#f2db8f]">
                  <Compass className="h-6 w-6" />
                </span>
                <div>
                  <div className="text-sm font-black text-[#261b16]">
                    8 Alan · 32 Etkileşimli Sahne
                  </div>
                  <div className="text-xs font-medium text-stone-600">
                    2024 MEB Okul Öncesi Programı uyumlu
                  </div>
                </div>
              </div>
              <div className="mt-4 space-y-2.5 border-t border-[#f2db8f]/70 pt-4 text-xs font-semibold text-stone-700">
                <div className="flex items-center justify-between">
                  <span>Zekâ testi / puanlama</span>
                  <span className="font-extrabold text-[#261b16]">Yok (Kanıta dayalı)</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Çocuk tarafı içerik</span>
                  <span className="font-extrabold text-[#261b16]">%100 Eğitimci onaylı</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Yaş uyarlaması</span>
                  <span className="font-extrabold text-[#261b16]">3–4 · 4–5 · 5–6 · 7+</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 8 Smartboard Activities Preview */}
        <section className="mt-10">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#a97c14]">
                Sınıf Tahtası Etkinlikleri
              </p>
              <h2 className="mt-1 text-2xl font-black text-[#261b16]">
                8 Öğrenme Alanında Tam Ekran Maceralar
              </h2>
            </div>
            <Link
              href="/play"
              className="text-sm font-extrabold text-[#a97c14] hover:underline"
            >
              Tümünü Tahtada Aç →
            </Link>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {CLASSROOM_ACTIVITIES.map((act) => {
              const primaryMeta = LEARNING_DOMAINS[act.primaryDomain];
              return (
                <Link
                  key={act.id}
                  href={`/play?activity=${act.id}`}
                  className="group flex flex-col justify-between rounded-2xl border border-stone-200/90 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-[#c9971c]"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span
                        className="rounded-lg px-2.5 py-1 text-[11px] font-extrabold"
                        style={{
                          backgroundColor: primaryMeta.bgSoft,
                          color: primaryMeta.color,
                        }}
                      >
                        {primaryMeta.shortLabel}
                      </span>
                      <span className="text-[11px] font-semibold text-stone-400">
                        4 sahne
                      </span>
                    </div>
                    <h3 className="mt-3 text-base font-black text-[#261b16] group-hover:text-[#a97c14]">
                      {act.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-stone-600">
                      {act.mesePrompt}
                    </p>
                  </div>

                  <div className="mt-4 inline-flex items-center gap-1 text-xs font-extrabold text-stone-500 group-hover:text-[#261b16]">
                    <span>Etkinliği aç</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* 3 Role Views */}
        <section className="mt-10 grid gap-5 md:grid-cols-3">
          <Link
            href="/play"
            className="group flex flex-col justify-between rounded-2xl border border-stone-200/90 bg-white p-6 shadow-xs transition hover:border-[#c9971c]"
          >
            <div>
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-[#fdf8e9] text-[#a97c14]">
                <LayoutGrid className="h-5 w-5" />
              </div>
              <h2 className="text-lg font-black text-[#261b16]">
                Sınıf Tahtası & Gözlem
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">
                Tüm sınıf ortak etkinliklere katılırken öğretmen yalnızca o sahneye özel
                somut davranışları işaretler; gözlenmeyen öğrenci düşük puanlanmaz.
              </p>
            </div>
            <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-extrabold text-[#261b16]">
              <span>Tahtayı Aç</span>
              <ArrowRight className="h-4 w-4" />
            </div>
          </Link>

          <Link
            href="/teacher"
            className="group flex flex-col justify-between rounded-2xl border border-stone-200/90 bg-white p-6 shadow-xs transition hover:border-[#c9971c]"
          >
            <div>
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-[#fef6f0] text-[#d0602a]">
                <GraduationCap className="h-5 w-5" />
              </div>
              <h2 className="text-lg font-black text-[#261b16]">
                Kanıta Dayalı Öğretmen Paneli
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">
                Keyfi zekâ puanı yerine gerçek etkinlik katılım sayıları (ör. 4/4
                etkinlik) ve her çıkarımın bağlı olduğu somut gözlem kaydı.
              </p>
            </div>
            <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-extrabold text-[#261b16]">
              <span>Sınıf Özetini Gör</span>
              <ArrowRight className="h-4 w-4" />
            </div>
          </Link>

          <Link
            href="/parent/ali"
            className="group flex flex-col justify-between rounded-2xl border border-stone-200/90 bg-white p-6 shadow-xs transition hover:border-[#c9971c]"
          >
            <div>
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <HeartHandshake className="h-5 w-5" />
              </div>
              <h2 className="text-lg font-black text-[#261b16]">
                Veli Öğrenme Pasaportu
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">
                Haftalık katılım gözlemleri, yeni keşif fırsatları ve evde 10 dakikada
                uygulanabilir 3 aile oyunu tek ekranda.
              </p>
            </div>
            <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-extrabold text-[#261b16]">
              <span>Veli Görünümünü Aç</span>
              <ArrowRight className="h-4 w-4" />
            </div>
          </Link>
        </section>

        {/* Living Learning Passport Continuum */}
        <section className="mt-10 rounded-2xl border border-stone-200/90 bg-white p-6 shadow-xs sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#a97c14]">
                Etiketlemeyen Bağlamsal Süreklilik
              </p>
              <h2 className="mt-1 text-2xl font-black text-[#261b16]">
                Yaşayan Öğrenme Pasaportu Nasıl İşler?
              </h2>
            </div>
            <Link
              href="/play?tab=socratic"
              className="inline-flex items-center gap-2 rounded-xl bg-[#e8793b] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#d0602a]"
            >
              <Clock className="h-4 w-4" />
              <span>Sokratik Öğrenme Rehberini Dene (7+)</span>
            </Link>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-stone-200/80 bg-[#faf6ee] p-5">
              <div className="flex items-center gap-2 font-black text-[#261b16]">
                <Compass className="h-4 w-4 text-[#a97c14]" />
                <span>3–6 Yaş · Sınıf İçi Gözlem</span>
              </div>
              <p className="mt-2 text-sm text-stone-600">
                Tüm sınıf ortak maceralara katılır; öğretmen yalnızca gözlemlenen somut
                davranışları kaydeder.
              </p>
            </div>

            <div className="rounded-xl border border-stone-200/80 bg-[#faf6ee] p-5">
              <div className="flex items-center gap-2 font-black text-[#261b16]">
                <Brain className="h-4 w-4 text-[#d0602a]" />
                <span>7–10 Yaş · Bağlamsal Sokratik Destek</span>
              </div>
              <p className="mt-2 text-sm text-stone-600">
                Geçmiş gözlemler bağlam olarak kullanılır; bilinen ilgi kapısından girip
                yeni keşif alanlarına köprü kurulur.
              </p>
            </div>

            <div className="rounded-xl border border-stone-200/80 bg-[#faf6ee] p-5">
              <div className="flex items-center gap-2 font-black text-[#261b16]">
                <GraduationCap className="h-4 w-4 text-emerald-700" />
                <span>11+ Yaş · Kendi Kendine Öğrenme</span>
              </div>
              <p className="mt-2 text-sm text-stone-600">
                Hazır cevap vermeden varsayım testi, karşı-örnek ve çoklu bakış açısıyla
                düşünmeyi destekler.
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-1.5 border-t border-stone-100 pt-4">
            {DOMAIN_ORDER.map((id) => {
              const meta = LEARNING_DOMAINS[id];
              return (
                <span
                  key={id}
                  className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1 text-xs font-bold text-stone-600"
                >
                  {meta.label}
                </span>
              );
            })}
          </div>
        </section>

        {/* Subtle Footer Note (instead of noisy navbar pill) */}
        <footer className="mt-10 flex flex-wrap items-center justify-between gap-2 border-t border-stone-200/80 pt-5 text-xs text-stone-500">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <ShieldCheck className="h-4 w-4 text-emerald-700" />
            Rota Eğitim · KVKK uyumlu sentetik demo verisiyle çalışır.
          </span>
          <span>ODTÜ EdTech Hackathon</span>
        </footer>
      </main>
    </div>
  );
}
