"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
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
import {
  ISLAND_DESIGN_ITEMS,
  IslandItem,
  VISUAL_ADVENTURE_META,
  VISUAL_SCENES,
} from "@/data/visual-adventure";
import { ForestBackdrop } from "@/components/adventure/ForestSceneArt";
import { applySessionObservation } from "@/lib/scoring-engine";
import { saveStudents } from "@/lib/storage";
import { playPositiveChime, speakTurkish, stopSpeaking } from "@/lib/speech";
import { StudentProfile } from "@/types/mese";

interface VisualAdventureProps {
  students: StudentProfile[];
  onStudentsUpdate: (updated: StudentProfile[]) => void;
  onExit: () => void;
}

// 4x3 Map grid: Start (row 2, col 0), Goal (row 0, col 3), Obstacles at (1,1) & (2,2)
const MAP_ROWS = 3;
const MAP_COLS = 4;
const OBSTACLES: Record<string, { emoji: string; label: string }> = {
  "1-1": { emoji: "🌊", label: "Dere" },
  "2-2": { emoji: "🪨", label: "Büyük Kaya" },
};

export function VisualAdventure({
  students,
  onStudentsUpdate,
  onExit,
}: VisualAdventureProps) {
  const [sceneIdx, setSceneIdx] = useState<number>(0);
  const [ageBand, setAgeBand] = useState<PreschoolAgeBand>("4-5");
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [showObservation, setShowObservation] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);

  // Scene 1: Interactive 4x3 Treasure Map Path
  const [pos, setPos] = useState<{ r: number; c: number }>({ r: 2, c: 0 });
  const [visited, setVisited] = useState<string[]>(["2-0"]);
  const [mapFeedback, setMapFeedback] = useState<string | null>(null);
  const reachedTreasure = pos.r === 0 && pos.c === 3;

  // Scene 2: Missing Shape Piece
  const [pickedPiece, setPickedPiece] = useState<string | null>(null);
  const [pieceSolved, setPieceSolved] = useState<boolean>(false);

  // Scene 3: Spot 3 Visual Differences
  const [foundDiffs, setFoundDiffs] = useState<string[]>([]);

  // Scene 4: Dream Island Design Canvas (6 slots)
  const [selectedTool, setSelectedTool] = useState<IslandItem>(
    ISLAND_DESIGN_ITEMS[0]
  );
  const [islandSlots, setIslandSlots] = useState<(IslandItem | null)[]>([
    null,
    null,
    null,
    null,
    null,
    null,
  ]);

  // Scene-Specific Teacher Observation Sheet
  const [obsStudentIds, setObsStudentIds] = useState<string[]>([
    students[0]?.id || "ali",
  ]);
  const [obsBehaviors, setObsBehaviors] = useState<string[]>([]);

  const scene = VISUAL_SCENES[sceneIdx];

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

  const moveMese = (dr: number, dc: number) => {
    if (reachedTreasure) return;
    const nr = pos.r + dr;
    const nc = pos.c + dc;
    if (nr < 0 || nr >= MAP_ROWS || nc < 0 || nc >= MAP_COLS) {
      setMapFeedback("Haritanın kenarına geldik! Başka bir yön seçelim.");
      return;
    }
    const key = `${nr}-${nc}`;
    if (OBSTACLES[key]) {
      setMapFeedback(
        `Burada ${OBSTACLES[key].label} var! Etrafından dolaşmak için başka bir yön deneyelim.`
      );
      if (soundEnabled) {
        speakTurkish(`Burada ${OBSTACLES[key].label} var, etrafından dolaşalım!`);
      }
      return;
    }
    setPos({ r: nr, c: nc });
    setVisited((prev) => (prev.includes(key) ? prev : [...prev, key]));
    setMapFeedback(null);
    playPositiveChime();

    if (nr === 0 && nc === 3 && soundEnabled) {
      speakTurkish("Harika yol tarifi! Meşe hazine sandığına ulaştı!");
    }
  };

  const resetMap = () => {
    setPos({ r: 2, c: 0 });
    setVisited(["2-0"]);
    setMapFeedback(null);
  };

  const handlePickPiece = (pieceId: string) => {
    setPickedPiece(pieceId);
    playPositiveChime();
    if (pieceId === "star") {
      setPieceSolved(true);
      if (soundEnabled) {
        speakTurkish("Tam oturdu! Köşeli sarı yıldız parçası kapıyı açtı!");
      }
    } else {
      setPieceSolved(false);
      if (soundEnabled) {
        speakTurkish(
          "Güzel bir deneme! Boşluğun 5 köşeli şekline tekrar bakalım, hangisi tam oturur?"
        );
      }
    }
  };

  const handleSpotDiff = (diffId: string, spokenMsg: string) => {
    if (foundDiffs.includes(diffId)) return;
    const next = [...foundDiffs, diffId];
    setFoundDiffs(next);
    playPositiveChime();
    if (soundEnabled) {
      if (next.length === 3) {
        speakTurkish("Müthiş gözler! Üç farkın tamamını buldunuz, hazine sandığı açılıyor!");
      } else {
        speakTurkish(spokenMsg);
      }
    }
  };

  const handlePlaceIslandSlot = (idx: number) => {
    const next = [...islandSlots];
    next[idx] = next[idx]?.id === selectedTool.id ? null : selectedTool;
    setIslandSlots(next);
    playPositiveChime();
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
      activityId: VISUAL_ADVENTURE_META.id,
      activityTitle: `${VISUAL_ADVENTURE_META.title} · Sahne ${scene.id}`,
      domain: "visual",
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
    if (sceneIdx < VISUAL_SCENES.length - 1) {
      setSceneIdx((prev) => prev + 1);
    } else {
      onExit();
    }
  };

  const placedIslandCount = islandSlots.filter(Boolean).length;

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
            {VISUAL_ADVENTURE_META.title} · {scene.chapterLabel}
          </span>
        </div>

        {/* 4-Dot Progress Indicator */}
        <div className="flex items-center gap-2">
          {VISUAL_SCENES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSceneIdx(idx)}
              title={`${s.chapterLabel}: ${s.title}`}
              className={`h-3 rounded-full transition-all ${
                idx === sceneIdx
                  ? "w-8 bg-sky-600"
                  : idx < sceneIdx
                  ? "w-3 bg-sky-400"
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
                    ? "bg-white text-sky-900 shadow-xs"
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
              <Volume2 className="h-4 w-4 text-sky-600" />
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
          {/* SCENE 1: HAZİNEYE GİDEN YOL (4x3 INTERACTIVE MAP) */}
          {scene.slug === "hazine-yolu" && (
            <div className="flex w-full max-w-4xl flex-col items-center gap-4">
              <div className="grid w-full items-center gap-5 md:grid-cols-[1.25fr_0.75fr]">
                {/* Parchment Treasure Map Grid */}
                <div className="rounded-[2rem] border-4 border-amber-300 bg-[#fdf3d7] p-4 shadow-xl">
                  <div className="mb-2 flex items-center justify-between px-1 text-xs font-black text-amber-900">
                    <span>🗺️ Meşe Ormanı Hazine Haritası</span>
                    <button
                      type="button"
                      onClick={resetMap}
                      className="inline-flex items-center gap-1 rounded-lg bg-white/80 px-2.5 py-1 text-[11px] hover:bg-white"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Baştan Çiz</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-4 gap-2">
                    {Array.from({ length: MAP_ROWS }).map((_, r) =>
                      Array.from({ length: MAP_COLS }).map((__, c) => {
                        const key = `${r}-${c}`;
                        const isMese = pos.r === r && pos.c === c;
                        const isGoal = r === 0 && c === 3;
                        const obs = OBSTACLES[key];
                        const isTrail = visited.includes(key);
                        return (
                          <div
                            key={key}
                            className={`flex h-20 flex-col items-center justify-center rounded-2xl border-2 text-3xl transition ${
                              isMese
                                ? "border-emerald-600 bg-emerald-100 shadow-md ring-2 ring-emerald-300"
                                : isGoal
                                ? "border-amber-500 bg-amber-100"
                                : obs
                                ? "border-sky-200 bg-sky-100/70"
                                : isTrail
                                ? "border-emerald-300 bg-emerald-50/90"
                                : "border-amber-200/80 bg-white/85"
                            }`}
                          >
                            {isMese ? (
                              <span>🌰</span>
                            ) : isGoal ? (
                              <span>🧰</span>
                            ) : obs ? (
                              <span>{obs.emoji}</span>
                            ) : isTrail ? (
                              <span className="text-base text-emerald-500">🐾</span>
                            ) : (
                              <span className="text-sm text-amber-300">·</span>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Tactile Direction Controls */}
                <div className="flex flex-col items-center gap-3 rounded-3xl bg-white/95 p-5 shadow-md">
                  <p className="text-center text-xs font-black uppercase tracking-wider text-sky-700">
                    Yön Tuşlarıyla Yol Tarif Et
                  </p>
                  <button
                    type="button"
                    onClick={() => moveMese(-1, 0)}
                    className="flex h-14 w-20 flex-col items-center justify-center rounded-2xl bg-sky-100 font-black text-sky-900 shadow-xs transition hover:bg-sky-200"
                  >
                    <ArrowUp className="h-5 w-5" />
                    <span className="text-[11px]">Yukarı</span>
                  </button>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => moveMese(0, -1)}
                      className="flex h-14 w-20 flex-col items-center justify-center rounded-2xl bg-sky-100 font-black text-sky-900 shadow-xs transition hover:bg-sky-200"
                    >
                      <ArrowLeft className="h-5 w-5" />
                      <span className="text-[11px]">Sola</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => moveMese(0, 1)}
                      className="flex h-14 w-20 flex-col items-center justify-center rounded-2xl bg-sky-100 font-black text-sky-900 shadow-xs transition hover:bg-sky-200"
                    >
                      <ArrowRight className="h-5 w-5" />
                      <span className="text-[11px]">Sağa</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => moveMese(1, 0)}
                    className="flex h-14 w-20 flex-col items-center justify-center rounded-2xl bg-sky-100 font-black text-sky-900 shadow-xs transition hover:bg-sky-200"
                  >
                    <ArrowDown className="h-5 w-5" />
                    <span className="text-[11px]">Aşağı</span>
                  </button>

                  {mapFeedback && (
                    <p className="mt-1 text-center text-xs font-bold text-amber-800">
                      {mapFeedback}
                    </p>
                  )}
                  {reachedTreasure && (
                    <div className="mt-1 inline-flex items-center gap-1.5 rounded-xl bg-emerald-100 px-3 py-1.5 text-xs font-black text-emerald-900">
                      <Sparkles className="h-4 w-4" />
                      <span>Hazineye ulaştık!</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* SCENE 2: KAPIDAKİ EKSİK PARÇA (SHAPE MATCHING) */}
          {scene.slug === "eksik-parca" && (
            <div className="flex w-full max-w-3xl flex-col items-center gap-5">
              {/* Mosaic Door Frame */}
              <div className="rounded-[2rem] border-4 border-amber-700/60 bg-amber-100/95 p-5 shadow-xl">
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex h-24 w-32 flex-col items-center justify-center rounded-2xl bg-sky-100 text-4xl shadow-inner">
                    <span>☀️</span>
                  </div>
                  <div className="flex h-24 w-32 flex-col items-center justify-center rounded-2xl bg-emerald-100 text-4xl shadow-inner">
                    <span>🌲</span>
                  </div>
                  <div className="flex h-24 w-32 flex-col items-center justify-center rounded-2xl bg-rose-100 text-4xl shadow-inner">
                    <span>🍄</span>
                  </div>
                  {/* Missing Star Piece Slot */}
                  <div
                    className={`flex h-24 w-32 flex-col items-center justify-center rounded-2xl border-3 transition ${
                      pieceSolved
                        ? "border-emerald-500 bg-amber-50 ring-4 ring-emerald-200"
                        : "border-dashed border-amber-600 bg-white/80"
                    }`}
                  >
                    {pieceSolved ? (
                      <span className="text-5xl">⭐</span>
                    ) : (
                      <svg viewBox="0 0 80 80" className="h-14 w-14">
                        <polygon
                          points="40,8 49,30 72,30 53,44 60,67 40,53 20,67 27,44 8,30 31,30"
                          fill="#fef3c7"
                          stroke="#d97706"
                          strokeWidth="3"
                          strokeDasharray="5 4"
                        />
                      </svg>
                    )}
                  </div>
                </div>
              </div>

              {/* 3 Clickable Shape Pieces */}
              <div className="grid w-full max-w-2xl grid-cols-3 gap-3">
                {[
                  { id: "circle", icon: "🔵", label: "Yuvarlak Daire" },
                  { id: "star", icon: "⭐", label: "5 Köşeli Yıldız" },
                  { id: "square", icon: "🟩", label: "Yeşil Kare" },
                ].map((piece) => (
                  <button
                    key={piece.id}
                    type="button"
                    onClick={() => handlePickPiece(piece.id)}
                    className={`flex flex-col items-center rounded-3xl border-2 bg-white/95 p-4 shadow-md transition hover:-translate-y-1 ${
                      pickedPiece === piece.id
                        ? piece.id === "star"
                          ? "border-emerald-500 ring-4 ring-emerald-200"
                          : "border-amber-400 ring-4 ring-amber-100"
                        : "border-white"
                    }`}
                  >
                    <span className="text-4xl">{piece.icon}</span>
                    <span className="mt-2 text-sm font-black text-slate-800">
                      {piece.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* SCENE 3: İKİ ORMAN ARASINDAKİ 3 FARK */}
          {scene.slug === "farki-bul" && (
            <div className="flex w-full max-w-4xl flex-col items-center gap-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/95 px-5 py-2 text-sm font-black text-sky-900 shadow-sm">
                <span>🔍 Bulunan Farklar: {foundDiffs.length} / 3</span>
                {foundDiffs.length === 3 && (
                  <span className="text-emerald-700">· Sandık Açıldı! ✨</span>
                )}
              </div>

              <div className="grid w-full gap-4 md:grid-cols-2">
                {/* Image A (Reference) */}
                <div className="rounded-3xl border-2 border-white bg-gradient-to-b from-sky-100 via-emerald-100 to-green-200 p-5 shadow-md">
                  <div className="mb-2 text-xs font-black uppercase tracking-wider text-slate-600">
                    Resim A
                  </div>
                  <div className="relative h-56 rounded-2xl bg-white/40 p-4">
                    <span className="absolute left-6 top-4 text-4xl">☀️</span>
                    <span className="absolute right-8 top-6 text-3xl opacity-0">🦋</span>
                    <span className="absolute left-10 bottom-10 text-6xl">🌳</span>
                    <span className="absolute left-28 bottom-8 text-4xl">🍄</span>
                    <span className="absolute right-12 bottom-10 text-5xl">🐰</span>
                  </div>
                </div>

                {/* Image B (Interactive — Click the 3 Differences!) */}
                <div className="rounded-3xl border-2 border-amber-300 bg-gradient-to-b from-sky-100 via-emerald-100 to-green-200 p-5 shadow-md">
                  <div className="mb-2 text-xs font-black uppercase tracking-wider text-amber-900">
                    Resim B (Farklı Olan 3 Şeye Dokun!)
                  </div>
                  <div className="relative h-56 rounded-2xl bg-white/40 p-4">
                    <span className="absolute left-6 top-4 text-4xl">☀️</span>

                    {/* Diff 1: Butterfly in top-right sky */}
                    <button
                      type="button"
                      onClick={() =>
                        handleSpotDiff(
                          "butterfly",
                          "Harika! Sağ üstteki gökyüzünde mavi bir kelebek buldun!"
                        )
                      }
                      className={`absolute right-8 top-4 flex h-14 w-14 items-center justify-center rounded-full text-4xl transition hover:scale-110 ${
                        foundDiffs.includes("butterfly")
                          ? "bg-emerald-100/90 ring-4 ring-emerald-500"
                          : "hover:bg-white/50"
                      }`}
                    >
                      🦋
                    </button>

                    <span className="absolute left-10 bottom-10 text-6xl">🌳</span>

                    {/* Diff 2: Sunflower instead of mushroom */}
                    <button
                      type="button"
                      onClick={() =>
                        handleSpotDiff(
                          "flower",
                          "Çok dikkatlisin! Ağacın yanında mantar yerine ayçiçeği var!"
                        )
                      }
                      className={`absolute left-28 bottom-6 flex h-14 w-14 items-center justify-center rounded-full text-4xl transition hover:scale-110 ${
                        foundDiffs.includes("flower")
                          ? "bg-emerald-100/90 ring-4 ring-emerald-500"
                          : "hover:bg-white/50"
                      }`}
                    >
                      🌻
                    </button>

                    {/* Diff 3: Shining star on path */}
                    <button
                      type="button"
                      onClick={() =>
                        handleSpotDiff(
                          "star",
                          "Süper! Tavşanın önünde parlayan bir yıldız saklanmış!"
                        )
                      }
                      className={`absolute right-28 bottom-4 flex h-14 w-14 items-center justify-center rounded-full text-3xl transition hover:scale-110 ${
                        foundDiffs.includes("star")
                          ? "bg-emerald-100/90 ring-4 ring-emerald-500"
                          : "hover:bg-white/50"
                      }`}
                    >
                      ⭐
                    </button>

                    <span className="absolute right-12 bottom-10 text-5xl">🐰</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SCENE 4: SINIFIMIZIN HAYAL ADASI (CREATIVE SPATIAL DESIGN) */}
          {scene.slug === "hayal-adasi" && (
            <div className="flex w-full max-w-4xl flex-col items-center gap-4">
              {/* 3x2 Design Canvas */}
              <div className="w-full rounded-[2rem] border-4 border-emerald-300 bg-gradient-to-b from-sky-100/80 via-emerald-100/80 to-lime-200/80 p-4 shadow-xl">
                <div className="mb-2 flex items-center justify-between px-1 text-xs font-black text-emerald-950">
                  <span>🏝️ Hayal Adası Tuvali ({placedIslandCount}/6 yerleşti)</span>
                  <button
                    type="button"
                    onClick={() =>
                      setIslandSlots([null, null, null, null, null, null])
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-white/80 px-2.5 py-1 text-[11px] hover:bg-white"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Tuvali Temizle</span>
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {islandSlots.map((slot, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handlePlaceIslandSlot(idx)}
                      className={`flex h-24 flex-col items-center justify-center rounded-2xl border-2 transition ${
                        slot
                          ? "border-emerald-500 bg-white/95 shadow-md"
                          : "border-dashed border-emerald-600/40 bg-white/50 hover:bg-white/80"
                      }`}
                    >
                      {slot ? (
                        <>
                          <span className="text-4xl">{slot.emoji}</span>
                          <span className="mt-1 text-[11px] font-black text-slate-700">
                            {slot.label}
                          </span>
                        </>
                      ) : (
                        <span className="text-xs font-bold text-emerald-800/60">
                          + Buraya Koy
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Palette of 6 Spatial Items */}
              <div className="flex flex-wrap justify-center gap-2">
                {ISLAND_DESIGN_ITEMS.map((item) => {
                  const active = selectedTool.id === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedTool(item)}
                      className={`flex items-center gap-1.5 rounded-2xl border-2 px-3.5 py-2 text-xs font-black transition ${
                        active
                          ? "border-sky-600 bg-sky-600 text-white shadow-md"
                          : "border-white bg-white/95 text-slate-700 hover:border-sky-300"
                      }`}
                    >
                      <span className="text-lg">{item.emoji}</span>
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              {placedIslandCount >= 3 && (
                <div className="w-full rounded-3xl border-2 border-amber-300 bg-amber-50 p-3.5 text-center shadow-md">
                  <p className="text-xs font-black uppercase tracking-wider text-amber-700">
                    ✨ Yaratıcı Tasarım Sorusu (Doğru-Yanlış Yoktur!)
                  </p>
                  <p className="mt-0.5 text-sm font-black text-slate-900">
                    &ldquo;Bu adaya kendi odandan bir eşya veya yeni bir oyun köşesi
                    ekleseydin nereye koyardın?&rdquo;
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
              <Volume2 className="h-4 w-4 text-sky-600" />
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
                {sceneIdx < VISUAL_SCENES.length - 1 ? "Devam et" : "Macerayı Bitir"}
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
                  <p className="mt-0.5 text-xs font-bold text-sky-700">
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
                  kaydedilir; puan düşürme veya etiketleme yapılmaz.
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
