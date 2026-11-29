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
import {
  NATURALISTIC_ADVENTURE_META,
  NATURALISTIC_SCENES,
} from "@/data/naturalistic-adventure";
import { ForestBackdrop } from "@/components/adventure/ForestSceneArt";
import { applySessionObservation } from "@/lib/scoring-engine";
import { saveStudents } from "@/lib/storage";
import { playPositiveChime, speakTurkish, stopSpeaking } from "@/lib/speech";
import { StudentProfile } from "@/types/mese";

interface NaturalisticAdventureProps {
  students: StudentProfile[];
  onStudentsUpdate: (updated: StudentProfile[]) => void;
  onExit: () => void;
}

const LEAF_TRAITS = [
  {
    id: "size",
    emoji: "🔍",
    label: "Boyut",
    note: "Meşe yaprağı biraz daha uzun ve geniş; düz yaprak daha kompakt!",
  },
  {
    id: "texture",
    emoji: "✋",
    label: "Doku & Damar",
    note: "İki yaprağın da içinde su taşıyan ince damar çizgileri var — hangisi daha belirgin?",
  },
  {
    id: "color",
    emoji: "🎨",
    label: "Renk Tonu",
    note: "Biri koyu orman yeşili, diğeri daha parlak taze yeşil!",
  },
  {
    id: "shape",
    emoji: "📐",
    label: "Kenar Şekli",
    note: "Meşe yaprağının kenarları dalgalı ve tırtıklı; diğer yaprağın kenarları pürüzsüz düz!",
  },
];

const HABITAT_ANIMALS = [
  { id: "duck", emoji: "🦆", name: "Ördek", targetHabitat: "pond" },
  { id: "squirrel", emoji: "🐿️", name: "Sincap", targetHabitat: "tree" },
  { id: "bee", emoji: "🐝", name: "Arı", targetHabitat: "flowers" },
];

const HABITATS = [
  { id: "pond", emoji: "🌊", name: "Gölet" },
  { id: "tree", emoji: "🌳", name: "Meşe Ağacı" },
  { id: "flowers", emoji: "🌻", name: "Çiçek Bahçesi" },
];

const SEASONS = [
  {
    id: "spring",
    emoji: "🌸",
    name: "İlkbahar",
    canopyColor: "#4ade80",
    accents: ["🌸", "🌷", "🦋"],
    desc: "Ağaçlar çiçek açar, kelebekler uyanır ve hava ılıklaşır!",
  },
  {
    id: "summer",
    emoji: "☀️",
    name: "Yaz",
    canopyColor: "#16a34a",
    accents: ["☀️", "🍒", "🌿"],
    desc: "Yapraklar yemyeşil ve gür olur, güneş uzun süre parlar!",
  },
  {
    id: "autumn",
    emoji: "🍂",
    name: "Sonbahar",
    canopyColor: "#ea580c",
    accents: ["🍂", "🍁", "🌬️"],
    desc: "Yapraklar sarı ve turuncuya döner, rüzgârla yavaşça dökülür!",
  },
  {
    id: "winter",
    emoji: "❄️",
    name: "Kış",
    canopyColor: "#cbd5e1",
    accents: ["❄️", "⛄", "☁️"],
    desc: "Dallar dinlenmeye geçer ve beyaz kar örtüsüyle kaplanır!",
  },
];

const CLEANUP_ITEMS = [
  { id: "bottle", emoji: "🧴", label: "Plastik Şişe", isTrash: true },
  { id: "paper", emoji: "📄", label: "Kağıt Peçete", isTrash: true },
  { id: "banana", emoji: "🍌", label: "Muz Kabuğu", isTrash: true },
  { id: "daisy", emoji: "🌼", label: "Canlı Papatya", isTrash: false },
];

