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
import {
  POFUDUK_ADVENTURE_META,
  POFUDUK_SCENES,
  PreschoolAgeBand,
  STORY_TRAIN_CARDS,
  StoryTrainCard,
} from "@/data/pofuduk-adventure";
import {
  BaykusSvg,
  ForestBackdrop,
  InteractiveTreeSvg,
  PofudukSvg,
} from "@/components/adventure/ForestSceneArt";
import { applySessionObservation } from "@/lib/scoring-engine";
import { saveStudents } from "@/lib/storage";
import { playPositiveChime, speakTurkish, stopSpeaking } from "@/lib/speech";
import { StudentProfile } from "@/types/mese";

interface PofudukAdventureProps {
  students: StudentProfile[];
  onStudentsUpdate: (updated: StudentProfile[]) => void;
  onExit: () => void;
}

export function PofudukAdventure({
  students,
  onStudentsUpdate,
  onExit,
}: PofudukAdventureProps) {
  const [sceneIdx, setSceneIdx] = useState<number>(0);
  const [ageBand, setAgeBand] = useState<PreschoolAgeBand>("4-5");
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [showObservation, setShowObservation] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);

  // Scene 1 states
  const [showScene1Choices, setShowScene1Choices] = useState<boolean>(false);
  const [scene1Picked, setScene1Picked] = useState<string | null>(null);
  const [syllableClapActive, setSyllableClapActive] = useState<boolean>(false);

  // Scene 2 states
  const [classSentence, setClassSentence] = useState<string>("");
  const [askedOwl, setAskedOwl] = useState<boolean>(false);

  // Scene 3 states
  const [pickedTree, setPickedTree] = useState<
    "small-green" | "big-yellow" | "tall-pine" | null
  >(null);
  const [peekedBehindTree, setPeekedBehindTree] = useState<boolean>(false);

  // Scene 4 states (Story Train)
  const [trainSlots, setTrainSlots] = useState<(StoryTrainCard | null)[]>([
    null,
    null,
    null,
  ]);
  const [trainStatus, setTrainStatus] = useState<"idle" | "gentle_retry" | "complete">(
    "idle"
  );

  // Scene-Specific Teacher Observation Sheet states
  const [obsStudentIds, setObsStudentIds] = useState<string[]>([
    students[0]?.id || "ali",
  ]);
  const [obsBehaviors, setObsBehaviors] = useState<string[]>([]);

  const scene = POFUDUK_SCENES[sceneIdx];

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

  const handleReplayNarration = () => {
    speakTurkish(scene.meseNarration);
  };

  const handleSyllableClap = () => {
    setSyllableClapActive(true);
    playPositiveChime();
    speakTurkish("Ha! ... Vuç! ... Ha-vuç!");
    setTimeout(() => setSyllableClapActive(false), 1800);
  };

  const handlePlaceTrainCard = (card: StoryTrainCard) => {
    if (trainSlots.some((s) => s?.id === card.id)) return;
    const nextEmpty = trainSlots.findIndex((s) => s === null);
    if (nextEmpty === -1) return;

    const updated = [...trainSlots];
    updated[nextEmpty] = card;
    setTrainSlots(updated);
    playPositiveChime();

    if (updated.every((s) => s !== null)) {
      const isCorrectOrder = updated.every((s, idx) => s?.orderIndex === idx);
      if (isCorrectOrder) {
        setTrainStatus("complete");
        if (soundEnabled) {
          speakTurkish(
            "Harika sıraladınız! Önce Pofuduk havucunu kaybetti, sonra Baykuş'a sordu, en sonunda havucunu büyük sarı ağacın arkasında buldu!"
          );
        }
      } else {
        setTrainStatus("gentle_retry");
        if (soundEnabled) {
          speakTurkish(
            "Güzel bir deneme! İlk önce ormanda ne olmuştu, birlikte tekrar bakalım mı?"
          );
        }
      }
    }
  };

  const resetStoryTrain = () => {
    setTrainSlots([null, null, null]);
    setTrainStatus("idle");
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

  // Auto-generated human-readable evidence sentence (matching Image 12!)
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
      activityId: POFUDUK_ADVENTURE_META.id,
      activityTitle: `${POFUDUK_ADVENTURE_META.title} · Sahne ${scene.id}`,
      domain: "verbal",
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
    if (sceneIdx < POFUDUK_SCENES.length - 1) {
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

      {/* ============================================================
          MINIMAL STORY WORLD TOP BAR (matching Image 11!)
         ============================================================ */}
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
            {POFUDUK_ADVENTURE_META.title} · {scene.chapterLabel}
          </span>
        </div>

        {/* 4-Dot Scene Progress Indicator */}
        <div className="flex items-center gap-2">
          {POFUDUK_SCENES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSceneIdx(idx)}
              title={`${s.chapterLabel}: ${s.title}`}
              className={`h-3 rounded-full transition-all ${
                idx === sceneIdx
                  ? "w-8 bg-emerald-700"
                  : idx < sceneIdx
                  ? "w-3 bg-emerald-500"
                  : "w-3 bg-stone-300 hover:bg-stone-400"
              }`}
            />
          ))}
        </div>

        {/* Subtle Age Band Pill + Audio & Fullscreen */}
        <div className="flex items-center gap-2">
          <div className="hidden items-center rounded-xl bg-stone-100 p-0.5 text-[11px] font-extrabold sm:flex">
            {(["3-4", "4-5", "5-6"] as PreschoolAgeBand[]).map((band) => (
              <button
                key={band}
                type="button"
                onClick={() => setAgeBand(band)}
                className={`rounded-lg px-2.5 py-1 transition ${
                  ageBand === band
                    ? "bg-white text-emerald-900 shadow-xs"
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
            title={soundEnabled ? "Sesi kapat" : "Sesi aç"}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-stone-200 bg-white text-slate-700 hover:bg-stone-50"
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4 text-emerald-700" />
            ) : (
              <VolumeX className="h-4 w-4 text-slate-400" />
            )}
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            title="Tam ekran"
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

      {/* ============================================================
          ~80% FULL-SCREEN INTERACTIVE STORY WORLD CANVAS
         ============================================================ */}
      <main className="flex flex-1 flex-col overflow-y-auto p-3 sm:p-5">
        <ForestBackdrop>
          {/* SCENE 1: BİR ŞEY KAYBOLDU! */}
          {scene.slug === "kayip" && (
            <div className="flex w-full max-w-4xl flex-col items-center gap-5">
              <div className="flex flex-wrap items-end justify-center gap-6">
                <PofudukSvg
                  mood={scene1Picked === "havuc" ? "happy" : "sad"}
                  holdingCarrot={scene1Picked === "havuc"}
                />
                {/* Tipped picnic basket */}
                <div className="flex flex-col items-center rounded-3xl bg-white/80 px-6 py-4 shadow-md backdrop-blur">
                  <span className="text-5xl -rotate-12 inline-block">🧺</span>
                  <span className="mt-1 text-xs font-extrabold text-amber-900">
                    Sepet devrildi!
                  </span>
                </div>
              </div>

              {/* Optional visual choices toggle (wait for children's verbal answer first!) */}
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowScene1Choices((v) => !v)}
                  className="rounded-2xl bg-white/95 px-5 py-2.5 text-sm font-black text-emerald-900 shadow-md transition hover:bg-emerald-50"
                >
                  {showScene1Choices
                    ? "Görsel Seçenekleri Gizle"
                    : "🎨 3 Görsel Seçeneği Göster (İsteğe Bağlı)"}
                </button>

                <button
                  type="button"
                  onClick={handleSyllableClap}
                  className={`rounded-2xl px-5 py-2.5 text-sm font-black shadow-md transition ${
                    syllableClapActive
                      ? "scale-105 bg-amber-400 text-emerald-950"
                      : "bg-amber-100 text-amber-900 hover:bg-amber-200"
                  }`}
                >
                  👏 İsteğe Bağlı Alkış: HA - VUÇ!
                </button>
              </div>

              {showScene1Choices && (
                <div className="grid w-full max-w-2xl grid-cols-3 gap-3">
                  {[
                    { id: "elma", emoji: "🍎", label: "Elma" },
                    { id: "havuc", emoji: "🥕", label: "Havuç" },
                    { id: "mantar", emoji: "🍄", label: "Mantar" },
                  ].map((opt) => {
                    const isPicked = scene1Picked === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setScene1Picked(opt.id);
                          playPositiveChime();
                          if (opt.id === "havuc") {
                            if (soundEnabled)
                              speakTurkish(
                                "Evet! Pofuduk en sevdiği havucunu kaybetti. Hadi yakındaki Baykuş'a soralım!"
                              );
                          } else {
                            if (soundEnabled)
                              speakTurkish(
                                "Güzel bir tahmin! Peki tavşanların en çok sevdiği turuncu sebze hangisiydi?"
                              );
                          }
                        }}
                        className={`flex flex-col items-center rounded-3xl border-2 bg-white/95 p-5 shadow-md transition hover:-translate-y-1 ${
                          isPicked
                            ? opt.id === "havuc"
                              ? "border-emerald-500 ring-4 ring-emerald-200"
                              : "border-amber-400 ring-4 ring-amber-100"
                            : "border-white"
                        }`}
                      >
                        <span className="text-5xl">{opt.emoji}</span>
                        <span className="mt-2 text-base font-black text-slate-800">
                          {opt.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* SCENE 2: BAYKUŞ'A NE SORALIM? */}
          {scene.slug === "baykus" && (
            <div className="flex w-full max-w-4xl flex-col items-center gap-5">
              <div className="flex w-full flex-wrap items-center justify-around gap-4">
                <PofudukSvg mood="curious" />

                {/* Big inviting speech bubble — NO forced multiple choice! */}
                <div className="relative max-w-md flex-1 rounded-[2rem] border-2 border-emerald-200 bg-white px-7 py-6 text-center shadow-xl">
                  <div className="text-3xl font-black text-emerald-800 sm:text-4xl">
                    {classSentence.trim() ? `"${classSentence.trim()}"` : "...?"}
                  </div>
                  <p className="mt-1.5 text-sm font-bold text-slate-500">
                    {classSentence.trim()
                      ? "Harika bir cümle kurdunuz!"
                      : "Pofuduk, Baykuş'a ne söylemeli?"}
                  </p>
                </div>

                <BaykusSvg />
              </div>

              {/* Optional sentence input for teacher (never mandatory!) */}
              <div className="w-full max-w-2xl rounded-3xl bg-white/90 p-4 shadow-md backdrop-blur">
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    value={classSentence}
                    onChange={(e) => setClassSentence(e.target.value)}
                    placeholder="İsteğe bağlı: Çocukların kurduğu cümleyi tahtaya yazabilirsiniz..."
                    className="h-11 flex-1 rounded-2xl border border-stone-200 bg-stone-50 px-4 text-sm font-semibold text-slate-800 outline-none focus:border-emerald-500 focus:bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setAskedOwl(true);
                      playPositiveChime();
                      if (soundEnabled) {
                        speakTurkish(
                          "Harika sordunuz! Baykuş gülümsedi ve 'Büyük, sarı yapraklı ağacın arkasına bakın!' dedi."
                        );
                      }
                      setTimeout(() => setSceneIdx(2), 2600);
                    }}
                    className="inline-flex h-11 items-center justify-center gap-1.5 rounded-2xl bg-emerald-800 px-6 text-sm font-black text-white shadow-sm transition hover:bg-emerald-900"
                  >
                    <span>{askedOwl ? "Baykuş yanıtlıyor..." : "Baykuş'a soralım"}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* SCENE 3: İPUCUNUN PEŞİNDE (3 INTERACTIVE TREES) */}
          {scene.slug === "ipucu" && (
            <div className="flex w-full max-w-4xl flex-col items-center gap-5">
              {/* Baykuş Clue Banner */}
              <div className="flex flex-wrap items-center justify-center gap-3 rounded-3xl bg-white/95 px-6 py-3.5 shadow-md">
                <span className="text-3xl">🦉</span>
                <p className="text-base font-black text-emerald-950 sm:text-lg">
                  Baykuş&apos;un İpucu:{" "}
                  <span className="text-amber-700">
                    &ldquo;Büyük, sarı yapraklı ağacın arkasına bakın!&rdquo;
                  </span>
                </p>
              </div>

              {/* 3 Illustrated Clickable Trees */}
              <div className="grid w-full grid-cols-3 gap-4">
                {(
                  [
                    { id: "small-green", label: "Küçük yeşil" },
                    { id: "big-yellow", label: "Büyük sarı" },
                    { id: "tall-pine", label: "Uzun çam" },
                  ] as const
                ).map((tree) => {
                  const isSelected = pickedTree === tree.id;
                  const showCarrot =
                    peekedBehindTree &&
                    pickedTree === "big-yellow" &&
                    tree.id === "big-yellow";
                  return (
                    <button
                      key={tree.id}
                      type="button"
                      onClick={() => {
                        setPickedTree(tree.id);
                        setPeekedBehindTree(false);
                      }}
                      className={`flex flex-col items-center rounded-[2rem] border-3 bg-white/92 p-4 shadow-md transition-all hover:-translate-y-1 ${
                        isSelected
                          ? "scale-[1.03] border-amber-400 ring-4 ring-amber-200/70"
                          : "border-white/80"
                      }`}
                    >
                      <InteractiveTreeSvg
                        variant={tree.id}
                        revealedCarrot={showCarrot}
                      />
                      <span className="mt-2 text-sm font-black text-slate-800 sm:text-base">
                        {tree.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Peek behind tree action */}
              <div className="flex flex-col items-center gap-2">
                <button
                  type="button"
                  disabled={!pickedTree}
                  onClick={() => {
                    setPeekedBehindTree(true);
                    playPositiveChime();
                    if (pickedTree === "big-yellow") {
                      if (soundEnabled)
                        speakTurkish(
                          "Yaşasın! Havuç büyük sarı yapraklı ağacın arkasındaymış!"
                        );
                    } else {
                      if (soundEnabled)
                        speakTurkish(
                          "Hımm, burada sadece yapraklar var. Baykuş'un ipucunu tekrar hatırlayalım: Büyük ve sarı yapraklı ağaç hangisi?"
                        );
                    }
                  }}
                  className="rounded-2xl bg-emerald-800 px-8 py-3 text-base font-black text-white shadow-lg transition hover:bg-emerald-900 disabled:opacity-40"
                >
                  🔍 Ağacın arkasına bakalım
                </button>

                {peekedBehindTree && pickedTree === "big-yellow" && (
                  <div className="inline-flex items-center gap-2 rounded-2xl bg-amber-100 px-4 py-2 text-sm font-black text-amber-950 shadow-xs">
                    <Sparkles className="h-4 w-4 text-amber-600" />
                    <span>Harika! Pofuduk&apos;un havucunu buldunuz!</span>
                  </div>
                )}

                {peekedBehindTree && pickedTree && pickedTree !== "big-yellow" && (
                  <div className="rounded-2xl bg-white/95 px-4 py-2 text-xs font-extrabold text-slate-700 shadow-xs">
                    Burada sadece yapraklar var 🍃 — İpucunu hatırlayalım: Hem{" "}
                    <strong>büyük</strong> hem <strong>sarı yapraklı</strong> ağaç hangisi?
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SCENE 4: BİZİM HİKÂYEMİZ — HİKÂYE TRENİ + YARATICI SON */}
          {scene.slug === "hikaye-treni" && (
            <div className="flex w-full max-w-4xl flex-col items-center gap-4">
              <div className="flex items-center gap-4">
                <PofudukSvg mood="happy" holdingCarrot className="h-32 w-28" />
                <div className="rounded-3xl bg-white/95 px-5 py-3 shadow-md">
                  <h2 className="text-lg font-black text-emerald-950">
                    🚂 Hikâye Treni — Olayları Sırayla Dizelim!
                  </h2>
                  <p className="text-xs font-bold text-slate-500">
                    Aşağıdaki kartlara sırayla dokunarak trene yerleştirin.
                  </p>
                </div>
              </div>

              {/* 3 Train Slots */}
              <div className="grid w-full grid-cols-3 gap-3">
                {["Önce", "Sonra", "En sonunda"].map((slotLabel, idx) => {
                  const placed = trainSlots[idx];
                  return (
                    <div
                      key={slotLabel}
                      className={`flex min-h-[112px] flex-col items-center justify-center rounded-3xl border-2 p-3 text-center shadow-sm transition ${
                        placed
                          ? trainStatus === "complete"
                            ? "border-emerald-500 bg-emerald-50"
                            : "border-amber-300 bg-white"
                          : "border-dashed border-emerald-700/40 bg-white/80"
                      }`}
                    >
                      <span className="text-[11px] font-black uppercase tracking-wider text-emerald-700">
                        {slotLabel}
                      </span>
                      {placed ? (
                        <>
                          <span className="mt-1 text-3xl">{placed.emoji}</span>
                          <p className="mt-1 text-xs font-extrabold text-slate-800">
                            {placed.text}
                          </p>
                        </>
                      ) : (
                        <span className="mt-2 text-2xl font-black text-slate-300">
                          ?
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Shuffled Event Cards */}
              <div className="w-full space-y-2">
                {STORY_TRAIN_CARDS.map((card) => {
                  const alreadyUsed = trainSlots.some((s) => s?.id === card.id);
                  return (
                    <button
                      key={card.id}
                      type="button"
                      disabled={alreadyUsed}
                      onClick={() => handlePlaceTrainCard(card)}
                      className={`flex w-full items-center justify-between rounded-2xl border px-5 py-3 text-left text-sm font-extrabold shadow-xs transition ${
                        alreadyUsed
                          ? "border-stone-200 bg-white/40 text-slate-400 line-through"
                          : "border-white bg-white/95 text-slate-800 hover:border-emerald-400 hover:bg-emerald-50"
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <span className="text-2xl">{card.emoji}</span>
                        <span>{card.text}</span>
                      </span>
                      <span className="text-xs font-black text-emerald-700">
                        {alreadyUsed ? "Yerleşti ✓" : "+ Trene Ekle"}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Creative Open-Ended Finale */}
              {trainStatus === "complete" && (
                <div className="w-full rounded-3xl border-2 border-amber-300 bg-amber-50 p-4 text-center shadow-md">
                  <p className="text-xs font-black uppercase tracking-wider text-amber-700">
                    ✨ Yaratıcı Final Sorusu (Doğru-Yanlış Yoktur!)
                  </p>
                  <p className="mt-1 text-base font-black text-slate-900">
                    &ldquo;Pofuduk havucunu bulamasaydı hikâyemiz nasıl devam ederdi?&rdquo;
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={resetStoryTrain}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/90 px-4 py-1.5 text-xs font-extrabold text-slate-600 shadow-xs hover:bg-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Yeniden sırala</span>
              </button>
            </div>
          )}
        </ForestBackdrop>

        {/* Expandable Hint & Age Adaptation Strip (only when teacher clicks İpucu) */}
        {showHint && (
          <div className="mt-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-3.5 text-xs shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="max-w-3xl space-y-1">
                <p className="font-black text-amber-900">
                  💡 İpucu & Öğretmen Rehberi ({scene.ageGuides[ageBand].promptLabel}):
                </p>
                <p className="font-semibold text-slate-700">{scene.hintText}</p>
                <p className="text-slate-600">
                  <strong>Diyaloglu Okuma Notu:</strong> {scene.teacherPromptHint}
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

      {/* ============================================================
          MINIMAL BOTTOM TEACHER CONTROL BAR (matching Image 11!)
         ============================================================ */}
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
              onClick={handleReplayNarration}
              className="flex items-center justify-center gap-2 rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm font-extrabold text-slate-700 shadow-xs transition hover:bg-stone-50"
            >
              <Volume2 className="h-4 w-4 text-emerald-700" />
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
                {sceneIdx < POFUDUK_SCENES.length - 1 ? "Devam et" : "Macerayı Bitir"}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </footer>

      {/* ============================================================
          SCENE-SPECIFIC TEACHER OBSERVATION SHEET (matching Image 12!)
         ============================================================ */}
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
                  <p className="mt-0.5 text-xs font-bold text-emerald-700">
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

              {/* Privacy Note */}
              <div className="flex items-start gap-2 rounded-2xl bg-emerald-50 p-3 text-[11px] font-bold text-emerald-900">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                <span>
                  Öğretmen Cihazı Görünümü: Gerçek sınıfta öğrenci isimleri tahtada değil
                  yalnızca öğretmenin tabletinde görünür. Puan düşürme veya etiketleme
                  yapılmaz.
                </span>
              </div>

              {/* Student selector */}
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

              {/* Scene-specific concrete observable behaviors */}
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

              {/* Live auto-generated evidence record */}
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
