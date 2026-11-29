"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  Tooltip,
} from "recharts";
import {
  Search,
  Bell,
  FileText,
  Users,
  Sparkles,
  ArrowUpRight,
  ShieldCheck,
} from "lucide-react";
import { TopNav } from "@/components/TopNav";
import { CLASSROOM_INFO } from "@/data/seed-classroom";
import { LEARNING_DOMAINS } from "@/data/intelligences";
import {
  computeClassroomAggregates,
  formatObservationRatio,
  getExplorationOpportunity,
  getTopObservedDomains,
} from "@/lib/scoring-engine";
import { loadStudents } from "@/lib/storage";
import { LearningDomainId, StudentProfile } from "@/types/mese";

const DOMAIN_ADVENTURE_LINK: Record<
  LearningDomainId,
  { title: string; param: string }
> = {
  verbal: { title: "Macera 01 · Pofuduk'un Kayıp Havucu", param: "sozel-tavsan" },
  logical: { title: "Macera 02 · Sincap Fındık'ın Köprüsü", param: "mantiksal-oruntu" },
  visual: { title: "Macera 03 · Kayıp Hazine Haritası", param: "gorsel-hazine" },
  kinesthetic: { title: "Macera 04 · Rüzgârla Dans Eden Orman", param: "bedensel-ruzgar" },
  musical: { title: "Macera 05 · Yağmur Damlaları Orkestrası", param: "muzikal-yagmur" },
  interpersonal: { title: "Macera 06 · Oyuncak Paylaşım Meydanı", param: "sosyal-oyuncak" },
  intrapersonal: { title: "Macera 07 · İçimdeki Hava Durumu", param: "icsel-kose" },
  naturalistic: { title: "Macera 08 · Yaprak Dedektifi", param: "dogaci-yaprak" },
};

