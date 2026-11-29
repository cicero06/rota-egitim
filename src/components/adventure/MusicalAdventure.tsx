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
  Music,
  Play,
  ShieldCheck,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { PreschoolAgeBand } from "@/data/pofuduk-adventure";
import { MUSICAL_ADVENTURE_META, MUSICAL_SCENES } from "@/data/musical-adventure";
import { ForestBackdrop } from "@/components/adventure/ForestSceneArt";
import { applySessionObservation } from "@/lib/scoring-engine";
import { saveStudents } from "@/lib/storage";
import {
  BeatSoundType,
  playBeatSound,
  playPitchTone,
  playPositiveChime,
  speakTurkish,
  stopSpeaking,
} from "@/lib/speech";
import { StudentProfile } from "@/types/mese";

interface MusicalAdventureProps {
  students: StudentProfile[];
  onStudentsUpdate: (updated: StudentProfile[]) => void;
  onExit: () => void;
}

const ECHO_PATTERNS: { id: string; title: string; beats: BeatSoundType[] }[] = [
  { id: "p1", title: "1. Kalıp: Alkış – Alkış – Damla", beats: ["clap", "clap", "drop"] },
  { id: "p2", title: "2. Kalıp: Davul – Alkış – Davul – Alkış", beats: ["drum", "clap", "drum", "clap"] },
  { id: "p3", title: "3. Kalıp: Alkış – Sessiz – Alkış – Damla", beats: ["clap", "rest", "clap", "drop"] },
];

const BEAT_META: Record<BeatSoundType, { emoji: string; label: string; bg: string }> = {
  clap: { emoji: "👏", label: "Alkış", bg: "bg-amber-100 text-amber-900" },
  drum: { emoji: "🥁", label: "Davul", bg: "bg-orange-100 text-orange-900" },
  drop: { emoji: "💧", label: "Damla", bg: "bg-sky-100 text-sky-900" },
  rest: { emoji: "🤫", label: "Sessiz", bg: "bg-slate-100 text-slate-600" },
};

const BEAT_CYCLE: BeatSoundType[] = ["clap", "drum", "drop", "rest"];

