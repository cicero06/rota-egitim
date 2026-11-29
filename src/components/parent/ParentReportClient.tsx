"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
  Tooltip,
} from "recharts";
import { Printer, Sparkles, Clock, Heart, Calendar, ShieldCheck } from "lucide-react";
import { TopNav } from "@/components/TopNav";
import { DOMAIN_ORDER, LEARNING_DOMAINS } from "@/data/intelligences";
import { getRecommendedHomeGames } from "@/data/home-games";
import {
  formatObservationRatio,
  getExplorationOpportunity,
  getParticipationRate,
  getTopObservedDomains,
} from "@/lib/scoring-engine";
import { loadStudents } from "@/lib/storage";
import { LearningDomainId, StudentProfile } from "@/types/mese";

const ADVENTURE_BY_DOMAIN: Record<LearningDomainId, string> = {
  verbal: "Pofuduk'un Kayıp Havucu",
  logical: "Sincap Fındık'ın Köprü Macerası",
  visual: "Meşe'nin Kayıp Hazine Haritası",
  kinesthetic: "Rüzgârla Dans Eden Orman",
  musical: "Yağmur Damlaları Orkestrası",
  interpersonal: "Oyuncak Paylaşım Meydanı",
  intrapersonal: "İçimdeki Hava Durumu",
  naturalistic: "Yaprak Dedektifi & Dört Mevsim",
};

