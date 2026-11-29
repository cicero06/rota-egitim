"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Volume2,
  VolumeX,
  BookOpen,
  Sparkles,
  CheckCircle2,
  Clock,
  Send,
  Music,
  ArrowLeft,
  ArrowRight,
  Brain,
  ClipboardCheck,
  Users,
  ShieldCheck,
  FlaskConical,
  Play,
  Target,
  X,
  ChevronRight,
} from "lucide-react";
import { TopNav } from "@/components/TopNav";
import { PofudukAdventure } from "@/components/adventure/PofudukAdventure";
import { LogicAdventure } from "@/components/adventure/LogicAdventure";
import { VisualAdventure } from "@/components/adventure/VisualAdventure";
import { KinestheticAdventure } from "@/components/adventure/KinestheticAdventure";
import { MusicalAdventure } from "@/components/adventure/MusicalAdventure";
import { SocialAdventure } from "@/components/adventure/SocialAdventure";
import { IntrapersonalAdventure } from "@/components/adventure/IntrapersonalAdventure";
import { NaturalisticAdventure } from "@/components/adventure/NaturalisticAdventure";
import { CLASSROOM_ACTIVITIES } from "@/data/scenarios";
import { DOMAIN_ORDER, LEARNING_DOMAINS } from "@/data/intelligences";
import {
  applySessionObservation,
  formatObservationRatio,
  getExplorationOpportunity,
  getTopObservedDomains,
} from "@/lib/scoring-engine";
import { loadStudents, saveStudents } from "@/lib/storage";
import {
  GEMINI_MODEL_CANDIDATES,
  generateLiveSocraticTurn,
  getStoredGeminiKey,
  setStoredGeminiKey,
} from "@/lib/gemini-client";
import {
  playPositiveChime,
  playRhythmDemo,
  speakTurkish,
  stopSpeaking,
} from "@/lib/speech";
import {
  ActivityBranch,
  AgeStage,
  ClassroomActivity,
  EngagementLevel,
  LearningDomainId,
  SocraticMessage,
  StudentProfile,
} from "@/types/mese";

const SOCRATIC_TOPICS = [
  "Kesirler ve Adil Paylaşım",
  "Su Döngüsü ve Doğa",
  "Yüzme ve Batma Deneyi",
  "Empati ve Grup İletişimi",
];

const CARD_STYLE: Record<
  LearningDomainId,
  { headerBg: string; btnBg: string; btnText: string; badgeIcon: string }
> = {
  verbal: {
    headerBg: "bg-[#e87a70]",
    btnBg: "bg-[#fde8e6] hover:bg-[#fbd5d1]",
    btnText: "text-[#9c342b]",
    badgeIcon: "📖",
  },
  logical: {
    headerBg: "bg-[#e8a838]",
    btnBg: "bg-[#fef3dc] hover:bg-[#fce6b8]",
    btnText: "text-[#935b0b]",
    badgeIcon: "🧮",
  },
  visual: {
    headerBg: "bg-[#5ca8e6]",
    btnBg: "bg-[#e4f2fd] hover:bg-[#cce5fb]",
    btnText: "text-[#1d5e94]",
    badgeIcon: "🗺️",
  },
  kinesthetic: {
    headerBg: "bg-[#8b7ce8]",
    btnBg: "bg-[#eeeafd] hover:bg-[#dfd8fb]",
    btnText: "text-[#4b3ca6]",
    badgeIcon: "🤸",
  },
  musical: {
    headerBg: "bg-[#52b788]",
    btnBg: "bg-[#e2f5ec] hover:bg-[#c8ebd9]",
    btnText: "text-[#1c6b46]",
    badgeIcon: "🎵",
  },
  interpersonal: {
    headerBg: "bg-[#f08c4b]",
    btnBg: "bg-[#feede1] hover:bg-[#fcdbc4]",
    btnText: "text-[#9e4710]",
    badgeIcon: "🤝",
  },
  intrapersonal: {
    headerBg: "bg-[#b57edc]",
    btnBg: "bg-[#f3eafb] hover:bg-[#e7d6f7]",
    btnText: "text-[#6b3496]",
    badgeIcon: "💭",
  },
  naturalistic: {
    headerBg: "bg-[#6ab04c]",
    btnBg: "bg-[#e8f5e1] hover:bg-[#d4ecc8]",
    btnText: "text-[#2f6919]",
    badgeIcon: "🌿",
  },
};

