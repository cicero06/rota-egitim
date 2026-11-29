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
  ShieldCheck,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { PreschoolAgeBand } from "@/data/pofuduk-adventure";
import {
  INTRAPERSONAL_ADVENTURE_META,
  INTRAPERSONAL_SCENES,
} from "@/data/intrapersonal-adventure";
import { ForestBackdrop } from "@/components/adventure/ForestSceneArt";
import { applySessionObservation } from "@/lib/scoring-engine";
import { saveStudents } from "@/lib/storage";
import { playPositiveChime, speakTurkish, stopSpeaking } from "@/lib/speech";
import { StudentProfile } from "@/types/mese";

interface IntrapersonalAdventureProps {
  students: StudentProfile[];
  onStudentsUpdate: (updated: StudentProfile[]) => void;
  onExit: () => void;
}

const WEATHER_MOODS = [
  {
    id: "sunny",
    emoji: "☀️",
    label: "Güneşli",
    desc: "Mutlu ve enerjik",
    msg: "İçinde güneş açmış! Bu güzel enerjiyi bugün hangi oyunda kullanmak istersin?",
  },
  {
    id: "cloudy",
    emoji: "⛅",
    label: "Parçalı Bulutlu",
    desc: "Sakin ve düşünceli",
    msg: "Sakin ve düşünceli bir hava! Böyle günlerde dinlenmek ve hayal kurmak çok güzeldir.",
  },
  {
    id: "rainy",
    emoji: "🌧️",
    label: "Yağmurlu",
    desc: "Biraz üzgün veya yorgun",
    msg: "Yağmurlu hissetmek de çok doğal. Tıpkı yağmurdan sonra güneş açtığı gibi, yanında arkadaşların ve öğretmenin var.",
  },
  {
    id: "windy",
    emoji: "🌬️",
    label: "Rüzgârlı",
    desc: "Heyecanlı veya kızgın",
    msg: "İçinde rüzgârlar esiyor olabilir! Bunu fark edebilmen çok güçlü bir adım.",
  },
];

const CLASS_CORNERS = [
  { id: "books", emoji: "📖", title: "Kitap & Masal Köşesi", color: "bg-blue-50 border-blue-200" },
  { id: "art", emoji: "🎨", title: "Boyama & Sanat Köşesi", color: "bg-pink-50 border-pink-200" },
  { id: "nature", emoji: "🌿", title: "Doğa & Keşif Köşesi", color: "bg-emerald-50 border-emerald-200" },
];

const CALM_TOOLS = [
  { id: "breathe", emoji: "🌸", title: "Çiçek Nefesi", desc: "Burnundan kokla, yavaşça üfle!" },
  { id: "water", emoji: "💧", title: "Su & Kısa Mola", desc: "Bir yudum su içip dinlen!" },
  { id: "talk", emoji: "🤗", title: "Güvenli Birine Anlat", desc: "Hissini öğretmeninle paylaş!" },
  { id: "draw", emoji: "🎨", title: "Rengini Çiz", desc: "Hissettiğin rengi kağıda dök!" },
];