export function ParentReportClient({ studentId }: { studentId: string }) {
  const [students, setStudents] = useState<StudentProfile[]>([]);

  useEffect(() => {
    setStudents(loadStudents());
  }, []);

  const student = useMemo(() => {
    return students.find((s) => s.id === studentId) || students[0];
  }, [students, studentId]);

  if (!student) {
    return (
      <div className="min-h-screen bg-[#faf6ee]">
        <TopNav />
        <div className="p-12 text-center font-bold text-stone-500">
          Rapor yükleniyor...
        </div>
      </div>
    );
  }

  const topObserved = getTopObservedDomains(student.metrics, 2);
  const exploreDomain = getExplorationOpportunity(student.metrics);
  const recommendedGames = getRecommendedHomeGames([...topObserved, exploreDomain], 3);

  const radarData = DOMAIN_ORDER.map((id) => ({
    subject: LEARNING_DOMAINS[id].shortLabel,
    gecenHafta: getParticipationRate(student.previousWeekMetrics[id]) ?? 0,
    buHafta: getParticipationRate(student.metrics[id]) ?? 0,
  }));

  return (
    <div className="min-h-screen bg-[#faf6ee] pb-16">
      <TopNav onReset={() => setStudents(loadStudents())} />

      <main className="mx-auto max-w-6xl px-4 pt-6">
        {/* Student Quick Switcher */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-stone-500">
              Veli Görünümü:
            </span>
            {students.map((st) => (
              <Link
                key={st.id}
                href={`/parent/${st.id}`}
                className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-extrabold transition ${
                  st.id === student.id
                    ? "border-[#261b16] bg-[#261b16] text-[#faf6ee]"
                    : "border-stone-200 bg-white text-stone-600 hover:border-stone-400"
                }`}
              >
                <span>{st.name}</span>
              </Link>
            ))}
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-4 py-2 text-xs font-extrabold text-stone-700 shadow-xs hover:bg-stone-50"
          >
            <Printer className="h-4 w-4" />
            <span>Raporu Yazdır / PDF</span>
          </button>
        </div>

        {/* Main Learning Passport Card */}
        <div className="overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-xs">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200/80 bg-[#fdf8e9] px-6 py-5 sm:px-8">
            <div className="flex items-center gap-4">
              <span
                className="flex h-16 w-16 items-center justify-center rounded-3xl text-4xl shadow-sm"
                style={{ backgroundColor: student.avatarBg }}
              >
                {student.avatarEmoji}
              </span>
              <div>
                <span className="rounded-full bg-[#261b16] px-3 py-0.5 text-[11px] font-black text-[#f2db8f]">
                  YAŞAYAN ÖĞRENME PASAPORTU · VELİ RAPORU
                </span>
                <h1 className="mt-1 text-2xl font-black text-[#261b16]">
                  Haftalık Etkinlik Gözlem Özeti: {student.name}
                </h1>
                <p className="text-xs font-bold text-stone-600">
                  {student.age} Yaş · Veli: {student.parentName} · Papatyalar Sınıfı
                </p>
              </div>
            </div>

            <Link
              href="/play?tab=socratic"
              className="inline-flex items-center gap-2 rounded-xl bg-[#e8793b] px-4 py-2.5 text-xs font-black text-white shadow-xs transition hover:bg-[#d0602a]"
            >
              <Clock className="h-4 w-4" />
              <span>{student.name} · Sokratik Öğrenme Rehberi (7+)</span>
            </Link>
          </div>

          {/* Transparent Notice */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-100 bg-amber-50/70 px-6 py-2.5 text-xs font-bold text-amber-950 sm:px-8">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-700" />
              Bu rapor kesin bir zekâ testi değildir; yalnızca sınıf içi etkinliklerde
              öğretmen tarafından gözlemlenen gönüllü katılımı yansıtır.
            </span>
            <span className="text-[11px] text-amber-800">
              KVKK Uyumlu Sentetik Demo
            </span>
          </div>

          {/* Evidence Table + Visual Radar */}
          <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-[1.1fr_0.9fr]">
            {/* Left: Transparent Observation Counts */}
            <div className="rounded-2xl border border-stone-200/70 bg-[#faf6ee] p-5">
              <h2 className="text-sm font-black text-[#261b16]">
                Kanıta Dayalı Etkinlik Katılım Göstergeleri
              </h2>
              <p className="mt-0.5 text-xs text-stone-500">
                Her satır, o alanda gözlemlenen etkinliklerdeki gönüllü katılım sayısını
                gösterir.
              </p>

              <div className="mt-4 space-y-2.5">
                {DOMAIN_ORDER.map((id) => {
                  const meta = LEARNING_DOMAINS[id];
                  const metric = student.metrics[id];
                  const rate = getParticipationRate(metric);
                  return (
                    <div
                      key={id}
                      className="rounded-xl border border-stone-200/70 bg-white px-3.5 py-2.5"
                    >
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="flex items-center gap-2 text-stone-800">
                          <span>{meta.emoji}</span>
                          <span>
                            {meta.label}{" "}
                            <span className="font-semibold text-stone-400">
                              · {ADVENTURE_BY_DOMAIN[id]}
                            </span>
                          </span>
                        </span>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                            rate === null
                              ? "bg-stone-100 text-stone-500"
                              : "bg-emerald-50 text-emerald-800"
                          }`}
                        >
                          {formatObservationRatio(metric)}
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-stone-100">
                        {rate !== null && (
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${rate}%`,
                              backgroundColor: meta.color,
                            }}
                          />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right: Visual Overview + Top Observed & Exploration */}
            <div className="flex flex-col justify-between gap-4">
              <div className="rounded-2xl border border-stone-200/70 bg-[#faf6ee] p-4">
                <div className="mb-1 flex items-center justify-between px-2">
                  <h3 className="text-xs font-black text-stone-700">
                    Haftalık Katılım Eğilimi Görünümü
                  </h3>
                  <span className="text-[11px] font-bold text-emerald-700">
                    Canlı Güncellenir
                  </span>
                </div>
                <div className="h-[260px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="72%" data={radarData}>
                      <PolarGrid stroke="#d6d3d1" />
                      <PolarAngleAxis
                        dataKey="subject"
                        tick={{ fill: "#44403c", fontSize: 11, fontWeight: 700 }}
                      />
                      <PolarRadiusAxis
                        angle={30}
                        domain={[0, 100]}
                        tick={false}
                        axisLine={false}
                      />
                      <Radar
                        name="Önceki Hafta"
                        dataKey="gecenHafta"
                        stroke="#a8a29e"
                        fill="#a8a29e"
                        fillOpacity={0.2}
                      />
                      <Radar
                        name="Bu Hafta"
                        dataKey="buHafta"
                        stroke="#c9971c"
                        fill="#dfae33"
                        fillOpacity={0.38}
                        strokeWidth={2.5}
                      />
                      <Legend wrapperStyle={{ fontSize: "11px", fontWeight: 700 }} />
                      <Tooltip formatter={(v) => [`%${v} katılım oranı`, "Gözlem"]} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-2xl border border-[#f2db8f] bg-[#fdf8e9] p-4">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#866113]">
                  Öne Çıkan İlgi Alanları & Keşif Fırsatı
                </h3>
                <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                  {topObserved.map((id) => {
                    const m = LEARNING_DOMAINS[id];
                    return (
                      <div
                        key={id}
                        className="flex flex-col items-center rounded-xl bg-white p-3 text-center shadow-xs"
                      >
                        <span className="text-2xl">{m.emoji}</span>
                        <span className="mt-1 text-xs font-black text-[#261b16]">
                          {m.shortLabel}
                        </span>
                        <span
                          className="text-[11px] font-extrabold"
                          style={{ color: m.color }}
                        >
                          {formatObservationRatio(student.metrics[id])}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-3 rounded-xl bg-white/90 px-3 py-2 text-[11px] font-bold text-stone-700">
                  <strong>Yeni Keşif Fırsatı:</strong>{" "}
                  {LEARNING_DOMAINS[exploreDomain].label} (
                  {formatObservationRatio(student.metrics[exploreDomain])})
                </div>
              </div>
            </div>
          </div>

          {/* Evidence Log + 3 Recommended Home Games */}
          <div className="grid gap-6 border-t border-stone-100 bg-[#faf6ee]/60 p-6 sm:p-8 lg:grid-cols-2">
            {/* Traceable Observation Evidence */}
            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
              <div className="flex items-center gap-2 text-sm font-black text-[#261b16]">
                <Sparkles className="h-4 w-4 text-[#c9971c]" />
                <span>Gözlem Özeti & Kanıt İzlenebilirliği</span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-stone-700">
                {student.latestSummary}
              </p>

              {student.recentObservations.length > 0 && (
                <div className="mt-4 space-y-2 border-t border-stone-100 pt-3">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-stone-400">
                    Bağlı Sınıf Oturumu Kayıtları
                  </div>
                  {student.recentObservations.slice(0, 4).map((obs) => {
                    const meta = LEARNING_DOMAINS[obs.domain];
                    return (
                      <div
                        key={obs.id}
                        className="rounded-xl bg-[#faf6ee] p-3 text-xs"
                      >
                        <div className="flex items-center justify-between font-extrabold">
                          <span style={{ color: meta.color }}>
                            {obs.activityTitle} · {meta.shortLabel}
                          </span>
                          <span className="flex items-center gap-1 text-[11px] text-stone-400">
                            <Calendar className="h-3 w-3" />
                            {obs.timestamp}
                          </span>
                        </div>
                        {obs.tags.length > 0 && (
                          <div className="mt-1 flex flex-wrap gap-1">
                            {obs.tags.map((t) => (
                              <span
                                key={t}
                                className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-stone-600"
                              >
                                {t}
                              </span>
                            ))}
                          </div>
                        )}
                        {obs.note && (
                          <p className="mt-1 text-stone-600">{obs.note}</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 3 Recommended Home Games */}
            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
              <div className="flex items-center gap-2 text-sm font-black text-[#261b16]">
                <Heart className="h-4 w-4 text-[#e8793b]" />
                <span>Evde Uygulanabilir 3 Aile Oyunu</span>
              </div>
              <p className="mt-1 text-xs text-stone-500">
                {student.name}&apos;nin gözlemlenen ilgisini ve yeni keşif fırsatlarını
                birlikte destekleyen 10 dakikalık oyunlar:
              </p>

              <div className="mt-4 space-y-3">
                {recommendedGames.map((game) => {
                  const meta = LEARNING_DOMAINS[game.domain];
                  return (
                    <div
                      key={game.id}
                      className="flex items-start gap-3 rounded-xl border p-3.5"
                      style={{
                        backgroundColor: meta.bgSoft,
                        borderColor: meta.borderColor,
                      }}
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-2xl shadow-xs">
                        {game.emoji}
                      </span>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-sm font-black text-[#261b16]">
                            {game.title}
                          </h4>
                          <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-extrabold text-stone-600">
                            {game.duration}
                          </span>
                          <span
                            className="rounded-full bg-white px-2 py-0.5 text-[10px] font-extrabold"
                            style={{ color: meta.color }}
                          >
                            {meta.shortLabel}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-stone-700">
                          {game.description}
                        </p>
                        <p className="mt-1 text-[11px] font-bold text-stone-500">
                          Malzeme: {game.materials}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