export function NaturalisticAdventure({
  students,
  onStudentsUpdate,
  onExit,
}: NaturalisticAdventureProps) {
  const [sceneIdx, setSceneIdx] = useState<number>(0);
  const [ageBand, setAgeBand] = useState<PreschoolAgeBand>("4-5");
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [showObservation, setShowObservation] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);

  // Scene 1: Leaf Trait Explorer
  const [activeTrait, setActiveTrait] = useState<string>("shape");

  // Scene 2: Animal-Habitat Matching
  const [selectedAnimalId, setSelectedAnimalId] = useState<string>("duck");
  const [matchedAnimals, setMatchedAnimals] = useState<string[]>([]);

  // Scene 3: 4 Seasons Tree
  const [activeSeasonId, setActiveSeasonId] = useState<string>("spring");

  // Scene 4: Forest Cleanup
  const [cleanedIds, setCleanedIds] = useState<string[]>([]);
  const [daisyMessage, setDaisyMessage] = useState<boolean>(false);

  // Scene-Specific Teacher Observation Sheet
  const [obsStudentIds, setObsStudentIds] = useState<string[]>([
    students[0]?.id || "ali",
  ]);
  const [obsBehaviors, setObsBehaviors] = useState<string[]>([]);

  const scene = NATURALISTIC_SCENES[sceneIdx];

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

  const handleHabitatClick = (habitatId: string) => {
    const animal = HABITAT_ANIMALS.find((a) => a.id === selectedAnimalId);
    if (!animal) return;
    playPositiveChime();
    if (animal.targetHabitat === habitatId) {
      if (!matchedAnimals.includes(animal.id)) {
        const next = [...matchedAnimals, animal.id];
        setMatchedAnimals(next);
        const remaining = HABITAT_ANIMALS.find((a) => !next.includes(a.id));
        if (remaining) setSelectedAnimalId(remaining.id);
      }
      if (soundEnabled) {
        speakTurkish(
          `Harika eşleştirme! ${animal.name} yuvasına ulaştı! Sence ${animal.name} neden burayı seviyor?`
        );
      }
    } else if (soundEnabled) {
      speakTurkish(
        `Güzel bir deneme! ${animal.name} en rahat hangi ortamda yaşar, tekrar bakalım mı?`
      );
    }
  };

  const handleCleanupClick = (item: (typeof CLEANUP_ITEMS)[number]) => {
    playPositiveChime();
    if (!item.isTrash) {
      setDaisyMessage(true);
      if (soundEnabled) {
        speakTurkish(
          "Aferin dikkatine! Canlı papatya doğaya aittir — onu koparmadan yerinde bırakalım!"
        );
      }
      return;
    }
    if (!cleanedIds.includes(item.id)) {
      const next = [...cleanedIds, item.id];
      setCleanedIds(next);
      if (next.length === 3 && soundEnabled) {
        speakTurkish(
          "Yaşasın! Çöpleri topladık, canlı papatyayı koruduk ve ormanımız tertemiz oldu!"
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
      activityId: NATURALISTIC_ADVENTURE_META.id,
      activityTitle: `${NATURALISTIC_ADVENTURE_META.title} · Sahne ${scene.id}`,
      domain: "naturalistic",
      engagementLevel: obsBehaviors.some((b) => b.includes("yönlendirmesiyle"))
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
    if (sceneIdx < NATURALISTIC_SCENES.length - 1) {
      setSceneIdx((prev) => prev + 1);
    } else {
      onExit();
    }
  };

  const activeSeason = SEASONS.find((s) => s.id === activeSeasonId) || SEASONS[0];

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
            {NATURALISTIC_ADVENTURE_META.title} · {scene.chapterLabel}
          </span>
        </div>

        {/* 4-Dot Progress Indicator */}
        <div className="flex items-center gap-2">
          {NATURALISTIC_SCENES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSceneIdx(idx)}
              title={`${s.chapterLabel}: ${s.title}`}
              className={`h-3 rounded-full transition-all ${
                idx === sceneIdx
                  ? "w-8 bg-lime-600"
                  : idx < sceneIdx
                  ? "w-3 bg-lime-400"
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
                    ? "bg-white text-lime-900 shadow-xs"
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
              <Volume2 className="h-4 w-4 text-lime-700" />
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
          {/* SCENE 1: BU İKİ YAPRAK HANGİ YÖNLERİYLE AYRILIYOR? */}
          {scene.slug === "iki-yaprak" && (
            <div className="flex w-full max-w-4xl flex-col items-center gap-5">
              {/* Two Side-by-Side Illustrated Leaves */}
              <div className="grid w-full max-w-3xl grid-cols-2 gap-4 rounded-[2rem] bg-white/95 p-6 shadow-xl">
                {/* Oak Leaf */}
                <div className="flex flex-col items-center border-r border-slate-100 pr-4">
                  <svg viewBox="0 0 140 160" className="h-36 w-32">
                    <path
                      d="M70 148 L70 22"
                      stroke="#365314"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                    <path
                      d="M70 18 C85 20, 96 34, 88 46 C104 48, 114 66, 98 78 C112 86, 108 108, 90 112 C96 124, 84 134, 70 132 C56 134, 44 124, 50 112 C32 108, 28 86, 42 78 C26 66, 36 48, 52 46 C44 34, 55 20, 70 18 Z"
                      fill="#4d7c0f"
                      stroke="#365314"
                      strokeWidth="3"
                    />
                    <path
                      d="M70 46 L86 42 M70 76 L94 72 M70 106 L86 104 M70 46 L54 42 M70 76 L46 72 M70 106 L54 104"
                      stroke="#a3e635"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                  </svg>
                  <span className="mt-1 text-sm font-black text-emerald-950">
                    Meşe Yaprağı (Dalgalı Kenar)
                  </span>
                </div>

                {/* Smooth Leaf */}
                <div className="flex flex-col items-center pl-4">
                  <svg viewBox="0 0 140 160" className="h-36 w-32">
                    <path
                      d="M70 148 L70 30"
                      stroke="#15803d"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                    <path
                      d="M70 26 C106 42, 112 96, 70 132 C28 96, 34 42, 70 26 Z"
                      fill="#22c55e"
                      stroke="#15803d"
                      strokeWidth="3"
                    />
                    <path
                      d="M70 58 L90 52 M70 84 L92 80 M70 58 L50 52 M70 84 L48 80"
                      stroke="#bbf7d0"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                  </svg>
                  <span className="mt-1 text-sm font-black text-emerald-950">
                    Düz Yaprak (Pürüzsüz Kenar)
                  </span>
                </div>
              </div>

              {/* 4 Inspection Trait Buttons */}
              <div className="grid w-full max-w-3xl grid-cols-2 gap-2.5 sm:grid-cols-4">
                {LEAF_TRAITS.map((trait) => (
                  <button
                    key={trait.id}
                    type="button"
                    onClick={() => {
                      setActiveTrait(trait.id);
                      playPositiveChime();
                      if (soundEnabled) speakTurkish(trait.note);
                    }}
                    className={`flex items-center justify-center gap-2 rounded-2xl border-2 px-4 py-3 text-xs font-black shadow-sm transition ${
                      activeTrait === trait.id
                        ? "border-lime-600 bg-lime-600 text-white"
                        : "border-white bg-white/95 text-slate-800 hover:border-lime-300"
                    }`}
                  >
                    <span className="text-lg">{trait.emoji}</span>
                    <span>{trait.label}</span>
                  </button>
                ))}
              </div>

              <div className="max-w-2xl rounded-2xl bg-white/95 px-5 py-3 text-center text-sm font-bold text-emerald-950 shadow-sm">
                {LEAF_TRAITS.find((t) => t.id === activeTrait)?.note}
              </div>
            </div>
          )}

          {/* SCENE 2: KİM NEREDE YAŞAR? */}
          {scene.slug === "yasam-alani" && (
            <div className="flex w-full max-w-4xl flex-col items-center gap-5">
              {/* 3 Animals */}
              <div className="grid w-full max-w-2xl grid-cols-3 gap-3">
                {HABITAT_ANIMALS.map((an) => {
                  const matched = matchedAnimals.includes(an.id);
                  const selected = selectedAnimalId === an.id && !matched;
                  return (
                    <button
                      key={an.id}
                      type="button"
                      disabled={matched}
                      onClick={() => setSelectedAnimalId(an.id)}
                      className={`flex flex-col items-center rounded-3xl border-3 bg-white/95 p-4 shadow-md transition ${
                        matched
                          ? "border-emerald-500 bg-emerald-50 opacity-80"
                          : selected
                          ? "scale-105 border-amber-400 ring-4 ring-amber-200"
                          : "border-white"
                      }`}
                    >
                      <span className="text-5xl">{an.emoji}</span>
                      <span className="mt-1.5 text-sm font-black text-slate-900">
                        {an.name}
                      </span>
                      <span className="text-[11px] font-extrabold text-emerald-700">
                        {matched ? "Yuvasında ✓" : selected ? "Seçili" : "Seç"}
                      </span>
                    </button>
                  );
                })}
              </div>

              <p className="rounded-full bg-white/90 px-4 py-1 text-xs font-black text-emerald-900 shadow-xs">
                {matchedAnimals.length === 3
                  ? "Harika! Tüm canlılar yaşam alanına yerleşti ✨"
                  : `Şimdi ${HABITAT_ANIMALS.find((a) => a.id === selectedAnimalId)?.name} için yaşam alanına dokun:`}
              </p>

              {/* 3 Habitats */}
              <div className="grid w-full max-w-3xl grid-cols-3 gap-3">
                {HABITATS.map((hab) => {
                  const occupant = HABITAT_ANIMALS.find(
                    (a) => a.targetHabitat === hab.id && matchedAnimals.includes(a.id)
                  );
                  return (
                    <button
                      key={hab.id}
                      type="button"
                      onClick={() => handleHabitatClick(hab.id)}
                      className={`flex flex-col items-center rounded-3xl border-3 bg-white/95 p-5 shadow-md transition hover:-translate-y-1 ${
                        occupant ? "border-emerald-500 bg-emerald-50/90" : "border-white"
                      }`}
                    >
                      <div className="flex items-center gap-2 text-5xl">
                        <span>{hab.emoji}</span>
                        {occupant && <span>{occupant.emoji}</span>}
                      </div>
                      <span className="mt-2 text-sm font-black text-slate-900">
                        {hab.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* SCENE 3: MEŞE AĞACI'NIN DÖRT MEVSİMİ */}
          {scene.slug === "dort-mevsim" && (
            <div className="flex w-full max-w-4xl flex-col items-center gap-5">
              {/* Dynamic Season Tree Visual */}
              <div className="flex flex-col items-center rounded-[2rem] bg-white/95 px-10 py-5 text-center shadow-xl">
                <div className="flex items-center gap-4">
                  <svg viewBox="0 0 180 180" className="h-36 w-36">
                    <rect x="78" y="108" width="24" height="62" rx="8" fill="#78350f" />
                    <circle
                      cx="90"
                      cy="74"
                      r="52"
                      fill={activeSeason.canopyColor}
                      className="transition-colors duration-500"
                    />
                    <circle
                      cx="58"
                      cy="94"
                      r="32"
                      fill={activeSeason.canopyColor}
                      className="transition-colors duration-500"
                    />
                    <circle
                      cx="122"
                      cy="94"
                      r="32"
                      fill={activeSeason.canopyColor}
                      className="transition-colors duration-500"
                    />
                  </svg>
                  <div className="flex flex-col gap-2 text-3xl">
                    {activeSeason.accents.map((a, i) => (
                      <span key={i}>{a}</span>
                    ))}
                  </div>
                </div>
                <h3 className="mt-2 text-lg font-black text-emerald-950">
                  {activeSeason.emoji} {activeSeason.name}
                </h3>
                <p className="mt-0.5 max-w-md text-xs font-bold text-slate-600">
                  {activeSeason.desc}
                </p>
              </div>

              {/* 4 Season Cards */}
              <div className="grid w-full max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
                {SEASONS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setActiveSeasonId(s.id);
                      playPositiveChime();
                      if (soundEnabled) speakTurkish(`${s.name}! ${s.desc}`);
                    }}
                    className={`flex flex-col items-center rounded-3xl border-3 bg-white/95 p-4 shadow-md transition hover:-translate-y-1 ${
                      activeSeasonId === s.id
                        ? "border-lime-600 ring-4 ring-lime-200"
                        : "border-white"
                    }`}
                  >
                    <span className="text-4xl">{s.emoji}</span>
                    <span className="mt-1.5 text-sm font-black text-slate-900">
                      {s.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* SCENE 4: ORMANIMIZI BİRLİKTE KORUYALIM! */}
          {scene.slug === "ormani-koru" && (
            <div className="flex w-full max-w-4xl flex-col items-center gap-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/95 px-5 py-2 text-xs font-black text-emerald-900 shadow-sm">
                <span>♻️ Toplanan Atıklar: {cleanedIds.length} / 3</span>
                {cleanedIds.length === 3 && <span>· Orman Tertemiz! ✨</span>}
              </div>

              <div className="grid w-full max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
                {CLEANUP_ITEMS.map((item) => {
                  const cleaned = cleanedIds.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={cleaned}
                      onClick={() => handleCleanupClick(item)}
                      className={`flex flex-col items-center rounded-3xl border-3 bg-white/95 p-5 text-center shadow-md transition ${
                        cleaned
                          ? "border-emerald-400 bg-emerald-50 opacity-60"
                          : "border-white hover:-translate-y-1 hover:border-lime-400"
                      }`}
                    >
                      <span className="text-5xl">{cleaned ? "✅" : item.emoji}</span>
                      <span className="mt-2 text-sm font-black text-slate-900">
                        {item.label}
                      </span>
                      <span className="mt-0.5 text-[11px] font-bold text-slate-500">
                        {cleaned
                          ? "Kutuya atıldı"
                          : item.isTrash
                          ? "Toplayalım mı?"
                          : "Doğada kalsın mı?"}
                      </span>
                    </button>
                  );
                })}
              </div>

              {daisyMessage && (
                <div className="rounded-2xl bg-emerald-100 px-5 py-2 text-xs font-black text-emerald-950 shadow-xs">
                  🌼 Canlı papatya doğaya aittir — onu koparmadan yerinde koruduk!
                </div>
              )}

              {cleanedIds.length === 3 && (
                <div className="w-full rounded-3xl border-2 border-amber-300 bg-amber-50 p-4 text-center shadow-md">
                  <p className="text-xs font-black uppercase tracking-wider text-amber-700">
                    ✨ Doğa Koruma Final Sorusu
                  </p>
                  <p className="mt-0.5 text-sm font-black text-slate-900">
                    &ldquo;Okulumuzun bahçesindeki ağaçları ve minik canlıları korumak için
                    bugün birlikte ne yapabiliriz?&rdquo;
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setCleanedIds([]);
                  setDaisyMessage(false);
                }}
                className="inline-flex items-center gap-1 rounded-xl bg-white/90 px-4 py-1.5 text-xs font-extrabold text-slate-600 shadow-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Tekrar Dene</span>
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
              <Volume2 className="h-4 w-4 text-lime-700" />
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
                {sceneIdx < NATURALISTIC_SCENES.length - 1
                  ? "Devam et"
                  : "Macerayı Bitir"}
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
                  <p className="mt-0.5 text-xs font-bold text-lime-700">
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
                  Öğretmen Cihazı Görünümü: Yalnızca gözlemlenen doğa merakı ve çevre
                  davranışları kaydedilir; puan düşürme veya etiketleme yapılmaz.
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
