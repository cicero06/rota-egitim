"use client";

import React from "react";

export function SincapSvg({
  mood = "happy",
  className = "h-36 w-36 sm:h-44 sm:w-44",
}: {
  mood?: "curious" | "happy";
  className?: string;
}) {
  return (
    <svg viewBox="0 0 190 190" className={`drop-shadow-md ${className}`} aria-label="Sincap Fındık">
      {/* Big fluffy tail */}
      <path
        d="M126 146 C172 138, 178 64, 134 44 C106 32, 92 64, 114 82 C130 94, 124 120, 112 132 Z"
        fill="#d97706"
        stroke="#92400e"
        strokeWidth="3.5"
      />
      <path
        d="M132 130 C156 120, 158 76, 134 62"
        stroke="#fbbf24"
        strokeWidth="6"
        strokeLinecap="round"
        fill="none"
        opacity="0.55"
      />
      {/* Body */}
      <ellipse cx="86" cy="134" rx="34" ry="38" fill="#ea580c" stroke="#9a3412" strokeWidth="3" />
      <ellipse cx="78" cy="138" rx="18" ry="24" fill="#fde68a" />
      {/* Ears */}
      <ellipse cx="64" cy="54" rx="9" ry="15" transform="rotate(-12 64 54)" fill="#ea580c" stroke="#9a3412" strokeWidth="2.5" />
      <ellipse cx="104" cy="54" rx="9" ry="15" transform="rotate(12 104 54)" fill="#ea580c" stroke="#9a3412" strokeWidth="2.5" />
      {/* Head */}
      <circle cx="84" cy="84" r="32" fill="#f97316" stroke="#9a3412" strokeWidth="3" />
      {/* Eyes */}
      <circle cx="72" cy="80" r="5.5" fill="#1e293b" />
      <circle cx="96" cy="80" r="5.5" fill="#1e293b" />
      <circle cx="74" cy="78" r="2" fill="#ffffff" />
      <circle cx="98" cy="78" r="2" fill="#ffffff" />
      {/* Cheeks */}
      <ellipse cx="60" cy="90" rx="6" ry="3.5" fill="#fb7185" opacity="0.5" />
      <ellipse cx="108" cy="90" rx="6" ry="3.5" fill="#fb7185" opacity="0.5" />
      {/* Nose */}
      <ellipse cx="84" cy="88" rx="4.5" ry="3" fill="#431407" />
      {/* Mouth */}
      {mood === "curious" ? (
        <circle cx="84" cy="98" r="3.8" fill="#7c2d12" />
      ) : (
        <path d="M75 95 Q84 105 93 95" stroke="#431407" strokeWidth="3" strokeLinecap="round" fill="none" />
      )}
      {/* Little hazelnut held in paws */}
      <circle cx="78" cy="136" r="11" fill="#b45309" stroke="#78350f" strokeWidth="2.5" />
      <path d="M68 132 Q78 122 88 132" fill="#78350f" />
    </svg>
  );
}
