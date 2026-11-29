"use client";

import React from "react";

/**
 * Sürekli Meşe Ormanı hikâye dünyası için vektörel sahne çizimleri.
 * Pofuduk, Baykuş ve orman arka planı tüm 4 sahnede aynı görsel kimliği korur.
 */
export function ForestBackdrop({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex w-full flex-1 flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-b from-[#d8f0d8] via-[#e7f5df] to-[#c4e3b5]">
      {/* Soft sky sun & distant hills */}
      <svg
        viewBox="0 0 1200 500"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        {/* Warm sun glow */}
        <circle cx="980" cy="88" r="54" fill="#fde68a" opacity="0.7" />
        <circle cx="980" cy="88" r="34" fill="#fcd34d" opacity="0.85" />

        {/* Distant soft hills */}
        <path
          d="M0 320 Q250 230 520 300 T1200 280 L1200 500 L0 500 Z"
          fill="#a9d69a"
          opacity="0.6"
        />
        <path
          d="M0 370 Q340 295 680 355 T1200 340 L1200 500 L0 500 Z"
          fill="#8cc47d"
          opacity="0.75"
        />

        {/* Winding sandy forest path */}
        <path
          d="M520 500 Q570 400 660 355 Q740 320 820 300 L860 305 Q765 340 700 390 Q635 440 620 500 Z"
          fill="#f3e2c2"
          opacity="0.9"
        />

        {/* Left background trees */}
        <rect x="75" y="210" width="24" height="150" rx="8" fill="#8b5a2b" />
        <circle cx="87" cy="185" r="58" fill="#5da654" />
        <circle cx="130" cy="210" r="42" fill="#4f9447" />

        <rect x="185" y="240" width="20" height="125" rx="8" fill="#7c4d24" />
        <circle cx="195" cy="215" r="48" fill="#6db560" />

        {/* Right background trees */}
        <rect x="1065" y="205" width="24" height="155" rx="8" fill="#8b5a2b" />
        <circle cx="1077" cy="185" r="62" fill="#559e4c" />
        <circle cx="1030" cy="210" r="44" fill="#6bb35e" />
      </svg>

      <div className="relative z-10 flex h-full w-full flex-1 flex-col items-center justify-center p-4 sm:p-6">
        {children}
      </div>
    </div>
  );
}

export function PofudukSvg({
  mood = "curious",
  holdingCarrot = false,
  className = "h-40 w-36 sm:h-48 sm:w-44",
}: {
  mood?: "sad" | "curious" | "happy";
  holdingCarrot?: boolean;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 180 210" className={`drop-shadow-md ${className}`} aria-label="Tavşan Pofuduk">
      {/* Left Ear */}
      <ellipse cx="66" cy="48" rx="14" ry="42" transform="rotate(-8 66 48)" fill="#fffdf9" stroke="#e2d9cc" strokeWidth="3" />
      <ellipse cx="66" cy="50" rx="7" ry="28" transform="rotate(-8 66 50)" fill="#fbcfe8" />
      {/* Right Ear */}
      <ellipse cx="112" cy="48" rx="14" ry="42" transform="rotate(8 112 48)" fill="#fffdf9" stroke="#e2d9cc" strokeWidth="3" />
      <ellipse cx="112" cy="50" rx="7" ry="28" transform="rotate(8 112 50)" fill="#fbcfe8" />
      {/* Body */}
      <ellipse cx="90" cy="154" rx="44" ry="46" fill="#fffdf9" stroke="#e2d9cc" strokeWidth="3" />
      {/* Cute fluffy tail */}
      <circle cx="132" cy="166" r="13" fill="#ffffff" stroke="#e2d9cc" strokeWidth="2.5" />
      {/* Head */}
      <circle cx="90" cy="102" r="38" fill="#fffdf9" stroke="#e2d9cc" strokeWidth="3" />
      {/* Eyes */}
      <circle cx="75" cy="98" r="5.5" fill="#2c1a0e" />
      <circle cx="105" cy="98" r="5.5" fill="#2c1a0e" />
      <circle cx="77" cy="96" r="2" fill="#ffffff" />
      <circle cx="107" cy="96" r="2" fill="#ffffff" />
      {/* Rosy cheeks */}
      <ellipse cx="62" cy="108" rx="6.5" ry="4" fill="#fda4af" opacity="0.55" />
      <ellipse cx="118" cy="108" rx="6.5" ry="4" fill="#fda4af" opacity="0.55" />
      {/* Pink nose */}
      <ellipse cx="90" cy="107" rx="4.5" ry="3.2" fill="#f472b6" />
      {/* Mouth by mood */}
      {mood === "sad" && (
        <path d="M81 120 Q90 113 99 120" stroke="#78350f" strokeWidth="3" strokeLinecap="round" fill="none" />
      )}
      {mood === "curious" && (
        <circle cx="90" cy="117" r="4" fill="#9a3412" />
      )}
      {mood === "happy" && (
        <path d="M80 114 Q90 125 100 114" stroke="#78350f" strokeWidth="3.2" strokeLinecap="round" fill="none" />
      )}
      {/* Little paws */}
      <ellipse cx="66" cy="154" rx="11" ry="8" fill="#fffdf9" stroke="#e2d9cc" strokeWidth="2.5" />
      <ellipse cx="114" cy="154" rx="11" ry="8" fill="#fffdf9" stroke="#e2d9cc" strokeWidth="2.5" />
      {/* Optional carrot held happily */}
      {holdingCarrot && (
        <g transform="translate(106, 118) rotate(18)">
          <path d="M12 0 L24 44 Q12 52 0 44 Z" fill="#f97316" stroke="#c2410c" strokeWidth="2" />
          <path d="M8 2 Q4 -12 12 -14 Q16 -12 14 2" fill="#22c55e" />
          <path d="M14 2 Q22 -10 26 -4 Q20 4 15 2" fill="#16a34a" />
        </g>
      )}
    </svg>
  );
}

export function BaykusSvg({
  className = "h-36 w-36 sm:h-44 sm:w-44",
}: {
  className?: string;
}) {
  return (
    <svg viewBox="0 0 180 190" className={`drop-shadow-md ${className}`} aria-label="Bilge Baykuş">
      {/* Branch */}
      <path d="M15 152 Q95 144 170 154" stroke="#784421" strokeWidth="14" strokeLinecap="round" fill="none" />
      {/* Owl Body */}
      <ellipse cx="90" cy="100" rx="44" ry="54" fill="#9a6b43" stroke="#6b4423" strokeWidth="3" />
      {/* Belly feathers */}
      <ellipse cx="90" cy="118" rx="28" ry="30" fill="#e7d3b7" />
      <path d="M76 112 Q80 118 84 112 M92 112 Q96 118 100 112 M84 126 Q88 132 92 126" stroke="#b08968" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      {/* Wings */}
      <ellipse cx="48" cy="108" rx="12" ry="28" transform="rotate(10 48 108)" fill="#7d5230" />
      <ellipse cx="132" cy="108" rx="12" ry="28" transform="rotate(-10 132 108)" fill="#7d5230" />
      {/* Ear tufts */}
      <polygon points="56,56 68,42 74,62" fill="#7d5230" />
      <polygon points="124,56 112,42 106,62" fill="#7d5230" />
      {/* Big owl eyes */}
      <circle cx="72" cy="76" r="18" fill="#fffbeb" stroke="#6b4423" strokeWidth="2.5" />
      <circle cx="108" cy="76" r="18" fill="#fffbeb" stroke="#6b4423" strokeWidth="2.5" />
      <circle cx="72" cy="76" r="8" fill="#1e293b" />
      <circle cx="108" cy="76" r="8" fill="#1e293b" />
      <circle cx="75" cy="73" r="2.5" fill="#ffffff" />
      <circle cx="111" cy="73" r="2.5" fill="#ffffff" />
      {/* Golden glasses */}
      <circle cx="72" cy="76" r="19" fill="none" stroke="#d97706" strokeWidth="2.5" />
      <circle cx="108" cy="76" r="19" fill="none" stroke="#d97706" strokeWidth="2.5" />
      <line x1="91" y1="76" x2="89" y2="76" stroke="#d97706" strokeWidth="3" />
      {/* Beak */}
      <polygon points="84,88 96,88 90,101" fill="#f59e0b" stroke="#b45309" strokeWidth="2" />
      {/* Feet on branch */}
      <path d="M74 146 L70 156 M78 146 L78 156 M102 146 L102 156 M106 146 L110 156" stroke="#d97706" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

export function InteractiveTreeSvg({
  variant,
  revealedCarrot = false,
}: {
  variant: "small-green" | "big-yellow" | "tall-pine";
  revealedCarrot?: boolean;
}) {
  return (
    <svg viewBox="0 0 180 210" className="h-40 w-36 sm:h-48 sm:w-44">
      {/* Ground shadow */}
      <ellipse cx="90" cy="192" rx="52" ry="10" fill="#cbd5e1" opacity="0.55" />

      {variant === "small-green" && (
        <>
          <rect x="81" y="138" width="18" height="52" rx="6" fill="#8b5a2b" />
          <circle cx="90" cy="112" r="36" fill="#6ab04c" />
          <circle cx="68" cy="126" r="24" fill="#5da041" />
          <circle cx="112" cy="126" r="24" fill="#5da041" />
        </>
      )}

      {variant === "big-yellow" && (
        <>
          <rect x="78" y="118" width="24" height="72" rx="8" fill="#8b5a2b" />
          <circle cx="90" cy="78" r="56" fill="#eab308" />
          <circle cx="56" cy="102" r="36" fill="#facc15" />
          <circle cx="124" cy="102" r="36" fill="#eab308" />
          <circle cx="76" cy="64" r="18" fill="#fde047" opacity="0.55" />
          {revealedCarrot && (
            <g transform="translate(112, 138) rotate(14)">
              <path d="M14 0 L28 46 Q14 54 0 46 Z" fill="#f97316" stroke="#c2410c" strokeWidth="2.5" />
              <path d="M10 2 Q5 -14 14 -16 Q18 -12 16 2" fill="#22c55e" />
              <path d="M16 2 Q26 -10 30 -4 Q22 4 17 2" fill="#16a34a" />
            </g>
          )}
        </>
      )}

      {variant === "tall-pine" && (
        <>
          <rect x="81" y="142" width="18" height="48" rx="6" fill="#784421" />
          <polygon points="90,26 44,94 136,94" fill="#1f6e43" />
          <polygon points="90,64 36,132 144,132" fill="#257f4d" />
          <polygon points="90,100 30,162 150,162" fill="#2d8f58" />
        </>
      )}
    </svg>
  );
}
