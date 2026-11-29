"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Lightbulb,
  Maximize2,
  Minimize2,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { PreschoolAgeBand } from "@/data/pofuduk-adventure";
import { SOCIAL_ADVENTURE_META, SOCIAL_SCENES } from "@/data/social-adventure";
import { ForestBackdrop, PofudukSvg } from "@/components/adventure/ForestSceneArt";
import { SincapSvg } from "@/components/adventure/LogicSceneArt";
import { applySessionObservation } from "@/lib/scoring-engine";
import { saveStudents } from "@/lib/storage";
import { playPositiveChime, speakTurkish, stopSpeaking } from "@/lib/speech";
import { StudentProfile } from "@/types/mese";

interface SocialAdventureProps {
  students: StudentProfile[];
  onStudentsUpdate: (updated: StudentProfile[]) => void;
  onExit: () => void;
}

const TEAM_ROLES = [
  { id: 1, emoji: "🧱", title: "1. Kat · Taşıyıcılar", desc: "Blokları özenle getiren takım!" },
  { id: 2, emoji: "🏗️", title: "2. Kat · Yerleştiriciler", desc: "Parçaları dengeli dizen takım!" },
  { id: 3, emoji: "👏", title: "3. Kat · Destekçiler", desc: "Arkadaşlarına cesaret veren takım!" },
];

