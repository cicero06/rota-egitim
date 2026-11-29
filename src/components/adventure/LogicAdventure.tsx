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
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  LOGIC_ADVENTURE_META,
  LOGIC_SCENES,
  WATER_TEST_ITEMS,
} from "@/data/logic-adventure";
import { PreschoolAgeBand } from "@/data/pofuduk-adventure";
import { ForestBackdrop, PofudukSvg } from "@/components/adventure/ForestSceneArt";
import { SincapSvg } from "@/components/adventure/LogicSceneArt";
import { applySessionObservation } from "@/lib/scoring-engine";
import { saveStudents } from "@/lib/storage";
import { playPositiveChime, speakTurkish, stopSpeaking } from "@/lib/speech";
import { StudentProfile } from "@/types/mese";

interface LogicAdventureProps {
  students: StudentProfile[];
  onStudentsUpdate: (updated: StudentProfile[]) => void;
  onExit: () => void;
}

const PICNIC_FRIENDS = [
  { id: "f1", emoji: "🐰", name: "Pofuduk" },
  { id: "f2", emoji: "🐿️", name: "Fındık" },
  { id: "f3", emoji: "🦔", name: "Kirpi" },
  { id: "f4", emoji: "🦉", name: "Baykuş" },
];

export function LogicAdventure({
  students,
  onStudentsUpdate,
  onExit,
}: LogicAdventureProps) {
  const [sceneIdx, setSceneIdx] = useState<number>(0);
  const [ageBand, setAgeBand] = useState<PreschoolAgeBand>("4-5");
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [showObservation, setShowObservation] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);

  // Scene 1: Stone Bridge ABAB Pattern
  const [pickedStone, setPickedStone] = useState<string | null>(null);
  const [bridgeSolved, setBridgeSolved] = useState<boolean>(false);

  // Scene 2: 1-to-1 Leaf Plate Matching
  const [plateCount, setPlateCount] = useState<number>(2);

  // Scene 3: Float or Sink Experiment
  const [predictions, setPredictions] = useState<
    Record<string, "float" | "sink" | null>
  >({ leaf: null, stone: null, wood: null });
  const [waterTested, setWaterTested] = useState<boolean>(false);

  // Scene 4: Fair Sharing (6 hazelnuts across 2 baskets)
  const [leftBasket, setLeftBasket] = useState<number>(0);
  const [rightBasket, setRightBasket] = useState<number>(0);
  const remainingNuts = 6 - leftBasket - rightBasket;

  // Scene-Specific Teacher Observation Sheet
  const [obsStudentIds, setObsStudentIds] = useState<string[]>([
    students[0]?.id || "ali",
  ]);
  const [obsBehaviors, setObsBehaviors] = useState<string[]>([]);

  const scene = LOGIC_SCENES[sceneIdx];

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

  const handleStonePick = (stoneId: string) => {
    setPickedStone(stoneId);
    playPositiveChime();
    if (stoneId === "red-circle") {
      setBridgeSolved(true);
      if (soundEnabled) {
        speakTurkish(
          "Harika! Kırmızı daire geldi ve köprü tamamlandı! Kırmızı, mavi, kırmızı, mavi, kırmızı!"
        );
      }
    } else {
      setBridgeSolved(false);
      if (soundEnabled) {
        speakTurkish(
          "Güzel bir deneme! Gel taşları baştan birlikte okuyalım: Kırmızı daire, mavi üçgen, kırmızı daire, mavi üçgen... Sıradaki hangisi olmalı?"
        );
      }
    }
  };

  const updatePlates = (delta: number) => {
    setPlateCount((prev) => {
      const next = Math.max(0, Math.min(6, prev + delta));
      playPositiveChime();
      if (next === 4 && soundEnabled) {
        speakTurkish("Süper! 4 arkadaşa tam 4 yaprak tabak oldu, kimse açıkta kalmadı!");
      }
      return next;
    });
  };

  const handleRunWaterTest = () => {
    setWaterTested(true);
    playPositiveChime();
    if (soundEnabled) {
      speakTurkish(
        "Bakalım neler oldu! Yaprak ve tahta dal suyun üstünde yüzüyor, büyük taş ise dibe battı! Tahminlerinizle aynı mı oldu?"
      );
    }
  };

  const distributeNut = (side: "left" | "right") => {
    if (remainingNuts <= 0) return;
    playPositiveChime();
    const nextLeft = side === "left" ? leftBasket + 1 : leftBasket;
    const nextRight = side === "right" ? rightBasket + 1 : rightBasket;
    setLeftBasket(nextLeft);
    setRightBasket(nextRight);

    if (nextLeft + nextRight === 6 && soundEnabled) {
      if (nextLeft === 3 && nextRight === 3) {
        speakTurkish(
          "Müthiş adil paylaşım! Sincap Fındık'a 3, Tavşan Pofuduk'a 3 fındık düştü!"
        );
      } else {
        speakTurkish(
          `Bir sepette ${nextLeft}, diğerinde ${nextRight} fındık oldu. Sence iki sepet eşit mi? İstersen yeniden paylaştıralım!`
        );
      }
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
      activityId: LOGIC_ADVENTURE_META.id,
      activityTitle: `${LOGIC_ADVENTURE_META.title} · Sahne ${scene.id}`,
      domain: "logical",
      engagementLevel: obsBehaviors.some((b) => b.includes("desteğiyle"))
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
    if (sceneIdx < LOGIC_SCENES.length - 1) {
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
            {LOGIC_ADVENTURE_META.title} · {scene.chapterLabel}
          </span>
        </div>

        {/* 4-Dot Progress Indicator */}
        <div className="flex items-center gap-2">
          {LOGIC_SCENES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSceneIdx(idx)}
              title={`${s.chapterLabel}: ${s.title}`}
              className={`h-3 rounded-full transition-all ${
                idx === sceneIdx
                  ? "w-8 bg-amber-600"
                  : idx < sceneIdx
                  ? "w-3 bg-amber-400"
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
                    ? "bg-white text-amber-900 shadow-xs"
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
              <Volume2 className="h-4 w-4 text-amber-600" />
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
          {/* SCENE 1: TAŞ KÖPRÜ ÖRÜNTÜSÜ */}
          {scene.slug === "kopru-oruntu" && (
            <div className="flex w-full max-w-4xl flex-col items-center gap-5">
              <div className="flex items-center gap-4">
                <SincapSvg mood={bridgeSolved ? "happy" : "curious"} />
                <div className="rounded-3xl bg-white/95 px-6 py-4 shadow-md">
                  <p className="text-xs font-black uppercase tracking-wider text-amber-600">
                    Taş Köprü Kuralını Bulalım
                  </p>
                  <p className="mt-1 text-lg font-black text-slate-900 sm:text-xl">
                    Kırmızı, mavi, kırmızı, mavi... Sıradaki taş hangisi?
                  </p>
                </div>
              </div>

              {/* River & Stepping Stone Pattern Bridge */}
              <div className="w-full rounded-[2rem] border-2 border-sky-200 bg-gradient-to-r from-sky-200/80 via-cyan-100/90 to-sky-200/80 p-5 shadow-inner">
                <div className="flex flex-wrap items-center justify-center gap-3">
                  {[
                    { icon: "🔴", label: "Kırmızı Daire" },
                    { icon: "🔷", label: "Mavi Üçgen" },
                    { icon: "🔴", label: "Kırmızı Daire" },
                    { icon: "🔷", label: "Mavi Üçgen" },
                  ].map((st, idx) => (
                    <div
                      key={idx}
                      className="flex h-20 w-20 flex-col items-center justify-center rounded-2xl border-2 border-white bg-white/95 shadow-md sm:h-24 sm:w-24"
                    >
                      <span className="text-4xl">{st.icon}</span>
                    </div>
                  ))}

                  {/* Missing 5th Stone Slot */}
                  <div
                    className={`flex h-20 w-20 flex-col items-center justify-center rounded-2xl border-3 transition sm:h-24 sm:w-24 ${
                      bridgeSolved
                        ? "border-emerald-500 bg-emerald-50 shadow-lg ring-4 ring-emerald-200"
                        : "border-dashed border-amber-500 bg-amber-50/90"
                    }`}
                  >
                    <span className="text-4xl font-black text-amber-600">
                      {bridgeSolved ? "🔴" : "?"}
                    </span>
                  </div>
                </div>
              </div>

              {/* 3 Clickable Stone Choices */}
              <div className="grid w-full max-w-2xl grid-cols-3 gap-3">
                {[
                  { id: "red-circle", icon: "🔴", label: "Kırmızı Daire" },
                  { id: "blue-triangle", icon: "🔷", label: "Mavi Üçgen" },
                  { id: "yellow-square", icon: "🟨", label: "Sarı Kare" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleStonePick(opt.id)}
                    className={`flex flex-col items-center rounded-3xl border-2 bg-white/95 p-4 shadow-md transition hover:-translate-y-1 ${
                      pickedStone === opt.id
                        ? opt.id === "red-circle"
                          ? "border-emerald-500 ring-4 ring-emerald-200"
                          : "border-amber-400 ring-4 ring-amber-100"
                        : "border-white"
                    }`}
                  >
                    <span className="text-4xl">{opt.icon}</span>
                    <span className="mt-2 text-sm font-black text-slate-800">
                      {opt.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* SCENE 2: HERKESE BİR YAPRAK TABAK! */}
          {scene.slug === "kac-tabak" && (
            <div className="flex w-full max-w-4xl flex-col items-center gap-5">
              <div className="rounded-3xl bg-white/95 px-6 py-3.5 text-center shadow-md">
                <p className="text-lg font-black text-slate-900">
                  4 arkadaşımıza kaç yaprak tabak daha eklemeliyiz?
                </p>
                <p className="text-xs font-bold text-emerald-700">
                  Şu an masada: {plateCount} / 4 yaprak tabak
                </p>
              </div>

              {/* 4 Friends with 1-to-1 leaf plates */}
              <div className="grid w-full grid-cols-2 gap-4 sm:grid-cols-4">
                {PICNIC_FRIENDS.map((friend, idx) => {
                  const hasPlate = idx < plateCount;
                  return (
                    <div
                      key={friend.id}
                      className={`flex flex-col items-center rounded-3xl border-2 bg-white/95 p-4 shadow-md transition ${
                        hasPlate ? "border-emerald-400" : "border-dashed border-amber-300"
                      }`}
                    >
                      <span className="text-5xl">{friend.emoji}</span>
                      <span className="mt-1 text-sm font-black text-slate-800">
                        {friend.name}
                      </span>
                      <div className="mt-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-3xl">
                        {hasPlate ? "🍃" : <span className="text-slate-300">?</span>}
                      </div>
                      <span className="mt-1.5 text-[11px] font-extrabold text-slate-500">
                        {hasPlate ? "Tabağı var ✓" : "Tabak bekliyor"}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Tactile + / - Controls */}
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => updatePlates(-1)}
                  className="flex h-12 items-center gap-1.5 rounded-2xl border border-stone-200 bg-white px-5 text-sm font-black text-slate-700 shadow-sm hover:bg-stone-50"
                >
                  <Minus className="h-4 w-4" />
                  <span>Tabak Çıkar</span>
                </button>
                <button
                  type="button"
                  onClick={() => updatePlates(1)}
                  className="flex h-12 items-center gap-1.5 rounded-2xl bg-emerald-700 px-6 text-sm font-black text-white shadow-md hover:bg-emerald-800"
                >
                  <Plus className="h-4 w-4" />
                  <span>Yaprak Tabak Ekle (🍃)</span>
                </button>
              </div>

              {plateCount === 4 && (
                <div className="inline-flex items-center gap-2 rounded-2xl bg-emerald-100 px-5 py-2 text-sm font-black text-emerald-900">
                  <Sparkles className="h-4 w-4" />
                  <span>Harika! 2 tabağa 2 daha ekledik, 4 arkadaşa tam 4 tabak oldu!</span>
                </div>
              )}
              {plateCount > 4 && (
                <div className="rounded-2xl bg-amber-100 px-4 py-2 text-xs font-extrabold text-amber-900">
                  Şimdi {plateCount} tabak oldu — {plateCount - 4} tane fazla tabağımız var!
                </div>
              )}
            </div>
          )}

          {/* SCENE 3: YÜZER Mİ, BATAR MI? */}
          {scene.slug === "yuzer-batar" && (
            <div className="flex w-full max-w-4xl flex-col items-center gap-4">
              {/* 3 Hypothesis Cards */}
              <div className="grid w-full grid-cols-3 gap-3">
                {WATER_TEST_ITEMS.map((item) => {
                  const pred = predictions[item.id];
                  return (
                    <div
                      key={item.id}
                      className="flex flex-col items-center rounded-3xl bg-white/95 p-4 text-center shadow-md"
                    >
                      <span className="text-4xl">{item.emoji}</span>
                      <span className="mt-1 text-sm font-black text-slate-900">
                        {item.label}
                      </span>
                      <div className="mt-2.5 flex w-full gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setPredictions((p) => ({ ...p, [item.id]: "float" }));
                            setWaterTested(false);
                          }}
                          className={`flex-1 rounded-xl py-1.5 text-xs font-black transition ${
                            pred === "float"
                              ? "bg-sky-600 text-white"
                              : "bg-sky-50 text-sky-800 hover:bg-sky-100"
                          }`}
                        >
                          ⛵ Yüzer
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setPredictions((p) => ({ ...p, [item.id]: "sink" }));
                            setWaterTested(false);
                          }}
                          className={`flex-1 rounded-xl py-1.5 text-xs font-black transition ${
                            pred === "sink"
                              ? "bg-indigo-600 text-white"
                              : "bg-indigo-50 text-indigo-800 hover:bg-indigo-100"
                          }`}
                        >
                          ⚓ Batar
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Animated Visual Water Tank */}
              <div className="relative h-44 w-full overflow-hidden rounded-[2rem] border-4 border-sky-300 bg-gradient-to-b from-sky-100 via-sky-300/75 to-blue-600/80 p-4 shadow-inner">
                {/* Water surface wave line */}
                <div className="absolute left-0 right-0 top-12 border-t-2 border-dashed border-white/70" />
                <div className="relative z-10 grid h-full grid-cols-3 items-center">
                  {WATER_TEST_ITEMS.map((item) => {
                    const isFloating = item.actualOutcome === "float";
                    return (
                      <div
                        key={item.id}
                        className={`flex flex-col items-center transition-all duration-700 ${
                          !waterTested
                            ? "-translate-y-10 opacity-70"
                            : isFloating
                            ? "-translate-y-6"
                            : "translate-y-12"
                        }`}
                      >
                        <span className="text-4xl drop-shadow">{item.emoji}</span>
                        {waterTested && (
                          <span className="mt-1 rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-black text-slate-800 shadow-xs">
                            {isFloating ? "Yüzüyor ⛵" : "Battı ⚓"}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleRunWaterTest}
                  className="rounded-2xl bg-sky-700 px-7 py-3 text-sm font-black text-white shadow-lg transition hover:bg-sky-800"
                >
                  💧 Suya Bırakalım ve Test Edelim!
                </button>
                {waterTested && (
                  <button
                    type="button"
                    onClick={() => setWaterTested(false)}
                    className="inline-flex items-center gap-1 rounded-2xl bg-white px-4 py-3 text-xs font-extrabold text-slate-600 shadow-xs"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Tekrar Dene</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* SCENE 4: ADİL FINDIK PAYLAŞIMI + YARATICI FİNAL */}
          {scene.slug === "adil-paylasim" && (
            <div className="flex w-full max-w-4xl flex-col items-center gap-4">
              {/* Remaining Hazelnuts */}
              <div className="rounded-3xl bg-white/95 px-6 py-3 text-center shadow-md">
                <div className="text-xs font-black uppercase tracking-wider text-amber-600">
                  Paylaştırılacak Fındıklar ({remainingNuts} kaldı)
                </div>
                <div className="mt-1.5 flex min-h-[36px] justify-center gap-2 text-3xl">
                  {Array.from({ length: remainingNuts }).map((_, i) => (
                    <span key={i}>🌰</span>
                  ))}
                  {remainingNuts === 0 && (
                    <span className="text-sm font-black text-emerald-700">
                      Tüm fındıklar dağıtıldı!
                    </span>
                  )}
                </div>
              </div>

              {/* 2 Baskets */}
              <div className="grid w-full grid-cols-2 gap-4">
                <div className="flex flex-col items-center rounded-3xl border-2 border-white bg-white/95 p-4 shadow-md">
                  <SincapSvg className="h-24 w-24" />
                  <h3 className="text-sm font-black text-slate-900">
                    Sincap Fındık ({leftBasket})
                  </h3>
                  <div className="mt-2 flex min-h-[32px] flex-wrap justify-center gap-1 text-2xl">
                    {Array.from({ length: leftBasket }).map((_, i) => (
                      <span key={i}>🌰</span>
                    ))}
                  </div>
                  <button
                    type="button"
                    disabled={remainingNuts <= 0}
                    onClick={() => distributeNut("left")}
                    className="mt-3 w-full rounded-xl bg-amber-500 py-2 text-xs font-black text-white transition hover:bg-amber-600 disabled:opacity-40"
                  >
                    + Fındık&apos;ın Sepetine Koy
                  </button>
                </div>

                <div className="flex flex-col items-center rounded-3xl border-2 border-white bg-white/95 p-4 shadow-md">
                  <PofudukSvg mood="happy" className="h-24 w-24" />
                  <h3 className="text-sm font-black text-slate-900">
                    Tavşan Pofuduk ({rightBasket})
                  </h3>
                  <div className="mt-2 flex min-h-[32px] flex-wrap justify-center gap-1 text-2xl">
                    {Array.from({ length: rightBasket }).map((_, i) => (
                      <span key={i}>🌰</span>
                    ))}
                  </div>
                  <button
                    type="button"
                    disabled={remainingNuts <= 0}
                    onClick={() => distributeNut("right")}
                    className="mt-3 w-full rounded-xl bg-emerald-600 py-2 text-xs font-black text-white transition hover:bg-emerald-700 disabled:opacity-40"
                  >
                    + Pofuduk&apos;un Sepetine Koy
                  </button>
                </div>
              </div>

              {remainingNuts === 0 && leftBasket === 3 && rightBasket === 3 && (
                <div className="w-full rounded-3xl border-2 border-amber-300 bg-amber-50 p-4 text-center shadow-md">
                  <p className="text-xs font-black uppercase tracking-wider text-amber-700">
                    ✨ Eşit Paylaşım Başarılı (3 – 3) · Yaratıcı Final Sorusu
                  </p>
                  <p className="mt-1 text-base font-black text-slate-900">
                    &ldquo;3 arkadaş olsalardı ve 7 fındık olsaydı, artan 1 fındığı nasıl
                    paylaşırdınız?&rdquo;
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setLeftBasket(0);
                  setRightBasket(0);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/90 px-4 py-1.5 text-xs font-extrabold text-slate-600 shadow-xs hover:bg-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Sepetleri Sıfırla</span>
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
              <Volume2 className="h-4 w-4 text-amber-600" />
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
                {sceneIdx < LOGIC_SCENES.length - 1 ? "Devam et" : "Macerayı Bitir"}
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
                  <p className="mt-0.5 text-xs font-bold text-amber-700">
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
                  kaydedilir; yanlış tahmin için puan düşürülmez.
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