/** Compact playful mini-illustration inside each of the 8 chalkboard cards */
function MiniCardVisual({ domain }: { domain: LearningDomainId }) {
  switch (domain) {
    case "verbal":
      return (
        <div className="flex items-center justify-between gap-2 rounded-2xl bg-gradient-to-b from-emerald-50 to-green-100/70 p-2.5">
          <div className="flex items-center gap-1.5">
            <span className="text-3xl">🐰</span>
            <span className="rounded-xl bg-white px-2 py-0.5 text-xs font-black text-slate-500 shadow-xs">
              •••
            </span>
          </div>
          <div className="flex gap-0.5">
            {["T", "A", "V", "Ş", "A", "N"].map((ch, i) => (
              <span
                key={i}
                className="flex h-6 w-5 items-center justify-center rounded-md bg-white text-[10px] font-black text-emerald-900 shadow-xs"
              >
                {ch}
              </span>
            ))}
          </div>
        </div>
      );
    case "logical":
      return (
        <div className="flex flex-col items-center justify-center gap-1.5 rounded-2xl bg-amber-50/80 p-2.5">
          <div className="flex items-center gap-1.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-sm shadow-xs">
              🔴
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-sm shadow-xs">
              🔷
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-sm shadow-xs">
              🔴
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-sm shadow-xs">
              🔷
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border-2 border-dashed border-amber-400 bg-white text-xs font-black text-amber-700">
              ?
            </span>
          </div>
          <div className="flex items-center gap-2 text-[11px] font-bold text-amber-800">
            <span>🟥🟥 → 🟦🟦</span>
          </div>
        </div>
      );
    case "visual":
      return (
        <div className="flex items-center justify-between gap-2 rounded-2xl bg-sky-50/80 p-2.5">
          <div className="flex flex-1 items-center justify-around rounded-xl border border-amber-200 bg-amber-100/70 px-2 py-2 text-lg">
            <span>🌰</span>
            <span className="text-xs font-black tracking-widest text-amber-700">
              • • • ➔
            </span>
            <span>🧰</span>
          </div>
          <div className="flex flex-col gap-1 text-xs">
            <span className="rounded bg-white px-1.5 py-0.5 shadow-xs">✏️</span>
            <span className="rounded bg-white px-1.5 py-0.5 shadow-xs">🧭</span>
          </div>
        </div>
      );
    case "kinesthetic":
      return (
        <div className="flex items-center justify-between gap-2 rounded-2xl bg-violet-50/80 p-2.5">
          <div className="flex items-center gap-1.5">
            <span className="text-3xl">🤸</span>
            <span className="text-xl">🌬️</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="h-3 w-5 rounded-full bg-orange-400" />
            <span className="h-3 w-5 rounded-full bg-emerald-400" />
            <span className="h-3 w-5 rounded-full bg-sky-400" />
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-200 text-xs font-black text-amber-900 shadow-xs">
              ✋?
            </span>
          </div>
        </div>
      );
    case "musical":
      return (
        <div className="flex items-center justify-between gap-2 rounded-2xl bg-emerald-50/80 p-2.5">
          <span className="text-3xl">🌧️</span>
          <div className="flex flex-col items-center gap-1">
            <div className="flex items-center gap-1.5 rounded-xl bg-white px-2.5 py-1 shadow-xs">
              <span className="h-2.5 w-2.5 rounded-full bg-sky-600" />
              <span className="h-2.5 w-2.5 rounded-full bg-sky-600" />
              <span className="h-0.5 w-3 bg-slate-400" />
              <span className="h-2.5 w-2.5 rounded-full border-2 border-sky-500" />
              <span className="h-2.5 w-2.5 rounded-full border-2 border-sky-500" />
            </div>
            <span className="text-[10px] font-extrabold text-emerald-700">
              🥁 Alkış · Ritim
            </span>
          </div>
        </div>
      );
    case "interpersonal":
      return (
        <div className="flex items-center justify-between gap-2 rounded-2xl bg-orange-50/80 p-2.5">
          <div className="flex flex-col gap-0.5 rounded-xl bg-white px-1.5 py-1 text-xs shadow-xs">
            <span>😢</span>
            <span>😐</span>
            <span>😊</span>
          </div>
          <div className="flex flex-1 items-center justify-center gap-2 text-2xl">
            <span>🧒</span>
            <span className="text-lg">🚗</span>
            <span>👧</span>
          </div>
        </div>
      );
    case "intrapersonal":
      return (
        <div className="flex items-center justify-between gap-2 rounded-2xl bg-purple-50/80 p-2.5">
          <div className="flex items-center gap-1">
            <span className="text-3xl">🧒</span>
            <span className="rounded-full bg-white px-2 py-1 text-base shadow-xs">
              🌱
            </span>
          </div>
          <div className="flex flex-col gap-1 text-xs">
            <span className="rounded-lg bg-white px-2 py-0.5 shadow-xs">📖</span>
            <span className="rounded-lg bg-white px-2 py-0.5 shadow-xs">🎨</span>
          </div>
        </div>
      );
    case "naturalistic":
      return (
        <div className="flex items-center justify-between gap-2 rounded-2xl bg-lime-50/80 p-2.5">
          <div className="flex items-center gap-1.5 text-3xl">
            <span>🌿</span>
            <span className="h-8 w-px bg-lime-300" />
            <span>🍃</span>
          </div>
          <div className="grid grid-cols-2 gap-1 text-[9px] font-extrabold text-emerald-900">
            <span className="rounded bg-white px-1.5 py-0.5 shadow-xs">🔍 Boyut</span>
            <span className="rounded bg-white px-1.5 py-0.5 shadow-xs">✋ Doku</span>
            <span className="rounded bg-white px-1.5 py-0.5 shadow-xs">🎨 Renk</span>
            <span className="rounded bg-white px-1.5 py-0.5 shadow-xs">📐 Şekil</span>
          </div>
        </div>
      );
  }
}

