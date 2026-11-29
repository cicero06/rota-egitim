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
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { PreschoolAgeBand } from "@/data/pofuduk-adventure";
import {
  DANCE_MOVES,
  DanceMoveItem,
  KINESTHETIC_ADVENTURE_META,
  KINESTHETIC_SCENES,
} from "@/data/kinesthetic-adventure";
import { ForestBackdrop } from "@/components/adventure/ForestSceneArt";
import { applySessionObservation } from "@/lib/scoring-engine";
import { saveStudents } from "@/lib/storage";
import { playPositiveChime, speakTurkish, stopSpeaking } from "@/lib/speech";
import { StudentProfile } from "@/types/mese";

interface KinestheticAdventureProps {
  students: StudentProfile[];
  onStudentsUpdate: (updated: StudentProfile[]) => void;
  onExit: () => void;
}

const BALANCE_STONES = [
  { id: 1, emoji: "🦩", title: "1. Taş: Tek Ayak", cue: "Kollarını aç ve 3 saniye tek ayakta dur!" },
  { id: 2, emoji: "👣", title: "2. Taş: Dev Adım", cue: "Olduğun yerde 2 kocaman dev adımı at!" },
  { id: 3, emoji: "🐸", title: "3. Taş: 3 Zıplama", cue: "Çift ayakla 3 minik zıplama yap!" },
  { id: 4, emoji: "✋", title: "4. Taş: El – Diz", cue: "Sağ elinle sol dizine, sol elinle sağ dizine dokun!" },
];

const ANIMAL_WALKS = [
  { id: "frog", emoji: "🐸", name: "Kurbağa", cue: "Çömel ve 3 kez kurbağa gibi zıpla!" },
  { id: "bear", emoji: "🐻", name: "Ayı", cue: "Ağır ve kocaman adımlarla ayı gibi yürü!" },
  { id: "butterfly", emoji: "🦋", name: "Kelebek", cue: "Parmak ucunda kollarını kanat yapıp sessizce süzül!" },
  { id: "crab", emoji: "🦀", name: "Yengeç", cue: "Yana doğru minik adımlarla yengeç gibi yürü!" },
];