export default function TeacherDashboardPage() {
  const [students, setStudents] = useState<StudentProfile[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>("");

  useEffect(() => {
    setStudents(loadStudents());
  }, []);

  const aggregates = useMemo(
    () => computeClassroomAggregates(students),
    [students]
  );

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return students;
    return students.filter((s) => s.name.toLowerCase().includes(q));
  }, [students, searchQuery]);

  const totalObservedSessions = useMemo(
    () =>
      students.reduce(
        (sum, s) =>
          sum +
          Object.values(s.metrics).reduce(
            (inner, m) => inner + m.observedSessions,
            0
          ),
        0
      ),
    [students]
  );

  return (
    <div className="min-h-screen bg-[#faf6ee] pb-16">
      <TopNav onReset={() => setStudents(loadStudents())} />

      <div className="mx-auto max-w-7xl px-4 pt-6">
        <div className="overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-xs">
          {/* Warm Cocoa Teacher Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 bg-[#261b16] px-6 py-4 text-[#faf6ee]">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#c9971c]/20 text-[#f2db8f]">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-lg font-black tracking-tight sm:text-xl">
                  Öğrenme Gözlemi: Öğretmen Paneli
                </h1>
                <p className="text-xs font-medium text-stone-300">
                  {CLASSROOM_INFO.schoolName} · {CLASSROOM_INFO.className}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Öğrenci ara..."
                  className="h-9 rounded-xl bg-white/10 pl-9 pr-3 text-xs font-bold text-white placeholder:text-stone-300 outline-none focus:bg-white/20"
                />
              </div>

              <div className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-bold">
                <span>{CLASSROOM_INFO.teacherName}</span>
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-[220px_1fr]">
            {/* Left Sidebar */}
            <aside className="hidden flex-col justify-between border-r border-stone-200 bg-[#3a2a22] p-4 text-stone-200 lg:flex">
              <div className="space-y-2">
                <div className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2.5 text-xs font-extrabold text-white">
                  <Users className="h-4 w-4 text-amber-300" />
                  <span>Sınıf Gözlem Özeti</span>
                </div>
                <Link
                  href="/play"
                  className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-300 transition hover:bg-white/10 hover:text-white"
                >
                  <Sparkles className="h-4 w-4 text-emerald-300" />
                  <span>Sınıf Tahtasını Aç</span>
                </Link>
                <div className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-300">
                  <Bell className="h-4 w-4 text-sky-300" />
                  <span>Toplam Gözlem ({totalObservedSessions})</span>
                </div>
                <Link
                  href="/parent/ali"
                  className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-300 transition hover:bg-white/10 hover:text-white"
                >
                  <FileText className="h-4 w-4 text-amber-300" />
                  <span>Veli Raporu Önizleme</span>
                </Link>
              </div>

              <div className="rounded-2xl bg-white/5 p-3 text-[11px] leading-relaxed text-slate-300">
                <strong className="text-emerald-300">Etiketlememe İlkesi:</strong> Bu panel
                kesin zekâ puanı üretmez; yalnızca sınıf oturumlarındaki gözlemlenen
                katılım sayısını raporlar.
              </div>
            </aside>

            {/* Main Content */}
            <div className="p-5 sm:p-6">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-black text-slate-900">
                    8 Öğrenme Alanında Sınıf Katılım Gözlemleri
                  </h2>
                  <p className="text-xs font-medium text-slate-500">
                    {students.length} sentetik demo öğrencisi · Toplam{" "}
                    {totalObservedSessions} etkinlik gözlemi · Gözlenmeyen alanlar düşük
                    puanlanmaz
                  </p>
                </div>
                <Link
                  href="/play"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-black text-white transition hover:bg-emerald-800"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Yeni Sınıf Oturumu Başlat</span>
                </Link>
              </div>

              {/* 8 Domain Observation Cards */}
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {aggregates.map((agg) => {
                  const meta = LEARNING_DOMAINS[agg.id];
                  return (
                    <div
                      key={agg.id}
                      className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-slate-300 hover:shadow-md"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span
                            className="flex h-9 w-9 items-center justify-center rounded-xl text-lg"
                            style={{ backgroundColor: meta.bgSoft }}
                          >
                            {meta.emoji}
                          </span>
                          <div>
                            <h3 className="text-sm font-black text-slate-900">
                              {meta.label}
                            </h3>
                            <p className="text-[11px] font-semibold text-slate-500">
                              {meta.subtitle}
                            </p>
                          </div>
                        </div>

                        {/* Bar chart of observed voluntary participation counts */}
                        <div className="mt-3 h-24 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={agg.studentDistribution}>
                              <XAxis dataKey="name" hide />
                              <Tooltip
                                formatter={(val, _name, item) => {
                                  const total = item?.payload?.total ?? 0;
                                  return total === 0
                                    ? ["Henüz gözlenmedi", meta.shortLabel]
                                    : [`${val}/${total} etkinlikte katılım`, meta.shortLabel];
                                }}
                                contentStyle={{
                                  borderRadius: "10px",
                                  fontSize: "11px",
                                  border: "none",
                                  boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                                }}
                              />
                              <Bar
                                dataKey="engaged"
                                fill={meta.color}
                                radius={[6, 6, 0, 0]}
                              />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>

                      <div className="mt-3 border-t border-slate-100 pt-2.5 text-xs">
                        <div className="flex items-center justify-between font-bold text-slate-600">
                          <span>Gözlenen Öğrenci:</span>
                          <span className="font-black text-slate-900">
                            {agg.observedStudentsCount}/{students.length}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center justify-between font-bold text-slate-500">
                          <span>Yüksek İlgi Gözlemi:</span>
                          <span style={{ color: meta.color }} className="font-black">
                            {agg.highEngagementStudentsCount} Öğrenci
                          </span>
                        </div>
                        <Link
                          href={`/play?activity=${DOMAIN_ADVENTURE_LINK[agg.id].param}`}
                          className="mt-2.5 flex items-center justify-between rounded-xl bg-slate-50 px-2.5 py-1.5 text-[11px] font-extrabold text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-900"
                        >
                          <span className="truncate">
                            {DOMAIN_ADVENTURE_LINK[agg.id].title}
                          </span>
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Student Learning Passports */}
              <div className="mt-8">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-black text-slate-900">
                    Öğrenci Yaşayan Öğrenme Pasaportları
                  </h2>
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold text-slate-600">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                    Tek Cihaz Demo · Üretimde Yetkilendirilmiş Veli Girişi
                  </span>
                </div>

                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                  {filteredStudents.map((st) => {
                    const top2 = getTopObservedDomains(st.metrics, 2);
                    const explore = getExplorationOpportunity(st.metrics);
                    return (
                      <div
                        key={st.id}
                        className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/60 p-4 transition hover:bg-white hover:shadow-sm"
                      >
                        <div>
                          <div className="flex items-center gap-2.5">
                            <span
                              className="flex h-11 w-11 items-center justify-center rounded-2xl text-2xl"
                              style={{ backgroundColor: st.avatarBg }}
                            >
                              {st.avatarEmoji}
                            </span>
                            <div>
                              <div className="font-black text-slate-900">
                                {st.name} ({st.age} yaş)
                              </div>
                              <div className="text-[11px] font-semibold text-slate-500">
                                Veli: {st.parentName}
                              </div>
                            </div>
                          </div>

                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {top2.map((id) => {
                              const m = LEARNING_DOMAINS[id];
                              return (
                                <span
                                  key={id}
                                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold"
                                  style={{
                                    backgroundColor: m.bgSoft,
                                    color: m.color,
                                  }}
                                >
                                  {m.emoji} {m.shortLabel}:{" "}
                                  {formatObservationRatio(st.metrics[id])}
                                </span>
                              );
                            })}
                          </div>

                          <div className="mt-2 text-[11px] font-bold text-emerald-700">
                            🌱 Keşif Fırsatı: {LEARNING_DOMAINS[explore].label} (
                            {formatObservationRatio(st.metrics[explore])})
                          </div>

                          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600">
                            {st.latestSummary}
                          </p>
                        </div>

                        <div className="mt-3 flex items-center justify-between border-t border-slate-200/70 pt-3">
                          <Link
                            href={`/parent/${st.id}`}
                            className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-700 hover:underline"
                          >
                            <span>Veli Görünümünü Önizle</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </Link>
                          <Link
                            href="/play?tab=socratic"
                            className="text-xs font-bold text-violet-700 hover:underline"
                          >
                            Sokratik Rehber →
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