function PlayWorkspace() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") === "socratic" ? "socratic" : "board";
  const initialActivityParam = searchParams.get("activity");

  const [students, setStudents] = useState<StudentProfile[]>([]);
  const [viewMode, setViewMode] = useState<"board" | "socratic">(initialTab);

  // null = 8-Card Chalkboard Hub; non-null = Active Activity inside the chalkboard
  const [activeActivityId, setActiveActivityId] = useState<string | null>(
    initialActivityParam && CLASSROOM_ACTIVITIES.some((a) => a.id === initialActivityParam)
      ? initialActivityParam
      : null
  );

  const [showPofudukAdventure, setShowPofudukAdventure] = useState<boolean>(
    initialActivityParam === "sozel-tavsan"
  );
  const [showLogicAdventure, setShowLogicAdventure] = useState<boolean>(
    initialActivityParam === "mantiksal-oruntu"
  );
  const [showVisualAdventure, setShowVisualAdventure] = useState<boolean>(
    initialActivityParam === "gorsel-hazine"
  );
  const [showKinestheticAdventure, setShowKinestheticAdventure] = useState<boolean>(
    initialActivityParam === "bedensel-ruzgar"
  );
  const [showMusicalAdventure, setShowMusicalAdventure] = useState<boolean>(
    initialActivityParam === "muzikal-yagmur"
  );
  const [showSocialAdventure, setShowSocialAdventure] = useState<boolean>(
    initialActivityParam === "sosyal-oyuncak"
  );
  const [showIntrapersonalAdventure, setShowIntrapersonalAdventure] = useState<boolean>(
    initialActivityParam === "icsel-kose"
  );
  const [showNaturalisticAdventure, setShowNaturalisticAdventure] = useState<boolean>(
    initialActivityParam === "dogaci-yaprak"
  );

  // Slide-over Observation Drawer & Focus Bar
  const [isObsOpen, setIsObsOpen] = useState<boolean>(false);
  const [isFocusBarOpen, setIsFocusBarOpen] = useState<boolean>(false);

  // Activity stage states
  const [narrationMode, setNarrationMode] = useState<"mese_tts" | "teacher_read">("mese_tts");
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [selectedBranch, setSelectedBranch] = useState<ActivityBranch | null>(null);

  // Whole-class Multi-Student Teacher Observation Drawer states
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>(["ali"]);
  const [obsDomain, setObsDomain] = useState<LearningDomainId>("verbal");
  const [obsLevel, setObsLevel] = useState<EngagementLevel>("high_engagement");
  const [obsTags, setObsTags] = useState<string[]>([]);
  const [obsNote, setObsNote] = useState<string>("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Age-Bridge Controlled Socratic states
  const [socraticStudentId, setSocraticStudentId] = useState<string>("ali");
  const [timeTravelStage, setTimeTravelStage] = useState<AgeStage>("primary");
  const [selectedTopic, setSelectedTopic] = useState<string>(SOCRATIC_TOPICS[0]);
  const [messages, setMessages] = useState<SocraticMessage[]>([]);
  const [quickReplies, setQuickReplies] = useState<string[]>([]);
  const [studentInput, setStudentInput] = useState<string>("");
  const [isLoadingTurn, setIsLoadingTurn] = useState<boolean>(false);
  const [geminiKeyInput, setGeminiKeyInput] = useState<string>("");
  const [hasGeminiKey, setHasGeminiKey] = useState<boolean>(false);
  const [showKeyPanel, setShowKeyPanel] = useState<boolean>(false);
  const [activeModelLabel, setActiveModelLabel] = useState<string>("Yerel Kontrollü Motor");

  useEffect(() => {
    setStudents(loadStudents());
    const savedKey = getStoredGeminiKey();
    if (savedKey) {
      setGeminiKeyInput(savedKey);
      setHasGeminiKey(true);
      setActiveModelLabel(`${GEMINI_MODEL_CANDIDATES[0]} (Hazır)`);
    }
  }, []);

  const activeActivity: ClassroomActivity | null = useMemo(
    () => CLASSROOM_ACTIVITIES.find((a) => a.id === activeActivityId) || null,
    [activeActivityId]
  );

  const socraticStudent = useMemo(
    () => students.find((s) => s.id === socraticStudentId) || students[0],
    [students, socraticStudentId]
  );

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4200);
  };

  const handleSpeak = (text: string) => {
    setIsSpeaking(true);
    speakTurkish(text, () => setIsSpeaking(false));
  };

  const startActivity = (act: ClassroomActivity) => {
    stopSpeaking();
    if (act.id === "sozel-tavsan") {
      setShowPofudukAdventure(true);
      playPositiveChime();
      return;
    }
    if (act.id === "mantiksal-oruntu") {
      setShowLogicAdventure(true);
      playPositiveChime();
      return;
    }
    if (act.id === "gorsel-hazine") {
      setShowVisualAdventure(true);
      playPositiveChime();
      return;
    }
    if (act.id === "bedensel-ruzgar") {
      setShowKinestheticAdventure(true);
      playPositiveChime();
      return;
    }
    if (act.id === "muzikal-yagmur") {
      setShowMusicalAdventure(true);
      playPositiveChime();
      return;
    }
    if (act.id === "sosyal-oyuncak") {
      setShowSocialAdventure(true);
      playPositiveChime();
      return;
    }
    if (act.id === "icsel-kose") {
      setShowIntrapersonalAdventure(true);
      playPositiveChime();
      return;
    }
    if (act.id === "dogaci-yaprak") {
      setShowNaturalisticAdventure(true);
      playPositiveChime();
      return;
    }
    setViewMode("board");
    setActiveActivityId(act.id);
    setSelectedBranch(null);
    setObsDomain(act.primaryDomain);
    setObsTags([]);
    playPositiveChime();
    if (narrationMode === "mese_tts") {
      handleSpeak(act.mesePrompt);
    }
  };

  const handleBranchClick = (branch: ActivityBranch) => {
    setSelectedBranch(branch);
    setObsDomain(branch.focusDomain);
    setObsTags([]);
    playPositiveChime();
    if (narrationMode === "mese_tts") {
      handleSpeak(`${branch.socraticQuestion} ${branch.classroomActionStep}`);
    }
  };

  const toggleStudentSelection = (id: string) => {
    setSelectedStudentIds((prev) =>
      prev.includes(id) ? prev.filter((sid) => sid !== id) : [...prev, id]
    );
  };

  const selectWholeClass = () => {
    if (selectedStudentIds.length === students.length) {
      setSelectedStudentIds(["ali"]);
    } else {
      setSelectedStudentIds(students.map((s) => s.id));
    }
  };

  const toggleTag = (tag: string) => {
    setObsTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSaveSessionObservation = () => {
    if (selectedStudentIds.length === 0) {
      showToast("Lütfen bu oturumda gözlemlediğiniz en az 1 öğrenciyi seçin.");
      return;
    }

    const actTitle = activeActivity
      ? activeActivity.title
      : `${LEARNING_DOMAINS[obsDomain].label} Sınıf Oturumu`;
    const actId = activeActivity ? activeActivity.id : `session-${obsDomain}`;
    const isWholeClass = selectedStudentIds.length === students.length;

    const { updatedStudents, record } = applySessionObservation(students, {
      selectedStudentIds,
      isWholeClass,
      activityId: actId,
      activityTitle: actTitle,
      domain: obsDomain,
      secondaryDomain: selectedBranch?.secondaryDomain,
      engagementLevel: obsLevel,
      tags: obsTags,
      note: obsNote,
    });

    setStudents(updatedStudents);
    saveStudents(updatedStudents);
    playPositiveChime();

    const whoText = isWholeClass
      ? `Tüm sınıf (${record.studentNames.length} öğrenci)`
      : record.studentNames.join(", ");

    showToast(
      `${whoText} için "${LEARNING_DOMAINS[obsDomain].label}" gözlemi kaydedildi!`
    );
    setObsNote("");
    setObsTags([]);
    setIsObsOpen(false);
  };

  const requestSocraticTurn = async (
    studentReply?: string,
    overrideStage?: AgeStage,
    overrideTopic?: string,
    overrideStudent?: StudentProfile
  ) => {
    const targetStudent = overrideStudent ?? socraticStudent;
    if (!targetStudent) return;

    const stageToUse = overrideStage ?? timeTravelStage;
    const topicToUse = overrideTopic ?? selectedTopic;
    const topObserved = getTopObservedDomains(targetStudent.metrics, 2);
    const explore = getExplorationOpportunity(targetStudent.metrics);

    const nextHistory = studentReply
      ? [
          ...messages,
          { role: "student" as const, content: studentReply, timestamp: "Şimdi" },
        ]
      : [];

    if (studentReply) {
      setMessages(nextHistory);
      setStudentInput("");
    }

    setIsLoadingTurn(true);
    try {
      const data = await generateLiveSocraticTurn(
        {
          studentName: targetStudent.name,
          ageStage: stageToUse,
          observedInterestDomains: topObserved,
          explorationDomain: explore,
          topic: topicToUse,
          studentMessage: studentReply,
          historyCount: nextHistory.length,
        },
        nextHistory
      );
      setActiveModelLabel(data.modelName);
      if (data.errorDetail) {
        showToast(`Gemini bağlantısı yedek moda geçti: ${data.errorDetail.slice(0, 90)}`);
      }
      const meseMsg: SocraticMessage = {
        role: "mese",
        content: data.question,
        pedagogicalReason: data.pedagogicalReason,
        bridgedDomain: data.bridgedDomain,
        classroomFollowUp: data.classroomFollowUp,
        timestamp: "Şimdi",
      };
      setMessages([...nextHistory, meseMsg]);
      setQuickReplies(data.suggestedQuickReplies || []);
      if (narrationMode === "mese_tts") {
        handleSpeak(data.question);
      }
    } finally {
      setIsLoadingTurn(false);
    }
  };

  const openSocraticBridge = (studentId?: string) => {
    stopSpeaking();
    const targetId = studentId || selectedStudentIds[0] || "ali";
    const target = students.find((s) => s.id === targetId) || students[0];
    setSocraticStudentId(target.id);
    setViewMode("socratic");
    setTimeTravelStage("primary");
    requestSocraticTurn(undefined, "primary", selectedTopic, target);
  };

  if (students.length === 0 || !socraticStudent) {
    return (
      <div className="min-h-screen bg-[#f6f1e7]">
        <TopNav />
        <div className="p-12 text-center font-bold text-slate-500">
          Sınıf tahtası hazırlanıyor...
        </div>
      </div>
    );
  }

  const socraticTopObserved = getTopObservedDomains(socraticStudent.metrics, 2);
  const socraticExplore = getExplorationOpportunity(socraticStudent.metrics);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#f9f4ea] via-[#f6f1e6] to-[#efe7d8] pb-16">
      {showPofudukAdventure && (
        <PofudukAdventure
          students={students}
          onStudentsUpdate={(updated) => setStudents(updated)}
          onExit={() => setShowPofudukAdventure(false)}
        />
      )}
      {showLogicAdventure && (
        <LogicAdventure
          students={students}
          onStudentsUpdate={(updated) => setStudents(updated)}
          onExit={() => setShowLogicAdventure(false)}
        />
      )}
      {showVisualAdventure && (
        <VisualAdventure
          students={students}
          onStudentsUpdate={(updated) => setStudents(updated)}
          onExit={() => setShowVisualAdventure(false)}
        />
      )}
      {showKinestheticAdventure && (
        <KinestheticAdventure
          students={students}
          onStudentsUpdate={(updated) => setStudents(updated)}
          onExit={() => setShowKinestheticAdventure(false)}
        />
      )}
      {showMusicalAdventure && (
        <MusicalAdventure
          students={students}
          onStudentsUpdate={(updated) => setStudents(updated)}
          onExit={() => setShowMusicalAdventure(false)}
        />
      )}
      {showSocialAdventure && (
        <SocialAdventure
          students={students}
          onStudentsUpdate={(updated) => setStudents(updated)}
          onExit={() => setShowSocialAdventure(false)}
        />
      )}
      {showIntrapersonalAdventure && (
        <IntrapersonalAdventure
          students={students}
          onStudentsUpdate={(updated) => setStudents(updated)}
          onExit={() => setShowIntrapersonalAdventure(false)}
        />
      )}
      {showNaturalisticAdventure && (
        <NaturalisticAdventure
          students={students}
          onStudentsUpdate={(updated) => setStudents(updated)}
          onExit={() => setShowNaturalisticAdventure(false)}
        />
      )}

      <TopNav onReset={() => setStudents(loadStudents())} />

      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex max-w-md items-center gap-3 rounded-2xl border border-emerald-300 bg-emerald-900 px-5 py-3.5 text-sm font-bold text-white shadow-2xl">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-300" />
          <span>{toastMessage}</span>
        </div>
      )}

      <main className="mx-auto max-w-[1440px] px-4 pt-6">
        {/* Clean Classroom Title Banner */}
        <div className="relative mb-5 text-center">
          <h1 className="text-2xl font-black tracking-tight text-[#261b16] sm:text-3xl">
            Sınıf Tahtası · 8 Öğrenme Alanı Etkinlikleri
          </h1>
          <p className="mt-1 text-sm font-medium text-stone-600">
            İlgili öğrenme alanından tam ekran sınıf macerasını başlatın; gözlemler her
            sahnenin içinden kaydedilir.
          </p>
        </div>

        {/* Main Classroom Layout: Left Floating Control Dock + Big Green Smartboard */}
        <div className="grid items-start gap-5 lg:grid-cols-[200px_1fr]">
          {/* LEFT FLOATING CLASSROOM DOCK */}
          <aside className="flex flex-row flex-wrap justify-center gap-2 rounded-2xl border border-stone-200/90 bg-white p-3.5 shadow-xs lg:sticky lg:top-24 lg:flex-col lg:p-4">
            <button
              type="button"
              onClick={() => {
                stopSpeaking();
                setViewMode("board");
                setActiveActivityId(null);
              }}
              className={`flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-xs font-extrabold transition ${
                viewMode === "board" && activeActivityId === null
                  ? "bg-[#261b16] text-[#faf6ee]"
                  : "bg-[#faf6ee] text-[#261b16] hover:bg-stone-200/70"
              }`}
            >
              <span className="flex items-center gap-2">
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>Etkinlik Başlat</span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => openSocraticBridge()}
              className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-bold transition ${
                viewMode === "socratic"
                  ? "border-[#c9971c] bg-[#fdf8e9] text-[#261b16]"
                  : "border-stone-200 bg-white text-stone-700 hover:border-stone-300 hover:bg-[#faf6ee]"
              }`}
            >
              <span className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#a97c14]" />
                <span>Sokratik Rehber (7+)</span>
              </span>
              <ChevronRight className="hidden h-3.5 w-3.5 lg:block" />
            </button>

            <Link
              href="/teacher"
              className="flex items-center justify-between gap-2 rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-xs font-bold text-stone-700 transition hover:border-stone-300 hover:bg-[#faf6ee]"
            >
              <span className="flex items-center gap-2">
                <Users className="h-4 w-4 text-[#d0602a]" />
                <span>Öğretmen Paneli</span>
              </span>
              <ChevronRight className="hidden h-3.5 w-3.5 lg:block" />
            </Link>

            <Link
              href="/parent/ali"
              className="flex items-center justify-between gap-2 rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-xs font-bold text-stone-700 transition hover:border-stone-300 hover:bg-[#faf6ee]"
            >
              <span className="flex items-center gap-2">
                <ClipboardCheck className="h-4 w-4 text-emerald-700" />
                <span>Veli Görünümü</span>
              </span>
              <ChevronRight className="hidden h-3.5 w-3.5 lg:block" />
            </Link>

            <div className="mt-1 hidden rounded-xl border border-stone-200/80 bg-[#faf6ee] p-3 text-left lg:block">
              <p className="text-[11px] font-semibold leading-snug text-stone-600">
                Gözlemler her maceranın içindeki{" "}
                <strong className="text-[#261b16]">Gözlem</strong> ekranından sahneye özel
                kaydedilir.
              </p>
            </div>
          </aside>

          {/* RIGHT: BIG CHALKBOARD / SMARTBOARD FRAME */}
          <div className="relative">

            {/* METALLIC SMARTBOARD BEZEL */}
            <div className="rounded-[2rem] border-[6px] border-[#c8cdd2] bg-[#2a3136] p-2.5 shadow-2xl">
              {/* DARK FOREST CHALKBOARD SURFACE */}
              <div className="relative overflow-hidden rounded-[1.45rem] bg-gradient-to-br from-[#1d4b36] via-[#18412f] to-[#123324] p-4 sm:p-6">
                {/* Subtle chalk sparkle accents */}
                <div className="pointer-events-none absolute left-4 top-3 text-amber-200/40 text-sm">
                  ✦ · ✧
                </div>
                <div className="pointer-events-none absolute bottom-3 left-5 text-emerald-200/30 text-xs">
                  ✦ ✧ ·
                </div>

                {/* ======================================================
                    MODE A: 8-CARD CHALKBOARD HUB (EXACT MOCKUP LAYOUT!)
                   ====================================================== */}
                {viewMode === "board" && !activeActivity && (
                  <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
                    {CLASSROOM_ACTIVITIES.map((act) => {
                      const style = CARD_STYLE[act.primaryDomain];
                      return (
                        <div
                          key={act.id}
                          className="group flex flex-col justify-between overflow-hidden rounded-[1.4rem] bg-[#fffefb] p-2.5 shadow-lg transition-all duration-200 hover:-translate-y-1 hover:shadow-xl"
                        >
                          <div>
                            {/* Colored Top Pill Header */}
                            <div
                              className={`flex items-center gap-2 rounded-xl px-3 py-2 text-white shadow-xs ${style.headerBg}`}
                            >
                              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/25 text-base">
                                {style.badgeIcon}
                              </span>
                              <h2 className="truncate text-xs font-black tracking-tight sm:text-[13px]">
                                {act.title}
                              </h2>
                            </div>

                            {/* Question Prompt */}
                            <div className="mt-2.5 flex items-start gap-1.5 px-1">
                              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[11px] font-black text-slate-600">
                                ?
                              </span>
                              <p className="min-h-[38px] text-xs font-extrabold leading-snug text-slate-800">
                                {act.mesePrompt}
                              </p>
                            </div>

                            {/* Playful Mini Illustration */}
                            <div className="mt-2">
                              <MiniCardVisual domain={act.primaryDomain} />
                            </div>
                          </div>

                          {/* Start Activity Button */}
                          <button
                            type="button"
                            onClick={() => startActivity(act)}
                            className={`mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-black transition ${style.btnBg} ${style.btnText}`}
                          >
                            <Play className="h-3.5 w-3.5 fill-current" />
                            <span>Etkinliği Başlat</span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* ======================================================
                    MODE B: ACTIVE MINI-ACTIVITY INSIDE THE SMARTBOARD
                   ====================================================== */}
                {viewMode === "board" && activeActivity && (
                  <div className="text-white">
                    {/* Top Action Bar inside Chalkboard */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            stopSpeaking();
                            setActiveActivityId(null);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3.5 py-2 text-xs font-black text-white transition hover:bg-white/25"
                        >
                          <ArrowLeft className="h-4 w-4" />
                          <span>8 Alana Dön</span>
                        </button>

                        <span className="rounded-full bg-amber-400 px-3.5 py-1 text-xs font-black text-emerald-950">
                          {activeActivity.title} · {activeActivity.sceneTheme}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setNarrationMode(
                              narrationMode === "mese_tts"
                                ? "teacher_read"
                                : "mese_tts"
                            )
                          }
                          className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3 py-1.5 text-xs font-bold text-white hover:bg-white/25"
                        >
                          {narrationMode === "mese_tts" ? (
                            <>
                              <Volume2 className="h-4 w-4 text-amber-300" />
                              <span>Meşe Seslendirsin</span>
                            </>
                          ) : (
                            <>
                              <BookOpen className="h-4 w-4 text-emerald-300" />
                              <span>Öğretmen Anlatımı</span>
                            </>
                          )}
                        </button>

                        {narrationMode === "mese_tts" && (
                          <button
                            type="button"
                            onClick={() =>
                              isSpeaking
                                ? (stopSpeaking(), setIsSpeaking(false))
                                : handleSpeak(
                                    selectedBranch
                                      ? `${selectedBranch.socraticQuestion} ${selectedBranch.classroomActionStep}`
                                      : activeActivity.mesePrompt
                                  )
                            }
                            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3 py-1.5 text-xs font-black text-emerald-950 hover:bg-amber-300"
                          >
                            {isSpeaking ? (
                              <>
                                <VolumeX className="h-4 w-4" />
                                <span>Durdur</span>
                              </>
                            ) : (
                              <>
                                <Volume2 className="h-4 w-4" />
                                <span>Tekrar Oku</span>
                              </>
                            )}
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => setIsObsOpen(true)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 px-3.5 py-1.5 text-xs font-black text-emerald-950 shadow-sm hover:bg-emerald-300"
                        >
                          <ClipboardCheck className="h-4 w-4" />
                          <span>Gözlem Kaydet</span>
                        </button>
                      </div>
                    </div>

                    {/* Interactive Stage Center */}
                    <div className="mt-5 grid items-center gap-6 lg:grid-cols-[0.9fr_1.1fr]">
                      <div className="flex flex-col items-center justify-center rounded-3xl bg-white/10 p-6 backdrop-blur-sm">
                        <div className="flex items-center gap-4">
                          <span className="text-7xl drop-shadow-md">
                            {activeActivity.stimulusVisual.mainEmoji}
                          </span>
                        </div>

                        {activeActivity.stimulusVisual.matchingPairs && (
                          <div className="mt-4 w-full space-y-1.5 rounded-2xl bg-black/25 p-3">
                            {activeActivity.stimulusVisual.matchingPairs.map((pair, i) => (
                              <div
                                key={i}
                                className="flex items-center justify-between rounded-xl bg-white/10 px-3 py-1.5 text-xs font-bold"
                              >
                                <span>{pair.item}</span>
                                <span className="text-amber-300">↔</span>
                                <span>{pair.habitat}</span>
                              </div>
                            ))}
                          </div>
                        )}

                        {activeActivity.stimulusVisual.rhythmPattern && (
                          <div className="mt-4 w-full rounded-2xl bg-black/25 p-3 text-center">
                            <div className="flex flex-wrap justify-center gap-1.5 text-xs font-extrabold">
                              {activeActivity.stimulusVisual.rhythmPattern.map((p, idx) => (
                                <span
                                  key={idx}
                                  className="rounded-lg bg-emerald-400/25 px-2.5 py-1 text-emerald-100"
                                >
                                  {p}
                                </span>
                              ))}
                            </div>
                            <button
                              type="button"
                              onClick={playRhythmDemo}
                              className="mt-2.5 inline-flex items-center gap-1.5 rounded-xl bg-amber-300 px-4 py-1.5 text-xs font-black text-slate-900 hover:bg-amber-200"
                            >
                              <Music className="h-4 w-4" />
                              <span>Yağmur Ritmini Çal</span>
                            </button>
                          </div>
                        )}

                        {!activeActivity.stimulusVisual.matchingPairs &&
                          !activeActivity.stimulusVisual.rhythmPattern && (
                            <div className="mt-4 flex flex-wrap justify-center gap-2 text-3xl">
                              {activeActivity.stimulusVisual.secondaryEmojis.map((em, i) => (
                                <span
                                  key={i}
                                  className="rounded-2xl bg-white/15 px-3 py-1.5"
                                >
                                  {em}
                                </span>
                              ))}
                            </div>
                          )}
                      </div>

                      <div className="flex flex-col gap-3">
                        <div className="rounded-3xl bg-white p-5 text-slate-900 shadow-lg">
                          <p className="text-xs font-extrabold uppercase tracking-wider text-amber-600">
                            {selectedBranch
                              ? "Eğitimci Onaylı Sokratik Takip Sorusu"
                              : "Tüm Sınıf Etkinlik Sorusu"}
                          </p>
                          <p className="mt-1.5 text-2xl font-black leading-snug">
                            &ldquo;
                            {selectedBranch
                              ? selectedBranch.socraticQuestion
                              : activeActivity.mesePrompt}
                            &rdquo;
                          </p>

                          {selectedBranch && (
                            <div className="mt-3 flex items-start gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-extrabold text-emerald-900">
                              <FlaskConical className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                              <span>
                                Sınıf İçi Somut Uygulama:{" "}
                                {selectedBranch.classroomActionStep}
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="rounded-2xl border border-white/20 bg-black/25 p-4 text-xs leading-relaxed text-emerald-100">
                          <strong className="text-amber-300">👩‍🏫 Öğretmen Rehberi: </strong>
                          {selectedBranch
                            ? selectedBranch.teacherCue
                            : activeActivity.teacherGuide}
                        </div>
                      </div>
                    </div>

                    {/* 3 Controlled Socratic Branch Cards */}
                    <div className="mt-6">
                      <p className="mb-3 text-xs font-extrabold uppercase tracking-wider text-emerald-200">
                        Sınıftan Gelen Tepkiye Göre Kontrollü Sokratik Dalı Seçin:
                      </p>
                      <div className="grid gap-3 sm:grid-cols-3">
                        {activeActivity.branches.map((branch) => {
                          const meta = LEARNING_DOMAINS[branch.focusDomain];
                          const picked = selectedBranch?.id === branch.id;
                          return (
                            <button
                              key={branch.id}
                              type="button"
                              onClick={() => handleBranchClick(branch)}
                              className={`flex flex-col items-center rounded-3xl border-2 p-4 text-center transition-all ${
                                picked
                                  ? "scale-[1.02] border-amber-300 bg-white text-slate-900 shadow-xl"
                                  : "border-white/20 bg-white/95 text-slate-800 hover:-translate-y-1 hover:border-amber-300"
                              }`}
                            >
                              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-3xl">
                                {branch.emoji}
                              </span>
                              <span className="mt-2.5 text-sm font-black leading-snug">
                                {branch.label}
                              </span>
                              <span
                                className="mt-2 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold"
                                style={{
                                  backgroundColor: meta.bgSoft,
                                  color: meta.color,
                                }}
                              >
                                Gözlem Odağı: {meta.shortLabel}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* ======================================================
                    MODE C: 7+ AGE PERSONALIZED SOCRATIC SIMULATION
                   ====================================================== */}
                {viewMode === "socratic" && (
                  <div className="space-y-4">
                    {/* Clear Jury/Demo Explainer Banner */}
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300/40 bg-amber-400/15 px-5 py-3 text-white backdrop-blur-sm">
                      <div className="max-w-3xl">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-300 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-emerald-950">
                          ✨ 7+ Yaş Kişisel Öğretim Simülasyonu
                        </span>
                        <p className="mt-1 text-xs font-semibold leading-relaxed text-emerald-50 sm:text-sm">
                          Bu ekran, okul öncesinde toplanan{" "}
                          <strong>Yaşayan Öğrenme Pasaportunun</strong> öğrenci 7+ yaşa
                          geldiğinde kendi kendine Sokratik öğretimi nasıl kişiselleştirdiğini
                          gösterir. Aynı derste{" "}
                          <strong className="text-amber-300">Ali → Ela → Kerem</strong>{" "}
                          değiştirerek soru farkını canlı görün!
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          stopSpeaking();
                          setViewMode("board");
                        }}
                        className="rounded-xl bg-white/15 px-3.5 py-2 text-xs font-black text-white hover:bg-white/25"
                      >
                        ← 8 Alana Dön
                      </button>
                    </div>

                    <div className="grid gap-5 lg:grid-cols-[0.88fr_1.32fr]">
                      <div className="flex flex-col gap-3 rounded-3xl bg-white p-5 text-slate-800 shadow-lg">
                        <div>
                          <div className="mb-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                            Öğrenci Değiştir & Soru Farkını Gör:
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {students.map((st) => {
                              const topDomainId = getTopObservedDomains(st.metrics, 1)[0];
                              const topMeta = topDomainId
                                ? LEARNING_DOMAINS[topDomainId]
                                : null;
                              const active = st.id === socraticStudent.id;
                              return (
                                <button
                                  key={st.id}
                                  type="button"
                                  onClick={() => {
                                    setSocraticStudentId(st.id);
                                    requestSocraticTurn(
                                      undefined,
                                      timeTravelStage,
                                      selectedTopic,
                                      st
                                    );
                                  }}
                                  className={`flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-extrabold transition ${
                                    active
                                      ? "border-violet-600 bg-violet-600 text-white shadow-sm"
                                      : "border-slate-200 bg-slate-50 text-slate-700 hover:border-violet-300"
                                  }`}
                                >
                                  <span>{st.avatarEmoji}</span>
                                  <span>{st.name}</span>
                                  {topMeta && (
                                    <span
                                      className={`text-[10px] font-bold ${
                                        active ? "text-violet-200" : "text-slate-400"
                                      }`}
                                    >
                                      · {topMeta.shortLabel}
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                      <div className="flex items-center gap-3">
                        <span
                          className="flex h-12 w-12 items-center justify-center rounded-2xl text-2xl"
                          style={{ backgroundColor: socraticStudent.avatarBg }}
                        >
                          {socraticStudent.avatarEmoji}
                        </span>
                        <div>
                          <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-black text-violet-800">
                            YAŞAYAN ÖĞRENME PASAPORTU
                          </span>
                          <h2 className="text-lg font-black text-slate-900">
                            {socraticStudent.name} ·{" "}
                            {timeTravelStage === "primary" ? "8 Yaş" : "12 Yaş"}
                          </h2>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setTimeTravelStage("primary");
                            requestSocraticTurn(undefined, "primary", selectedTopic);
                          }}
                          className={`rounded-xl border p-2 text-left text-xs font-extrabold ${
                            timeTravelStage === "primary"
                              ? "border-violet-600 bg-violet-50 text-violet-900"
                              : "border-slate-200 text-slate-600"
                          }`}
                        >
                          🌱 7–10 Yaş
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setTimeTravelStage("middle_plus");
                            requestSocraticTurn(undefined, "middle_plus", selectedTopic);
                          }}
                          className={`rounded-xl border p-2 text-left text-xs font-extrabold ${
                            timeTravelStage === "middle_plus"
                              ? "border-violet-600 bg-violet-50 text-violet-900"
                              : "border-slate-200 text-slate-600"
                          }`}
                        >
                          🦉 11+ Yaş
                        </button>
                      </div>

                      <div className="space-y-1">
                        {SOCRATIC_TOPICS.map((topic) => (
                          <button
                            key={topic}
                            type="button"
                            onClick={() => {
                              setSelectedTopic(topic);
                              requestSocraticTurn(undefined, timeTravelStage, topic);
                            }}
                            className={`w-full rounded-xl border px-3 py-1.5 text-left text-xs font-bold ${
                              selectedTopic === topic
                                ? "border-emerald-600 bg-emerald-50 text-emerald-950"
                                : "border-slate-200 bg-white text-slate-600"
                            }`}
                          >
                            {topic}
                          </button>
                        ))}
                      </div>

                      <div className="rounded-2xl bg-slate-50 p-3 text-xs">
                        <div className="mb-1.5 flex items-center gap-1 font-black text-slate-700">
                          <Brain className="h-3.5 w-3.5 text-violet-600" />
                          <span>Bağlamsal Geçmiş (Etiket Değil)</span>
                        </div>
                        {socraticTopObserved.map((id) => (
                          <div key={id} className="flex justify-between py-0.5 font-bold">
                            <span>
                              {LEARNING_DOMAINS[id].emoji} {LEARNING_DOMAINS[id].shortLabel}
                            </span>
                            <span style={{ color: LEARNING_DOMAINS[id].color }}>
                              {formatObservationRatio(socraticStudent.metrics[id])}
                            </span>
                          </div>
                        ))}
                        <div className="mt-1 flex justify-between border-t border-slate-200 pt-1 font-bold text-emerald-800">
                          <span>🌱 Keşif: {LEARNING_DOMAINS[socraticExplore].shortLabel}</span>
                          <span>
                            {formatObservationRatio(socraticStudent.metrics[socraticExplore])}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col overflow-hidden rounded-3xl bg-white shadow-lg">
                      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#261b16] px-5 py-3.5 text-[#faf6ee]">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-xl">
                            🧭
                          </span>
                          <div>
                            <h3 className="text-sm font-black">
                              Rota Eğitim · Kendi Kendine Sokratik Öğrenme Rehberi
                            </h3>
                            <p className="text-[11px] text-stone-300">
                              Aktif Motor: {activeModelLabel}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowKeyPanel((v) => !v)}
                          className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-extrabold transition ${
                            hasGeminiKey
                              ? "bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30"
                              : "bg-[#c9971c] text-[#261b16] hover:bg-[#dfae33]"
                          }`}
                        >
                          <ShieldCheck className="h-3.5 w-3.5" />
                          <span>
                            {hasGeminiKey
                              ? "Gemini 3.8 Flash · Bağlı"
                              : "Gemini 3.8 Flash Bağla"}
                          </span>
                        </button>
                      </div>

                      {showKeyPanel && (
                        <div className="border-b border-stone-200 bg-[#fdf8e9] px-5 py-3 text-xs">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-bold text-[#261b16]">
                              Ücretsiz Google AI Studio API Anahtarı (yalnızca bu tarayıcıda saklanır):
                            </span>
                            <a
                              href="https://aistudio.google.com/apikey"
                              target="_blank"
                              rel="noreferrer"
                              className="font-extrabold text-[#a97c14] underline"
                            >
                              Ücretsiz Anahtar Al →
                            </a>
                          </div>
                          <div className="mt-2 flex flex-wrap gap-2">
                            <input
                              type="password"
                              value={geminiKeyInput}
                              onChange={(e) => setGeminiKeyInput(e.target.value)}
                              placeholder="AIza..."
                              className="h-9 flex-1 rounded-xl border border-stone-300 bg-white px-3 text-xs font-semibold text-[#261b16] outline-none focus:border-[#c9971c]"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                setStoredGeminiKey(geminiKeyInput);
                                const active = geminiKeyInput.trim().length > 0;
                                setHasGeminiKey(active);
                                setActiveModelLabel(
                                  active
                                    ? `${GEMINI_MODEL_CANDIDATES[0]} (Hazır)`
                                    : "Yerel Kontrollü Motor"
                                );
                                setShowKeyPanel(false);
                                showToast(
                                  active
                                    ? "Gemini Flash canlı olarak bağlandı!"
                                    : "API anahtarı temizlendi, yerel motor aktif."
                                );
                              }}
                              className="h-9 rounded-xl bg-[#261b16] px-4 text-xs font-extrabold text-[#faf6ee] hover:bg-[#45342b]"
                            >
                              Kaydet & Bağlan
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Classic AI vs Rota Eğitim Socratic Comparison Strip */}
                      <div className="grid gap-2 border-b border-violet-100 bg-violet-50/70 px-5 py-2.5 text-[11px] sm:grid-cols-2">
                        <div className="rounded-xl bg-white/75 px-3 py-1.5 text-slate-500">
                          <strong className="text-slate-700">❌ Klasik Asistan:</strong>{" "}
                          &ldquo;Cevap şudur...&rdquo; (Hazır bilgi verir, öğrenciyi düşündürmez.)
                        </div>
                        <div className="rounded-xl bg-emerald-50 px-3 py-1.5 text-emerald-950">
                          <strong className="text-emerald-800">✅ Rota Sokratik Rehber:</strong>{" "}
                          Öğrenme Pasaportunu okuyarak cevabı{" "}
                          <strong>kendi kendine buldurur</strong> (Ali → Ela → Kerem değiştirip farkı gör!).
                        </div>
                      </div>

                      <div className="min-h-[300px] max-h-[420px] flex-1 space-y-3 overflow-y-auto bg-slate-50 p-5">
                        {messages.map((msg, idx) => (
                          <div
                            key={idx}
                            className={`flex flex-col ${
                              msg.role === "student" ? "items-end" : "items-start"
                            }`}
                          >
                            <div
                              className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm shadow-xs ${
                                msg.role === "student"
                                  ? "bg-emerald-700 font-bold text-white"
                                  : "bg-white font-semibold text-slate-800"
                              }`}
                            >
                              {msg.content}
                              {msg.classroomFollowUp && (
                                <div className="mt-2 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-extrabold text-emerald-900">
                                  🧪 {msg.classroomFollowUp}
                                </div>
                              )}
                            </div>
                            {msg.pedagogicalReason && (
                              <div className="mt-1 max-w-[88%] rounded-xl bg-amber-50 px-3 py-1 text-[11px] font-bold text-amber-900">
                                🧠 {msg.pedagogicalReason}
                              </div>
                            )}
                          </div>
                        ))}
                        {isLoadingTurn && (
                          <div className="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-xs font-bold text-violet-700">
                            <Sparkles className="h-4 w-4 animate-spin" />
                            <span>Hazırlanıyor...</span>
                          </div>
                        )}
                      </div>

                      <div className="border-t border-slate-100 p-3.5">
                        {quickReplies.length > 0 && (
                          <div className="mb-2.5 flex flex-wrap gap-1.5">
                            {quickReplies.map((reply, idx) => (
                              <button
                                key={idx}
                                type="button"
                                disabled={isLoadingTurn}
                                onClick={() => requestSocraticTurn(reply)}
                                className="rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-xs font-bold text-violet-900 hover:bg-violet-100"
                              >
                                {reply}
                              </button>
                            ))}
                          </div>
                        )}
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            if (!studentInput.trim() || isLoadingTurn) return;
                            requestSocraticTurn(studentInput.trim());
                          }}
                          className="flex gap-2"
                        >
                          <input
                            type="text"
                            value={studentInput}
                            onChange={(e) => setStudentInput(e.target.value)}
                            placeholder={`${socraticStudent.name} olarak yanıtla...`}
                            className="h-10 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm outline-none focus:border-violet-500 focus:bg-white"
                          />
                          <button
                            type="submit"
                            disabled={isLoadingTurn || !studentInput.trim()}
                            className="inline-flex h-10 items-center gap-1 rounded-xl bg-violet-700 px-4 text-xs font-black text-white hover:bg-violet-800 disabled:opacity-40"
                          >
                            <Send className="h-3.5 w-3.5" />
                            <span>Gönder</span>
                          </button>
                        </form>
                      </div>
                    </div>
                  </div>
                  </div>
                )}
              </div>

              {/* CHALK TRAY AT BOTTOM OF SMARTBOARD (matching mockup!) */}
              <div className="mt-2 flex items-center justify-between px-4 pb-0.5 text-slate-300">
                <div className="hidden text-[11px] font-bold text-slate-400 sm:block">
                  Rota Eğitim Akıllı Tahta · Tüm Sınıf Modu
                </div>
                <div className="mx-auto flex items-center gap-2">
                  <span className="h-2 w-10 rounded-full bg-amber-300 shadow-xs" />
                  <span className="h-2 w-10 rounded-full bg-emerald-400 shadow-xs" />
                  <span className="h-2 w-10 rounded-full bg-sky-400 shadow-xs" />
                  <span className="h-2.5 w-14 rounded-md bg-slate-400/80 shadow-xs" />
                </div>
                <div className="hidden items-center gap-2 text-xs text-slate-400 sm:flex">
                  <span>🔊</span>
                  <span>⏻</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function PlayPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f6f1e7] p-12 text-center font-bold text-slate-500">
          Sınıf tahtası hazırlanıyor...
        </div>
      }
    >
      <PlayWorkspace />
    </Suspense>
  );
}