export function KinestheticAdventure({
  students,
  onStudentsUpdate,
  onExit,
}: KinestheticAdventureProps) {
  const [sceneIdx, setSceneIdx] = useState<number>(0);
  const [ageBand, setAgeBand] = useState<PreschoolAgeBand>("4-5");
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [showObservation, setShowObservation] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);

  // Scene 1: Wind Speed & Freeze Control
  const [windMode, setWindMode] = useState<"breeze" | "storm" | "calm" | null>(null);

  // Scene 2: Balance Stones
  const [completedStones, setCompletedStones] = useState<number[]>([]);
  const [activeStone, setActiveStone] = useState<number>(1);

  // Scene 3: Mystery Animal Walk Box
  const [animalIdx, setAnimalIdx] = useState<number>(-1);

  // Scene 4: 3-Step Class Dance Sequence
  const [danceSlots, setDanceSlots] = useState<(DanceMoveItem | null)[]>([
    null,
    null,
    null,
  ]);
  const [playingStep, setPlayingStep] = useState<number | null>(null);

  // Scene-Specific Teacher Observation Sheet
  const [obsStudentIds, setObsStudentIds] = useState<string[]>([
    students[0]?.id || "ali",
  ]);
  const [obsBehaviors, setObsBehaviors] = useState<string[]>([]);

  const scene = KINESTHETIC_SCENES[sceneIdx];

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

  const triggerWind = (mode: "breeze" | "storm" | "calm") => {
    setWindMode(mode);
    playPositiveChime();
    if (!soundEnabled) return;
    if (mode === "breeze") {
      speakTurkish("Hafif meltem esiyor! Kollarımızı yavaşça sağa sola sallayalım!");
    } else if (mode === "storm") {
      speakTurkish("Güçlü rüzgâr geldi! Yaprak gibi hızla sallanıp dönelim!");
    } else {
      speakTurkish("Durgun hava! Heykel gibi don! 1... 2... 3!");
    }
  };

  const handleSelectStone = (stoneId: number) => {
    setActiveStone(stoneId);
    const st = BALANCE_STONES.find((s) => s.id === stoneId);
    playPositiveChime();
    if (st && soundEnabled) {
      speakTurkish(`${st.title}. ${st.cue}`);
    }
  };

  const handleCompleteActiveStone = () => {
    if (!completedStones.includes(activeStone)) {
      setCompletedStones((prev) => [...prev, activeStone]);
    }
    playPositiveChime();
    if (activeStone < 4) {
      const next = activeStone + 1;
      setActiveStone(next);
      const st = BALANCE_STONES.find((s) => s.id === next);
      if (st && soundEnabled) speakTurkish(`Harika! Şimdi ${st.title}: ${st.cue}`);
    } else if (soundEnabled) {
      speakTurkish("Süper denge! 4 taşı da geçip dereyi aştınız!");
    }
  };

  const openMysteryBox = () => {
    const nextIdx = (animalIdx + 1) % ANIMAL_WALKS.length;
    setAnimalIdx(nextIdx);
    playPositiveChime();
    const animal = ANIMAL_WALKS[nextIdx];
    if (soundEnabled) {
      speakTurkish(`Kutudan ${animal.name} çıktı! ${animal.cue}`);
    }
  };

  const addDanceMove = (move: DanceMoveItem) => {
    const emptyIdx = danceSlots.findIndex((s) => s === null);
    if (emptyIdx === -1) return;
    const next = [...danceSlots];
    next[emptyIdx] = move;
    setDanceSlots(next);
    playPositiveChime();
  };

  const runDanceSequence = () => {
    if (danceSlots.some((s) => s === null)) return;
    setPlayingStep(0);
    if (soundEnabled && danceSlots[0]) {
      speakTurkish(`1: ${danceSlots[0].label}!`);
    }
    setTimeout(() => {
      setPlayingStep(1);
      playPositiveChime();
      if (soundEnabled && danceSlots[1]) {
        speakTurkish(`2: ${danceSlots[1].label}!`);
      }
    }, 2000);
    setTimeout(() => {
      setPlayingStep(2);
      playPositiveChime();
      if (soundEnabled && danceSlots[2]) {
        speakTurkish(`3: ${danceSlots[2].label}! Harika dans ettiniz!`);
      }
    }, 4000);
    setTimeout(() => {
      setPlayingStep(null);
    }, 6200);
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
      activityId: KINESTHETIC_ADVENTURE_META.id,
      activityTitle: `${KINESTHETIC_ADVENTURE_META.title} · Sahne ${scene.id}`,
      domain: "kinesthetic",
      engagementLevel: obsBehaviors.some((b) => b.includes("modellemesiyle"))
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
    if (sceneIdx < KINESTHETIC_SCENES.length - 1) {
      setSceneIdx((prev) => prev + 1);
    } else {
      onExit();
    }
  };

  const danceReady = danceSlots.every((s) => s !== null);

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
            {KINESTHETIC_ADVENTURE_META.title} · {scene.chapterLabel}
          </span>
        </div>

        {/* 4-Dot Progress Indicator */}
        <div className="flex items-center gap-2">
          {KINESTHETIC_SCENES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSceneIdx(idx)}
              title={`${s.chapterLabel}: ${s.title}`}
              className={`h-3 rounded-full transition-all ${
                idx === sceneIdx
                  ? "w-8 bg-violet-600"
                  : idx < sceneIdx
                  ? "w-3 bg-violet-400"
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
                    ? "bg-white text-violet-900 shadow-xs"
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
              <Volume2 className="h-4 w-4 text-violet-600" />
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
          {/* SCENE 1: RÜZGÂR NASIL ESER? */}
          {scene.slug === "ruzgar-kontrol" && (
            <div className="flex w-full max-w-4xl flex-col items-center gap-5">
              {/* Animated Wind Visual Stage */}
              <div className="flex flex-col items-center justify-center rounded-[2rem] bg-white/90 px-8 py-6 text-center shadow-lg backdrop-blur">
                <div
                  className={`flex items-center gap-4 text-6xl transition-transform ${
                    windMode === "storm"
                      ? "animate-bounce"
                      : windMode === "breeze"
                      ? "animate-float-slow"
                      : ""
                  }`}
                >
                  <span>🍃</span>
                  <span>{windMode === "calm" ? "🗿" : windMode === "storm" ? "🌪️" : "🌬️"}</span>
                  <span>🍃</span>
                </div>
                <p className="mt-3 text-xl font-black text-slate-900">
                  {windMode === "breeze"
                    ? "Hafif Meltem: Kollarını yavaşça salla!"
                    : windMode === "storm"
                    ? "Güçlü Rüzgâr: Yaprak gibi hızla sallan!"
                    : windMode === "calm"
                    ? "Durgun Hava: Heykel gibi DON!"
                    : "Aşağıdan bir rüzgâr hızı seç ve tüm sınıfla canlandır!"}
                </p>
              </div>

              {/* 3 Wind Mode Cards */}
              <div className="grid w-full max-w-3xl grid-cols-3 gap-3">
                {[
                  { id: "breeze" as const, emoji: "🍃", title: "Hafif Meltem", desc: "Yavaşça sallan" },
                  { id: "storm" as const, emoji: "🌬️", title: "Güçlü Rüzgâr", desc: "Hızlıca es" },
                  { id: "calm" as const, emoji: "☀️", title: "Durgun Hava", desc: "Heykel gibi don!" },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => triggerWind(m.id)}
                    className={`flex flex-col items-center rounded-3xl border-3 bg-white/95 p-5 shadow-md transition hover:-translate-y-1 ${
                      windMode === m.id
                        ? "border-violet-500 ring-4 ring-violet-200"
                        : "border-white"
                    }`}
                  >
                    <span className="text-5xl">{m.emoji}</span>
                    <span className="mt-2 text-base font-black text-slate-900">
                      {m.title}
                    </span>
                    <span className="text-xs font-bold text-slate-500">{m.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* SCENE 2: DERE TAŞLARINDA DENGE */}
          {scene.slug === "denge-taslari" && (
            <div className="flex w-full max-w-4xl flex-col items-center gap-5">
              {/* 4 Stepping Stones */}
              <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-4">
                {BALANCE_STONES.map((stone) => {
                  const isActive = activeStone === stone.id;
                  const isDone = completedStones.includes(stone.id);
                  return (
                    <button
                      key={stone.id}
                      type="button"
                      onClick={() => handleSelectStone(stone.id)}
                      className={`flex flex-col items-center rounded-3xl border-3 bg-white/95 p-4 text-center shadow-md transition ${
                        isActive
                          ? "scale-[1.03] border-violet-500 ring-4 ring-violet-200"
                          : isDone
                          ? "border-emerald-400 bg-emerald-50/90"
                          : "border-white"
                      }`}
                    >
                      <span className="text-5xl">{stone.emoji}</span>
                      <span className="mt-2 text-sm font-black text-slate-900">
                        {stone.title}
                      </span>
                      <span className="mt-1 text-[11px] font-bold text-slate-500">
                        {isDone ? "Tamamlandı ✓" : "Dokun ve dene"}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Active Stone Instruction Card */}
              <div className="flex w-full max-w-2xl flex-col items-center rounded-3xl bg-white/95 p-5 text-center shadow-lg">
                <p className="text-xs font-black uppercase tracking-wider text-violet-600">
                  Aktif Denge Görevi ({completedStones.length}/4 tamamlandı)
                </p>
                <p className="mt-1.5 text-xl font-black text-slate-900">
                  {BALANCE_STONES.find((s) => s.id === activeStone)?.cue}
                </p>
                <button
                  type="button"
                  onClick={handleCompleteActiveStone}
                  className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-emerald-700 px-6 py-2.5 text-sm font-black text-white shadow-md hover:bg-emerald-800"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Sınıfça Yaptık · Sıradaki Taşa Geç</span>
                </button>
              </div>
            </div>
          )}

          {/* SCENE 3: GİZEMLİ HAREKET KUTUSU */}
          {scene.slug === "hayvan-yuruyusu" && (
            <div className="flex w-full max-w-3xl flex-col items-center gap-5">
              <button
                type="button"
                onClick={openMysteryBox}
                className="group flex flex-col items-center justify-center rounded-[2.5rem] border-4 border-amber-300 bg-gradient-to-b from-amber-100 to-amber-200 px-12 py-8 shadow-xl transition hover:scale-[1.03]"
              >
                <span className="text-7xl transition-transform group-hover:scale-110">
                  {animalIdx === -1 ? "🎁" : ANIMAL_WALKS[animalIdx].emoji}
                </span>
                <span className="mt-3 text-xl font-black text-amber-950">
                  {animalIdx === -1
                    ? "Gizemli Hareket Kutusuna Dokun!"
                    : `${ANIMAL_WALKS[animalIdx].name} Yürüyüşü!`}
                </span>
                <p className="mt-1 text-sm font-bold text-amber-900">
                  {animalIdx === -1
                    ? "Bakalım içinden hangi orman dostu çıkacak?"
                    : ANIMAL_WALKS[animalIdx].cue}
                </p>
                <span className="mt-4 rounded-full bg-white px-4 py-1.5 text-xs font-black text-violet-800 shadow-xs">
                  🎲 Yeni Hayvan Çek
                </span>
              </button>

              <div className="flex flex-wrap justify-center gap-2">
                {ANIMAL_WALKS.map((a, i) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => {
                      setAnimalIdx(i);
                      playPositiveChime();
                      if (soundEnabled) speakTurkish(`${a.name}! ${a.cue}`);
                    }}
                    className={`rounded-2xl border-2 px-4 py-2 text-xs font-black transition ${
                      animalIdx === i
                        ? "border-violet-600 bg-violet-600 text-white"
                        : "border-white bg-white/95 text-slate-700 hover:border-violet-300"
                    }`}
                  >
                    {a.emoji} {a.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* SCENE 4: SINIFIMIZIN 3 ADIMLI HAREKET DANSI */}
          {scene.slug === "hareket-dansi" && (
            <div className="flex w-full max-w-4xl flex-col items-center gap-4">
              {/* 3 Dance Sequence Slots */}
              <div className="grid w-full grid-cols-3 gap-3">
                {[0, 1, 2].map((idx) => {
                  const slot = danceSlots[idx];
                  const isPlaying = playingStep === idx;
                  return (
                    <div
                      key={idx}
                      className={`flex min-h-[116px] flex-col items-center justify-center rounded-3xl border-3 p-3 text-center transition ${
                        isPlaying
                          ? "scale-105 border-amber-400 bg-amber-50 shadow-xl ring-4 ring-amber-200"
                          : slot
                          ? "border-violet-400 bg-white shadow-md"
                          : "border-dashed border-violet-400/50 bg-white/75"
                      }`}
                    >
                      <span className="text-[11px] font-black uppercase tracking-wider text-violet-700">
                        {idx + 1}. Hareket
                      </span>
                      {slot ? (
                        <>
                          <span className="mt-1 text-4xl">{slot.emoji}</span>
                          <span className="mt-1 text-xs font-black text-slate-800">
                            {slot.label}
                          </span>
                        </>
                      ) : (
                        <span className="mt-2 text-2xl font-black text-slate-300">?</span>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* 6 Move Palette */}
              <div className="flex flex-wrap justify-center gap-2">
                {DANCE_MOVES.map((mv) => (
                  <button
                    key={mv.id}
                    type="button"
                    disabled={danceReady}
                    onClick={() => addDanceMove(mv)}
                    className="flex items-center gap-1.5 rounded-2xl border-2 border-white bg-white/95 px-4 py-2 text-xs font-black text-slate-800 shadow-xs transition hover:border-violet-400 disabled:opacity-50"
                  >
                    <span className="text-lg">{mv.emoji}</span>
                    <span>{mv.label}</span>
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={!danceReady || playingStep !== null}
                  onClick={runDanceSequence}
                  className="inline-flex items-center gap-2 rounded-2xl bg-violet-700 px-6 py-3 text-sm font-black text-white shadow-lg hover:bg-violet-800 disabled:opacity-40"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>Dansı 1-2-3 Birlikte Yapalım!</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDanceSlots([null, null, null]);
                    setPlayingStep(null);
                  }}
                  className="inline-flex items-center gap-1 rounded-2xl bg-white/90 px-4 py-3 text-xs font-extrabold text-slate-600 shadow-xs"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Sıfırla</span>
                </button>
              </div>

              {danceReady && (
                <div className="w-full rounded-3xl border-2 border-amber-300 bg-amber-50 p-3.5 text-center shadow-md">
                  <p className="text-xs font-black uppercase tracking-wider text-amber-700">
                    ✨ Yaratıcı Hareket Sorusu (Doğru-Yanlış Yoktur!)
                  </p>
                  <p className="mt-0.5 text-sm font-black text-slate-900">
                    &ldquo;Bu dansa 4. bir hareket ekleseydiniz kendi icat ettiğiniz hareket
                    nasıl olurdu?&rdquo;
                  </p>
                </div>
              )}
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
              <Volume2 className="h-4 w-4 text-violet-600" />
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
                {sceneIdx < KINESTHETIC_SCENES.length - 1 ? "Devam et" : "Macerayı Bitir"}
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
                  <p className="mt-0.5 text-xs font-bold text-violet-700">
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
                  Öğretmen Cihazı Görünümü: Yalnızca gerçekleşen somut davranışlar
                  kaydedilir; katılmak istemeyen çocuk olumsuz puanlanmaz.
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