export function MusicalAdventure({
  students,
  onStudentsUpdate,
  onExit,
}: MusicalAdventureProps) {
  const [sceneIdx, setSceneIdx] = useState<number>(0);
  const [ageBand, setAgeBand] = useState<PreschoolAgeBand>("4-5");
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [showObservation, setShowObservation] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);

  // Scene 1: Rain Tempo
  const [activeTempo, setActiveTempo] = useState<"slow" | "medium" | "fast" | null>(null);

  // Scene 2: High/Mid/Low Pitch Guessing
  const [mysteryPitch, setMysteryPitch] = useState<"high" | "mid" | "low" | null>(null);
  const [pitchGuess, setPitchGuess] = useState<"high" | "mid" | "low" | null>(null);

  // Scene 3: Rhythm Echo
  const [selectedPatternIdx, setSelectedPatternIdx] = useState<number>(0);
  const [playingEchoBeat, setPlayingEchoBeat] = useState<number | null>(null);

  // Scene 4: 4-Beat Class Composer
  const [composerBeats, setComposerBeats] = useState<BeatSoundType[]>([
    "clap",
    "drop",
    "drum",
    "clap",
  ]);
  const [playingComposeBeat, setPlayingComposeBeat] = useState<number | null>(null);
  const [hasPlayedCompose, setHasPlayedCompose] = useState<boolean>(false);

  // Scene-Specific Teacher Observation Sheet
  const [obsStudentIds, setObsStudentIds] = useState<string[]>([
    students[0]?.id || "ali",
  ]);
  const [obsBehaviors, setObsBehaviors] = useState<string[]>([]);

  const scene = MUSICAL_SCENES[sceneIdx];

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

  const playRainTempo = (mode: "slow" | "medium" | "fast") => {
    setActiveTempo(mode);
    const interval = mode === "slow" ? 720 : mode === "medium" ? 420 : 210;
    const count = mode === "slow" ? 4 : mode === "medium" ? 6 : 8;
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        playBeatSound(i % 2 === 0 ? "drop" : "clap");
      }, i * interval);
    }
  };

  const triggerMysteryPitch = () => {
    const order: ("high" | "mid" | "low")[] = ["high", "low", "mid"];
    const next =
      mysteryPitch === null
        ? "high"
        : order[(order.indexOf(mysteryPitch) + 1) % order.length];
    setMysteryPitch(next);
    setPitchGuess(null);
    playPitchTone(next);
  };

  const handlePitchGuess = (guess: "high" | "mid" | "low") => {
    setPitchGuess(guess);
    playPitchTone(guess);
    if (!mysteryPitch) return;
    if (guess === mysteryPitch) {
      if (soundEnabled) {
        const label =
          guess === "high"
            ? "Minik kuşun ince sesi!"
            : guess === "mid"
            ? "Kurbağanın orta sesi!"
            : "Büyük ayının kalın sesi!";
        speakTurkish(`Harika kulak! Doğru bildin: ${label}`);
      }
    } else if (soundEnabled) {
      speakTurkish("Güzel deneme! Gizemli sesi bir kez daha dinleyip karşılaştıralım!");
    }
  };

  const playEchoPattern = (patternIdx: number) => {
    const pattern = ECHO_PATTERNS[patternIdx];
    pattern.beats.forEach((b, idx) => {
      setTimeout(() => {
        setPlayingEchoBeat(idx);
        playBeatSound(b);
      }, idx * 520);
    });
    setTimeout(() => {
      setPlayingEchoBeat(null);
    }, pattern.beats.length * 520 + 250);
  };

  const cycleComposerBeat = (idx: number) => {
    setComposerBeats((prev) => {
      const next = [...prev];
      const nextSound =
        BEAT_CYCLE[(BEAT_CYCLE.indexOf(next[idx]) + 1) % BEAT_CYCLE.length];
      next[idx] = nextSound;
      playBeatSound(nextSound);
      return next;
    });
  };

  const playComposedSong = () => {
    setHasPlayedCompose(true);
    // Play 2 full bars (8 steps)
    for (let bar = 0; bar < 2; bar++) {
      composerBeats.forEach((b, idx) => {
        const step = bar * 4 + idx;
        setTimeout(() => {
          setPlayingComposeBeat(idx);
          playBeatSound(b);
        }, step * 440);
      });
    }
    setTimeout(() => {
      setPlayingComposeBeat(null);
    }, 8 * 440 + 200);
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
      activityId: MUSICAL_ADVENTURE_META.id,
      activityTitle: `${MUSICAL_ADVENTURE_META.title} · Sahne ${scene.id}`,
      domain: "musical",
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
    if (sceneIdx < MUSICAL_SCENES.length - 1) {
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
            {MUSICAL_ADVENTURE_META.title} · {scene.chapterLabel}
          </span>
        </div>

        {/* 4-Dot Progress Indicator */}
        <div className="flex items-center gap-2">
          {MUSICAL_SCENES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSceneIdx(idx)}
              title={`${s.chapterLabel}: ${s.title}`}
              className={`h-3 rounded-full transition-all ${
                idx === sceneIdx
                  ? "w-8 bg-teal-600"
                  : idx < sceneIdx
                  ? "w-3 bg-teal-400"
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
                    ? "bg-white text-teal-900 shadow-xs"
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
              <Volume2 className="h-4 w-4 text-teal-600" />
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
          {/* SCENE 1: YAĞMURUN HIZI (TEMPO) */}
          {scene.slug === "yagmur-temposu" && (
            <div className="flex w-full max-w-4xl flex-col items-center gap-5">
              <div className="rounded-[2rem] bg-white/95 px-8 py-5 text-center shadow-lg">
                <div className="text-6xl">
                  {activeTempo === "fast" ? "⛈️" : activeTempo === "medium" ? "🌧️" : "🌦️"}
                </div>
                <p className="mt-2 text-lg font-black text-slate-900">
                  {activeTempo === "slow"
                    ? "Çiseleyen Yağmur (Yavaş) — Tek parmakla yavaşça vur!"
                    : activeTempo === "medium"
                    ? "Neşeli Yağmur (Orta) — Dizlerimize düzenli vuralım!"
                    : activeTempo === "fast"
                    ? "Sağanak Yağmur (Hızlı) — İki elle hızlıca yağdır!"
                    : "Bir yağmur hızı seç, sesi dinle ve tüm sınıfla eşlik et!"}
                </p>
              </div>

              <div className="grid w-full max-w-3xl grid-cols-3 gap-3">
                {[
                  { id: "slow" as const, emoji: "💧", title: "Yavaş", desc: "Çiseleyen yağmur" },
                  { id: "medium" as const, emoji: "🌧️", title: "Orta", desc: "Neşeli yağmur" },
                  { id: "fast" as const, emoji: "⛈️", title: "Hızlı", desc: "Sağanak yağmur" },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => playRainTempo(t.id)}
                    className={`flex flex-col items-center rounded-3xl border-3 bg-white/95 p-5 shadow-md transition hover:-translate-y-1 ${
                      activeTempo === t.id
                        ? "border-teal-500 ring-4 ring-teal-200"
                        : "border-white"
                    }`}
                  >
                    <span className="text-5xl">{t.emoji}</span>
                    <span className="mt-2 text-base font-black text-slate-900">
                      {t.title}
                    </span>
                    <span className="text-xs font-bold text-slate-500">{t.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* SCENE 2: İNCE SES Mİ, KALIN SES Mİ? */}
          {scene.slug === "ince-kalin" && (
            <div className="flex w-full max-w-4xl flex-col items-center gap-5">
              <button
                type="button"
                onClick={triggerMysteryPitch}
                className="inline-flex items-center gap-3 rounded-3xl bg-teal-700 px-8 py-4 text-base font-black text-white shadow-xl transition hover:scale-[1.02] hover:bg-teal-800"
              >
                <Music className="h-6 w-6" />
                <span>
                  {mysteryPitch ? "🎵 Yeni Gizemli Ses Çal!" : "🎵 Gizemli Sesi Çal!"}
                </span>
              </button>

              {mysteryPitch && (
                <p className="rounded-full bg-white/90 px-4 py-1.5 text-xs font-black text-teal-900 shadow-xs">
                  Ses çaldı! Sence bu hangi orman dostumuzun sesi?
                </p>
              )}

              <div className="grid w-full max-w-3xl grid-cols-3 gap-3">
                {[
                  { id: "high" as const, emoji: "🐦", name: "Minik Kuş", tone: "İnce (Tiz) Ses" },
                  { id: "mid" as const, emoji: "🐸", name: "Kurbağa", tone: "Orta Ses" },
                  { id: "low" as const, emoji: "🐻", name: "Büyük Ayı", tone: "Kalın (Pes) Ses" },
                ].map((item) => {
                  const isPicked = pitchGuess === item.id;
                  const isMatch = mysteryPitch === item.id && isPicked;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handlePitchGuess(item.id)}
                      className={`flex flex-col items-center rounded-3xl border-3 bg-white/95 p-5 shadow-md transition hover:-translate-y-1 ${
                        isMatch
                          ? "border-emerald-500 ring-4 ring-emerald-200"
                          : isPicked
                          ? "border-amber-400 ring-4 ring-amber-100"
                          : "border-white"
                      }`}
                    >
                      <span className="text-5xl">{item.emoji}</span>
                      <span className="mt-2 text-base font-black text-slate-900">
                        {item.name}
                      </span>
                      <span className="text-xs font-bold text-slate-500">{item.tone}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* SCENE 3: YANKI DERESİ RİTİMLERİ */}
          {scene.slug === "ritim-yankisi" && (
            <div className="flex w-full max-w-4xl flex-col items-center gap-5">
              {/* Pattern selector */}
              <div className="flex flex-wrap justify-center gap-2">
                {ECHO_PATTERNS.map((pat, idx) => (
                  <button
                    key={pat.id}
                    type="button"
                    onClick={() => setSelectedPatternIdx(idx)}
                    className={`rounded-2xl border-2 px-4 py-2 text-xs font-black transition ${
                      selectedPatternIdx === idx
                        ? "border-teal-600 bg-teal-700 text-white shadow-md"
                        : "border-white bg-white/95 text-slate-700"
                    }`}
                  >
                    {pat.title}
                  </button>
                ))}
              </div>

              {/* Light-up Beat Visualizer */}
              <div className="flex flex-wrap items-center justify-center gap-4 rounded-[2rem] bg-white/95 p-6 shadow-xl">
                {ECHO_PATTERNS[selectedPatternIdx].beats.map((b, idx) => {
                  const m = BEAT_META[b];
                  const lit = playingEchoBeat === idx;
                  return (
                    <div
                      key={idx}
                      className={`flex h-24 w-24 flex-col items-center justify-center rounded-3xl border-3 transition-all ${
                        lit
                          ? "scale-110 border-amber-400 bg-amber-100 shadow-lg ring-4 ring-amber-200"
                          : `border-transparent ${m.bg}`
                      }`}
                    >
                      <span className="text-4xl">{m.emoji}</span>
                      <span className="mt-1 text-xs font-black">{m.label}</span>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                disabled={playingEchoBeat !== null}
                onClick={() => playEchoPattern(selectedPatternIdx)}
                className="inline-flex items-center gap-2 rounded-2xl bg-teal-700 px-8 py-3.5 text-sm font-black text-white shadow-lg hover:bg-teal-800 disabled:opacity-50"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Ritmi Çal · Sonra Sınıfça Yankı Yapalım!</span>
              </button>
            </div>
          )}

          {/* SCENE 4: SINIFIMIZIN 4 VURUŞLUK YAĞMUR BESTESİ */}
          {scene.slug === "sinif-bestesi" && (
            <div className="flex w-full max-w-4xl flex-col items-center gap-4">
              <p className="rounded-full bg-white/95 px-5 py-1.5 text-xs font-black text-teal-900 shadow-xs">
                Kutulara dokunarak sesleri değiştirin (👏 Alkış · 🥁 Davul · 💧 Damla · 🤫 Sessiz)
              </p>

              <div className="grid w-full max-w-3xl grid-cols-4 gap-3">
                {composerBeats.map((beat, idx) => {
                  const m = BEAT_META[beat];
                  const lit = playingComposeBeat === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => cycleComposerBeat(idx)}
                      className={`flex flex-col items-center justify-center rounded-3xl border-3 bg-white/95 p-5 shadow-md transition ${
                        lit
                          ? "scale-105 border-amber-400 bg-amber-50 ring-4 ring-amber-200"
                          : "border-white hover:border-teal-300"
                      }`}
                    >
                      <span className="text-[11px] font-black text-slate-400">
                        {idx + 1}. Vuruş
                      </span>
                      <span className="mt-2 text-5xl">{m.emoji}</span>
                      <span
                        className={`mt-2 rounded-full px-3 py-0.5 text-xs font-black ${m.bg}`}
                      >
                        {m.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                disabled={playingComposeBeat !== null}
                onClick={playComposedSong}
                className="inline-flex items-center gap-2 rounded-2xl bg-teal-700 px-8 py-3.5 text-sm font-black text-white shadow-lg hover:bg-teal-800 disabled:opacity-50"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>🎵 Sınıfımızın Bestesini Çal!</span>
              </button>

              {hasPlayedCompose && (
                <div className="w-full rounded-3xl border-2 border-amber-300 bg-amber-50 p-3.5 text-center shadow-md">
                  <p className="text-xs font-black uppercase tracking-wider text-amber-700">
                    ✨ Yaratıcı Müzik Sorusu (Doğru-Yanlış Yoktur!)
                  </p>
                  <p className="mt-0.5 text-sm font-black text-slate-900">
                    &ldquo;Bu besteye 2 kelimelik bir yağmur şarkısı sözü ekleseydiniz ne
                    söylerdiniz?&rdquo;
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
              <Volume2 className="h-4 w-4 text-teal-600" />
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
                {sceneIdx < MUSICAL_SCENES.length - 1 ? "Devam et" : "Macerayı Bitir"}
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
                  <p className="mt-0.5 text-xs font-bold text-teal-700">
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
                  Öğretmen Cihazı Görünümü: Ritim tutamayan çocuk olumsuz puanlanmaz;
                  yalnızca gözlemlenen katılım davranışları kaydedilir.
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