export function SocialAdventure({
  students,
  onStudentsUpdate,
  onExit,
}: SocialAdventureProps) {
  const [sceneIdx, setSceneIdx] = useState<number>(0);
  const [ageBand, setAgeBand] = useState<PreschoolAgeBand>("4-5");
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [showObservation, setShowObservation] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);

  // Scene 1: Emotion Recognition
  const [pickedEmotion, setPickedEmotion] = useState<string | null>(null);

  // Scene 2: Open Support Sentence
  const [supportSentence, setSupportSentence] = useState<string>("");
  const [showSupportStarters, setShowSupportStarters] = useState<boolean>(false);

  // Scene 3: Conflict Resolution (One Swing)
  const [pickedSolution, setPickedSolution] = useState<string | null>(null);

  // Scene 4: 3-Layer Friendship Tower
  const [builtLayers, setBuiltLayers] = useState<number[]>([]);

  // Scene-Specific Teacher Observation Sheet
  const [obsStudentIds, setObsStudentIds] = useState<string[]>([
    students[0]?.id || "ali",
  ]);
  const [obsBehaviors, setObsBehaviors] = useState<string[]>([]);

  const scene = SOCIAL_SCENES[sceneIdx];

  useEffect(() => {
    setShowHint(false);
    setObsBehaviors([]);
    if (soundEnabled) {
      speakTurkish(scene.meseNarration);
    }
    return () => {
      stopSpeaking();
    };
  }, [sceneIdx, scene.meseNarration, soundEnabled]);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3800);
  };

  const toggleFullscreen = () => {
    if (typeof document === "undefined") return;
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const handleEmotionPick = (id: string) => {
    setPickedEmotion(id);
    playPositiveChime();
    if (!soundEnabled) return;
    if (id === "sad" || id === "surprised") {
      speakTurkish(
        "Çok güzel fark ettin! Oyuncağı düştüğü için hem üzgün hem biraz şaşkın olabilir. Peki sen olsan ne hissederdin?"
      );
    } else {
      speakTurkish(
        "Güzel bir düşünce! Peki sevdiğin bir oyuncak elinden düşseydi yüzün nasıl olurdu, tekrar bakalım mı?"
      );
    }
  };

  const handleToggleLayer = (layerId: number) => {
    if (builtLayers.includes(layerId)) return;
    const next = [...builtLayers, layerId];
    setBuiltLayers(next);
    playPositiveChime();
    if (next.length === 3 && soundEnabled) {
      speakTurkish(
        "Yaşasın! Herkes kendi görevini yaptı ve 3 katlı Dostluk Kulesi tamamlandı!"
      );
    }
  };

  const toggleObsStudent = (id: string) => {
    setObsStudentIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleObsBehavior = (label: string) => {
    setObsBehaviors((prev) =>
      prev.includes(label) ? prev.filter((x) => x !== label) : [...prev, label]
    );
  };

  const selectedNames = students
    .filter((s) => obsStudentIds.includes(s.id))
    .map((s) => s.name);

  const generatedPreview =
    selectedNames.length === 0
      ? "Gözlem kaydı için yukarıdan en az bir öğrenci seçin."
      : obsBehaviors.length === 0
      ? `${selectedNames.join(", ")} için henüz gözlem işaretlenmedi.`
      : `${selectedNames.join(", ")}, Sahne ${scene.id} (${scene.title}) sırasında şu davranışları gösterdi: ${obsBehaviors.join(" ")}`;

  const handleSaveSceneObservation = () => {
    if (obsStudentIds.length === 0 || obsBehaviors.length === 0) {
      notify("Lütfen en az bir öğrenci ve gözlemlenen bir davranış seçin.");
      return;
    }

    const { updatedStudents } = applySessionObservation(students, {
      selectedStudentIds: obsStudentIds,
      isWholeClass: obsStudentIds.length === students.length,
      activityId: SOCIAL_ADVENTURE_META.id,
      activityTitle: `${SOCIAL_ADVENTURE_META.title} · Sahne ${scene.id}`,
      domain: "interpersonal",
      engagementLevel: obsBehaviors.some((b) => b.includes("rehberliğiyle"))
        ? "participated"
        : "high_engagement",
      tags: [scene.skillFocus, `${ageBand} yaş`],
      note: generatedPreview,
    });

    onStudentsUpdate(updatedStudents);
    saveStudents(updatedStudents);
    playPositiveChime();
    notify(`${selectedNames.join(", ")} için Sahne ${scene.id} gözlemi kaydedildi!`);
    setObsBehaviors([]);
    setShowObservation(false);
  };

  const goNextScene = () => {
    stopSpeaking();
    if (sceneIdx < SOCIAL_SCENES.length - 1) {
      setSceneIdx((prev) => prev + 1);
    } else {
      onExit();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#f5f3ec]">
      {toast && (
        <div className="fixed right-6 top-16 z-60 flex max-w-md items-center gap-2.5 rounded-2xl bg-emerald-900 px-4 py-3 text-xs font-extrabold text-white shadow-2xl">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
          <span>{toast}</span>
        </div>
      )}

      {/* MINIMAL STORY WORLD TOP BAR */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200/80 bg-white/90 px-4 py-2.5 backdrop-blur sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              onExit();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-black text-emerald-950 transition hover:bg-emerald-50"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Meşe Ormanı</span>
          </button>
          <span className="hidden text-xs font-bold text-slate-400 md:inline">
            {SOCIAL_ADVENTURE_META.title} · {scene.chapterLabel}
          </span>
        </div>

        {/* 4-Dot Progress Indicator */}
        <div className="flex items-center gap-2">
          {SOCIAL_SCENES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSceneIdx(idx)}
              title={`${s.chapterLabel}: ${s.title}`}
              className={`h-3 rounded-full transition-all ${
                idx === sceneIdx
                  ? "w-8 bg-orange-600"
                  : idx < sceneIdx
                  ? "w-3 bg-orange-400"
                  : "w-3 bg-stone-300 hover:bg-stone-400"
              }`}
            />
          ))}
        </div>

        {/* Age Band Pill + Sound & Fullscreen */}
        <div className="flex items-center gap-2">
          <div className="hidden items-center rounded-xl bg-stone-100 p-0.5 text-[11px] font-extrabold sm:flex">
            {(["3-4", "4-5", "5-6"] as PreschoolAgeBand[]).map((band) => (
              <button
                key={band}
                type="button"
                onClick={() => setAgeBand(band)}
                className={`rounded-lg px-2.5 py-1 transition ${
                  ageBand === band
                    ? "bg-white text-orange-900 shadow-xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {band} yaş
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              if (soundEnabled) stopSpeaking();
              setSoundEnabled((v) => !v);
            }}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-stone-200 bg-white text-slate-700 hover:bg-stone-50"
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4 text-orange-600" />
            ) : (
              <VolumeX className="h-4 w-4 text-slate-400" />
            )}
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-stone-200 bg-white text-slate-700 hover:bg-stone-50"
          >
            {isFullscreen ? (
              <Minimize2 className="h-4 w-4" />
            ) : (
              <Maximize2 className="h-4 w-4" />
            )}
          </button>
        </div>
      </header>

      {/* ~80% INTERACTIVE STORY WORLD CANVAS */}
      <main className="flex flex-1 flex-col overflow-y-auto p-3 sm:p-5">
        <ForestBackdrop>
          {/* SCENE 1: ARKADAŞIM NE HİSSEDİYOR? */}
          {scene.slug === "duygu-tanima" && (
            <div className="flex w-full max-w-4xl flex-col items-center gap-5">
              <div className="flex flex-wrap items-center justify-center gap-6 rounded-[2rem] bg-white/95 px-8 py-6 shadow-lg">
                <PofudukSvg mood="sad" className="h-36 w-32" />
                <div className="max-w-sm text-center sm:text-left">
                  <div className="text-4xl">🚗 💨</div>
                  <p className="mt-2 text-lg font-black text-slate-900">
                    Arkadaşımızın oyuncak arabası elinden düştü!
                  </p>
                  <p className="mt-1 text-xs font-bold text-slate-500">
                    Sence şu an ne hissediyor olabilir?
                  </p>
                </div>
              </div>

              <div className="grid w-full max-w-2xl grid-cols-3 gap-3">
                {[
                  { id: "sad", emoji: "😢", label: "Üzgün" },
                  { id: "surprised", emoji: "😮", label: "Şaşkın" },
                  { id: "happy", emoji: "😊", label: "Mutlu" },
                ].map((em) => (
                  <button
                    key={em.id}
                    type="button"
                    onClick={() => handleEmotionPick(em.id)}
                    className={`flex flex-col items-center rounded-3xl border-3 bg-white/95 p-5 shadow-md transition hover:-translate-y-1 ${
                      pickedEmotion === em.id
                        ? em.id === "sad" || em.id === "surprised"
                          ? "border-emerald-500 ring-4 ring-emerald-200"
                          : "border-amber-400 ring-4 ring-amber-100"
                        : "border-white"
                    }`}
                  >
                    <span className="text-5xl">{em.emoji}</span>
                    <span className="mt-2 text-base font-black text-slate-800">
                      {em.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* SCENE 2: ONA NE SÖYLEYELİM? (OPEN EMPATHY DIALOGUE) */}
          {scene.slug === "destek-cumlesi" && (
            <div className="flex w-full max-w-4xl flex-col items-center gap-5">
              <div className="flex w-full flex-wrap items-center justify-around gap-4">
                <PofudukSvg mood={supportSentence.trim() ? "happy" : "sad"} />

                <div className="max-w-md flex-1 rounded-[2rem] border-2 border-orange-200 bg-white px-7 py-6 text-center shadow-xl">
                  <div className="text-2xl font-black text-orange-800 sm:text-3xl">
                    {supportSentence.trim() ? `"${supportSentence.trim()}"` : "💬 ...?"}
                  </div>
                  <p className="mt-1.5 text-xs font-bold text-slate-500">
                    {supportSentence.trim()
                      ? "Ne kadar sıcacık bir destek sözü!"
                      : "Arkadaşımıza kendini iyi hissettirecek ne söyleyelim?"}
                  </p>
                </div>

                <SincapSvg mood="happy" />
              </div>

              <div className="w-full max-w-2xl space-y-2.5 rounded-3xl bg-white/90 p-4 shadow-md backdrop-blur">
                <input
                  type="text"
                  value={supportSentence}
                  onChange={(e) => setSupportSentence(e.target.value)}
                  placeholder="İsteğe bağlı: Çocukların arkadaşları için kurduğu destek cümlesi..."
                  className="h-11 w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 text-sm font-semibold text-slate-800 outline-none focus:border-orange-500 focus:bg-white"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setShowSupportStarters((v) => !v)}
                    className="text-xs font-extrabold text-orange-700 hover:underline"
                  >
                    {showSupportStarters
                      ? "Örnek sözleri gizle"
                      : "💡 İsteğe bağlı örnek destek sözlerini göster"}
                  </button>
                  <button
                    type="button"
                    onClick={goNextScene}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-5 py-2 text-xs font-black text-white hover:bg-emerald-900"
                  >
                    <span>Arkadaşımıza Söyledik · Devam</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                {showSupportStarters && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {[
                      "Üzülme, gel birlikte toplayalım!",
                      "Benim oyuncağımla sırayla oynayabiliriz!",
                      "İstersen sana sarılabilirim!",
                    ].map((starter) => (
                      <button
                        key={starter}
                        type="button"
                        onClick={() => {
                          setSupportSentence(starter);
                          playPositiveChime();
                          if (soundEnabled) speakTurkish(starter);
                        }}
                        className="rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-orange-900 hover:bg-orange-100"
                      >
                        {starter}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SCENE 3: İKİ ARKADAŞ, TEK SALINCAK! */}
          {scene.slug === "tek-salincak" && (
            <div className="flex w-full max-w-4xl flex-col items-center gap-5">
              <div className="flex items-center gap-5 rounded-[2rem] bg-white/95 px-8 py-5 shadow-lg">
                <SincapSvg className="h-28 w-28" />
                <div className="text-center">
                  <span className="text-5xl">🛝</span>
                  <p className="mt-1 text-base font-black text-slate-900">
                    İkisi de aynı anda binmek istiyor!
                  </p>
                </div>
                <PofudukSvg className="h-28 w-24" />
              </div>

              <div className="grid w-full max-w-3xl gap-3 sm:grid-cols-3">
                {[
                  {
                    id: "turns",
                    emoji: "⏳",
                    title: "Sırayla Binelim",
                    desc: "Önce biri 5'e kadar, sonra diğeri!",
                    msg: "Harika bir adil çözüm! Sırayla binince ikisi de mutlu olur!",
                  },
                  {
                    id: "together",
                    emoji: "🤝",
                    title: "Ortak Oyun Kuralım",
                    desc: "Önce birlikte başka oyun, sonra salıncak!",
                    msg: "Çok yaratıcı bir uzlaşma! Birlikte oynamak eğlenceyi büyütür!",
                  },
                  {
                    id: "talk",
                    emoji: "🗣️",
                    title: "Konuşup Anlaşalım",
                    desc: "Kimin önce bineceğine birlikte karar verelim!",
                    msg: "Süper iletişim! Birbirini dinlemek her sorunu kolayca çözer!",
                  },
                ].map((sol) => (
                  <button
                    key={sol.id}
                    type="button"
                    onClick={() => {
                      setPickedSolution(sol.id);
                      playPositiveChime();
                      if (soundEnabled) speakTurkish(sol.msg);
                    }}
                    className={`flex flex-col items-center rounded-3xl border-3 bg-white/95 p-5 text-center shadow-md transition hover:-translate-y-1 ${
                      pickedSolution === sol.id
                        ? "border-emerald-500 ring-4 ring-emerald-200"
                        : "border-white"
                    }`}
                  >
                    <span className="text-4xl">{sol.emoji}</span>
                    <span className="mt-2 text-sm font-black text-slate-900">
                      {sol.title}
                    </span>
                    <span className="mt-1 text-xs font-semibold text-slate-500">
                      {sol.desc}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* SCENE 4: 3 KATLI DOSTLUK KULESİ */}
          {scene.slug === "takim-kulesi" && (
            <div className="flex w-full max-w-4xl flex-col items-center gap-4">
              {/* Visual Growing Tower */}
              <div className="flex flex-col items-center justify-end rounded-[2rem] bg-white/90 px-10 py-5 shadow-lg">
                <div className="mb-1 text-2xl">
                  {builtLayers.length === 3 ? "🚩 ✨" : "☁️"}
                </div>
                <div className="flex flex-col-reverse gap-1.5">
                  {[1, 2, 3].map((lvl) => {
                    const built = builtLayers.includes(lvl);
                    return (
                      <div
                        key={lvl}
                        className={`flex h-10 w-52 items-center justify-center rounded-xl text-xs font-black transition-all ${
                          built
                            ? lvl === 1
                              ? "bg-amber-400 text-amber-950 shadow-sm"
                              : lvl === 2
                              ? "bg-emerald-500 text-white shadow-sm"
                              : "bg-sky-500 text-white shadow-sm"
                            : "border-2 border-dashed border-slate-300 bg-slate-50 text-slate-400"
                        }`}
                      >
                        {built ? `${lvl}. Kat Tamamlandı ✓` : `${lvl}. Kat Görev Bekliyor`}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 3 Team Role Cards */}
              <div className="grid w-full max-w-3xl gap-3 sm:grid-cols-3">
                {TEAM_ROLES.map((role) => {
                  const done = builtLayers.includes(role.id);
                  return (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => handleToggleLayer(role.id)}
                      className={`flex flex-col items-center rounded-3xl border-3 p-4 text-center shadow-md transition ${
                        done
                          ? "border-emerald-500 bg-emerald-50"
                          : "border-white bg-white/95 hover:-translate-y-1 hover:border-orange-300"
                      }`}
                    >
                      <span className="text-4xl">{role.emoji}</span>
                      <span className="mt-1.5 text-sm font-black text-slate-900">
                        {role.title}
                      </span>
                      <span className="mt-0.5 text-xs font-semibold text-slate-500">
                        {role.desc}
                      </span>
                      <span className="mt-2 text-[11px] font-black text-emerald-700">
                        {done ? "Görev Yapıldı ✓" : "+ Takımla Tamamla"}
                      </span>
                    </button>
                  );
                })}
              </div>

              {builtLayers.length === 3 && (
                <div className="w-full rounded-3xl border-2 border-amber-300 bg-amber-50 p-3.5 text-center shadow-md">
                  <p className="text-xs font-black uppercase tracking-wider text-amber-700">
                    ✨ Dostluk & Dahil Etme Sorusu
                  </p>
                  <p className="mt-0.5 text-sm font-black text-slate-900">
                    &ldquo;Bir arkadaşınız oyuna katılmak isteyip çekinirse onu takımınıza
                    nasıl davet edersiniz?&rdquo;
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={() => setBuiltLayers([])}
                className="inline-flex items-center gap-1 rounded-xl bg-white/90 px-4 py-1.5 text-xs font-extrabold text-slate-600 shadow-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Kuleyi Sıfırla</span>
              </button>
            </div>
          )}
        </ForestBackdrop>

        {/* Expandable Hint Strip */}
        {showHint && (
          <div className="mt-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-3.5 text-xs shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="max-w-3xl space-y-1">
                <p className="font-black text-amber-900">
                  💡 İpucu & Öğretmen Rehberi ({scene.ageGuides[ageBand].promptLabel}):
                </p>
                <p className="font-semibold text-slate-700">{scene.hintText}</p>
                <p className="text-slate-600">
                  <strong>Öğretmen Notu:</strong> {scene.teacherPromptHint}
                </p>
                <p className="text-emerald-800">
                  <strong>Yaş Uyarlaması ({ageBand} yaş):</strong>{" "}
                  {scene.ageGuides[ageBand].expectation}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowHint(false)}
                className="rounded-lg p-1 text-amber-700 hover:bg-amber-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </main>

      {/* MINIMAL BOTTOM TEACHER BAR */}
      <footer className="border-t border-stone-200 bg-[#fbfaf6] px-4 py-3 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <div className="mb-2.5 text-center">
            <h3 className="text-base font-black text-slate-900 sm:text-lg">
              {scene.title}
            </h3>
            <p className="text-xs font-semibold text-slate-500">
              {scene.skillFocus} · {scene.ageGuides[ageBand].expectation}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <button
              type="button"
              onClick={() => speakTurkish(scene.meseNarration)}
              className="flex items-center justify-center gap-2 rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm font-extrabold text-slate-700 shadow-xs transition hover:bg-stone-50"
            >
              <Volume2 className="h-4 w-4 text-orange-600" />
              <span>Tekrar dinle</span>
            </button>

            <button
              type="button"
              onClick={() => setShowHint((v) => !v)}
              className={`flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-sm font-extrabold shadow-xs transition ${
                showHint
                  ? "border-amber-400 bg-amber-50 text-amber-900"
                  : "border-stone-200 bg-white text-slate-700 hover:bg-stone-50"
              }`}
            >
              <Lightbulb className="h-4 w-4 text-amber-500" />
              <span>İpucu</span>
            </button>

            <button
              type="button"
              onClick={() => setShowObservation(true)}
              className="flex items-center justify-center gap-2 rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm font-extrabold text-slate-700 shadow-xs transition hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-900"
            >
              <ClipboardCheck className="h-4 w-4 text-emerald-700" />
              <span>Gözlem</span>
            </button>

            <button
              type="button"
              onClick={goNextScene}
              className="flex items-center justify-center gap-2 rounded-2xl bg-[#166549] px-4 py-3 text-sm font-black text-white shadow-md transition hover:bg-[#11503a]"
            >
              <span>
                {sceneIdx < SOCIAL_SCENES.length - 1 ? "Devam et" : "Macerayı Bitir"}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </footer>

      {/* SCENE-SPECIFIC TEACHER OBSERVATION SHEET */}
      {showObservation && (
        <div className="fixed inset-0 z-60 flex justify-end bg-black/45 backdrop-blur-xs">
          <div className="flex h-full w-full max-w-md flex-col justify-between overflow-y-auto bg-white p-6 shadow-2xl">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h2 className="flex items-center gap-2 text-base font-black text-slate-900">
                    <ClipboardCheck className="h-5 w-5 text-emerald-700" />
                    <span>Öğretmen Hızlı Gözlem Ekranı</span>
                  </h2>
                  <p className="mt-0.5 text-xs font-bold text-orange-700">
                    Sahne {scene.id} — {scene.skillFocus}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowObservation(false)}
                  className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex items-start gap-2 rounded-2xl bg-emerald-50 p-3 text-[11px] font-bold text-emerald-900">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                <span>
                  Öğretmen Cihazı Görünümü: Yalnızca gözlemlenen sosyal etkileşim
                  davranışları kaydedilir; çekingen çocuklar olumsuz etiketlenmez.
                </span>
              </div>

              <div>
                <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  Gözlemlenen Öğrenci (Çoklu Seçilebilir)
                </label>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {students.map((st) => {
                    const active = obsStudentIds.includes(st.id);
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => toggleObsStudent(st.id)}
                        className={`flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-extrabold transition ${
                          active
                            ? "border-emerald-700 bg-emerald-700 text-white"
                            : "border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-300"
                        }`}
                      >
                        <span>{st.avatarEmoji}</span>
                        <span>{st.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  Gözlemlenen Somut Davranışlar
                </label>
                <div className="mt-2 space-y-2">
                  {scene.behaviors.map((beh) => {
                    const checked = obsBehaviors.includes(beh.label);
                    return (
                      <button
                        key={beh.id}
                        type="button"
                        onClick={() => toggleObsBehavior(beh.label)}
                        className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-left text-xs font-bold transition ${
                          checked
                            ? "border-emerald-600 bg-emerald-50 text-emerald-950"
                            : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 text-[11px] font-black ${
                            checked
                              ? "border-emerald-600 bg-emerald-600 text-white"
                              : "border-slate-300 bg-white"
                          }`}
                        >
                          {checked ? "✓" : ""}
                        </span>
                        <span>{beh.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl border border-stone-200 bg-stone-50 p-3.5 text-xs">
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  Oluşturulan Gözlem Kaydı
                </div>
                <p className="mt-1 font-semibold leading-relaxed text-slate-700">
                  {generatedPreview}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSaveSceneObservation}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-700 py-3.5 text-sm font-black text-white shadow-md hover:bg-emerald-800"
            >
              <CheckCircle2 className="h-5 w-5" />
              <span>Sahne {scene.id} Gözlemini Kaydet</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