export function IntrapersonalAdventure({
  students,
  onStudentsUpdate,
  onExit,
}: IntrapersonalAdventureProps) {
  const [sceneIdx, setSceneIdx] = useState<number>(0);
  const [ageBand, setAgeBand] = useState<PreschoolAgeBand>("4-5");
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [showObservation, setShowObservation] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);

  // Scene 1: Inner Weather
  const [pickedWeather, setPickedWeather] = useState<string | null>(null);

  // Scene 2: Corner Choice & Personal Reason
  const [pickedCorner, setPickedCorner] = useState<string | null>(null);
  const [cornerReason, setCornerReason] = useState<string>("");

  // Scene 3: Calming Backpack + Guided Flower Breath
  const [pickedCalmTool, setPickedCalmTool] = useState<string | null>(null);
  const [breathPhase, setBreathPhase] = useState<"idle" | "inhale" | "exhale">("idle");

  // Scene 4: Pride Tree Stars
  const [selectedPrompt, setSelectedPrompt] = useState<number>(0);
  const [prideStars, setPrideStars] = useState<number>(1);

  // Scene-Specific Teacher Observation Sheet
  const [obsStudentIds, setObsStudentIds] = useState<string[]>([
    students[0]?.id || "ali",
  ]);
  const [obsBehaviors, setObsBehaviors] = useState<string[]>([]);

  const scene = INTRAPERSONAL_SCENES[sceneIdx];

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

  const startFlowerBreath = () => {
    setPickedCalmTool("breathe");
    setBreathPhase("inhale");
    playPositiveChime();
    if (soundEnabled) speakTurkish("Burnumuzdan çiçek koklar gibi derin nefes alalım...");
    setTimeout(() => {
      setBreathPhase("exhale");
      if (soundEnabled) speakTurkish("Şimdi mumu üfler gibi yavaşça verelim...");
    }, 3000);
    setTimeout(() => {
      setBreathPhase("idle");
      playPositiveChime();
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
      activityId: INTRAPERSONAL_ADVENTURE_META.id,
      activityTitle: `${INTRAPERSONAL_ADVENTURE_META.title} · Sahne ${scene.id}`,
      domain: "intrapersonal",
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
    if (sceneIdx < INTRAPERSONAL_SCENES.length - 1) {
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
            {INTRAPERSONAL_ADVENTURE_META.title} · {scene.chapterLabel}
          </span>
        </div>

        {/* 4-Dot Progress Indicator */}
        <div className="flex items-center gap-2">
          {INTRAPERSONAL_SCENES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSceneIdx(idx)}
              title={`${s.chapterLabel}: ${s.title}`}
              className={`h-3 rounded-full transition-all ${
                idx === sceneIdx
                  ? "w-8 bg-purple-600"
                  : idx < sceneIdx
                  ? "w-3 bg-purple-400"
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
                    ? "bg-white text-purple-900 shadow-xs"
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
              <Volume2 className="h-4 w-4 text-purple-600" />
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
          {/* SCENE 1: BUGÜN İÇİMDEKİ HAVA NASIL? */}
          {scene.slug === "ic-hava" && (
            <div className="flex w-full max-w-4xl flex-col items-center gap-5">
              <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-4">
                {WEATHER_MOODS.map((w) => {
                  const selected = pickedWeather === w.id;
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => {
                        setPickedWeather(w.id);
                        playPositiveChime();
                        if (soundEnabled) speakTurkish(w.msg);
                      }}
                      className={`flex flex-col items-center rounded-3xl border-3 bg-white/95 p-5 text-center shadow-md transition hover:-translate-y-1 ${
                        selected
                          ? "border-purple-500 ring-4 ring-purple-200"
                          : "border-white"
                      }`}
                    >
                      <span className="text-5xl">{w.emoji}</span>
                      <span className="mt-2 text-base font-black text-slate-900">
                        {w.label}
                      </span>
                      <span className="mt-0.5 text-xs font-semibold text-slate-500">
                        {w.desc}
                      </span>
                    </button>
                  );
                })}
              </div>

              {pickedWeather && (
                <div className="max-w-2xl rounded-3xl bg-white/95 px-6 py-4 text-center shadow-md">
                  <p className="text-sm font-black text-purple-900">
                    {WEATHER_MOODS.find((w) => w.id === pickedWeather)?.msg}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* SCENE 2: BUGÜN HANGİ KÖŞEYİ SEÇERDİN? */}
          {scene.slug === "kose-secimi" && (
            <div className="flex w-full max-w-4xl flex-col items-center gap-5">
              <div className="grid w-full max-w-3xl gap-3 sm:grid-cols-3">
                {CLASS_CORNERS.map((c) => {
                  const selected = pickedCorner === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        setPickedCorner(c.id);
                        playPositiveChime();
                        if (soundEnabled) {
                          speakTurkish(
                            `${c.title} harika bir seçim! Bugün bu köşeyi seçmenin senin için nedeni neydi?`
                          );
                        }
                      }}
                      className={`flex flex-col items-center rounded-3xl border-3 bg-white/95 p-5 text-center shadow-md transition hover:-translate-y-1 ${
                        selected
                          ? "border-purple-500 ring-4 ring-purple-200"
                          : "border-white"
                      }`}
                    >
                      <span className="text-5xl">{c.emoji}</span>
                      <span className="mt-2 text-sm font-black text-slate-900">
                        {c.title}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="w-full max-w-2xl rounded-3xl bg-white/95 p-5 text-center shadow-lg">
                <div className="text-3xl">💭 🌱</div>
                <p className="mt-1 text-base font-black text-purple-950">
                  &ldquo;Bugün bu köşeyi seçmenin senin için nedeni neydi?&rdquo;
                </p>
                <input
                  type="text"
                  value={cornerReason}
                  onChange={(e) => setCornerReason(e.target.value)}
                  placeholder="İsteğe bağlı: Öğrencinin kendi seçim gerekçesini not alabilirsiniz..."
                  className="mt-3 h-11 w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 text-sm font-semibold text-slate-800 outline-none focus:border-purple-500 focus:bg-white"
                />
              </div>
            </div>
          )}

          {/* SCENE 3: SAKİNLEŞME ÇANTAM & ÇİÇEK NEFESİ */}
          {scene.slug === "sakinlesme-cantasi" && (
            <div className="flex w-full max-w-4xl flex-col items-center gap-5">
              {/* Guided Breathing Circle */}
              <div className="flex flex-col items-center justify-center rounded-[2rem] bg-white/95 px-8 py-5 text-center shadow-lg">
                <div
                  className={`flex h-28 w-28 items-center justify-center rounded-full border-4 border-purple-300 bg-purple-50 text-5xl transition-all duration-[3000ms] ${
                    breathPhase === "inhale"
                      ? "scale-125 bg-emerald-100 border-emerald-400"
                      : breathPhase === "exhale"
                      ? "scale-90 bg-sky-100 border-sky-400"
                      : "scale-100"
                  }`}
                >
                  🌸
                </div>
                <p className="mt-3 text-base font-black text-slate-900">
                  {breathPhase === "inhale"
                    ? "Burnundan çiçek koklar gibi derin nefes al..."
                    : breathPhase === "exhale"
                    ? "Şimdi mumu üfler gibi yavaşça ver..."
                    : "Sakinleşme araçlarından birini seç veya Çiçek Nefesi'ni dene!"}
                </p>
              </div>

              <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-4">
                {CALM_TOOLS.map((tool) => (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => {
                      if (tool.id === "breathe") {
                        startFlowerBreath();
                      } else {
                        setPickedCalmTool(tool.id);
                        playPositiveChime();
                        if (soundEnabled)
                          speakTurkish(`${tool.title}: ${tool.desc}`);
                      }
                    }}
                    className={`flex flex-col items-center rounded-3xl border-3 bg-white/95 p-4 text-center shadow-md transition hover:-translate-y-1 ${
                      pickedCalmTool === tool.id
                        ? "border-purple-500 ring-4 ring-purple-200"
                        : "border-white"
                    }`}
                  >
                    <span className="text-4xl">{tool.emoji}</span>
                    <span className="mt-2 text-sm font-black text-slate-900">
                      {tool.title}
                    </span>
                    <span className="mt-0.5 text-[11px] font-semibold text-slate-500">
                      {tool.desc}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* SCENE 4: KENDİMLE GURUR DUYDUĞUM AN */}
          {scene.slug === "gurur-agaci" && (
            <div className="flex w-full max-w-4xl flex-col items-center gap-4">
              {/* Growing Pride Tree */}
              <div className="flex flex-col items-center rounded-[2rem] bg-white/95 px-8 py-5 text-center shadow-lg">
                <div className="text-6xl">🌳</div>
                <div className="mt-2 flex flex-wrap justify-center gap-1.5 text-2xl">
                  {Array.from({ length: prideStars }).map((_, i) => (
                    <span key={i}>⭐</span>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPrideStars((n) => Math.min(12, n + 1));
                    playPositiveChime();
                  }}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-2xl bg-purple-700 px-5 py-2 text-xs font-black text-white shadow-sm hover:bg-purple-800"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>+ Paylaşım İçin Ağaca Yıldız Ekle ({prideStars})</span>
                </button>
              </div>

              {/* 3 Reflection Starters */}
              <div className="grid w-full max-w-3xl gap-3 sm:grid-cols-3">
                {[
                  { emoji: "🌟", text: "Bugün tek başıma denediğim bir şey..." },
                  { emoji: "💪", text: "Başta zorlandım ama vazgeçmedim..." },
                  { emoji: "💛", text: "Kendimde en sevdiğim özelliğim..." },
                ].map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setSelectedPrompt(idx);
                      playPositiveChime();
                      if (soundEnabled) speakTurkish(item.text);
                    }}
                    className={`flex flex-col items-center rounded-3xl border-3 bg-white/95 p-4 text-center shadow-md transition ${
                      selectedPrompt === idx
                        ? "border-purple-500 ring-4 ring-purple-200"
                        : "border-white"
                    }`}
                  >
                    <span className="text-4xl">{item.emoji}</span>
                    <span className="mt-2 text-xs font-black text-slate-800">
                      {item.text}
                    </span>
                  </button>
                ))}
              </div>

              <div className="w-full rounded-3xl border-2 border-amber-300 bg-amber-50 p-3.5 text-center shadow-md">
                <p className="text-xs font-black uppercase tracking-wider text-amber-700">
                  ✨ Cesaret & Büyüme Sorusu (Doğru-Yanlış Yoktur!)
                </p>
                <p className="mt-0.5 text-sm font-black text-slate-900">
                  &ldquo;Yarın yeni bir şey denerken kendine cesaret vermek için ne
                  söylerdin?&rdquo;
                </p>
              </div>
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
              <Volume2 className="h-4 w-4 text-purple-600" />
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
                {sceneIdx < INTRAPERSONAL_SCENES.length - 1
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
                  <p className="mt-0.5 text-xs font-bold text-purple-700">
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
                  Öğretmen Cihazı Görünümü: Duygu paylaşımları kesinlikle yargılanmaz;
                  yalnızca gözlemlenen öz farkındalık adımları kaydedilir.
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
