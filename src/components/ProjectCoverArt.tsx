"use client";

import type { ProjectCategory } from "@/types/portfolio";

interface ProjectCoverArtProps {
  index: number;
  category: ProjectCategory;
  categoryLabel: string;
  period: string;
  coverImage?: string;
  title: string;
}

export function ProjectCoverArt({
  index,
  category,
  categoryLabel,
  period,
  coverImage,
  title,
}: ProjectCoverArtProps) {
  const num = String(index + 1).padStart(2, "0");

  if (coverImage) {
    return (
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--bg-secondary)]">
        <img
          src={coverImage}
          alt={title}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#2b1d20]/45 via-transparent to-transparent" />
        <span className="absolute left-4 top-4 rounded-full bg-[#faf7f2]/90 px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-[#702d43] backdrop-blur-sm">
          {num} · {categoryLabel}
        </span>
      </div>
    );
  }

  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden bg-gradient-to-br from-[#f3ece4] via-[#e8cfcb]/65 to-[#dfd1c8] p-6 transition-transform duration-700 ease-out group-hover:scale-[1.01] dark:from-[#261a1e] dark:via-[#362028] dark:to-[#22171b]">
      {/* Subtle editorial architectural SVG motifs strictly in Burgundy / Rose Champagne / Taupe */}
      <svg
        viewBox="0 0 400 250"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-55 dark:opacity-35"
      >
        {category === "dev" && (
          <g fill="none" stroke="#702D43" strokeWidth="1">
            <rect x="28" y="34" width="160" height="104" rx="6" opacity="0.45" />
            <line x1="28" y1="56" x2="188" y2="56" opacity="0.35" />
            <line x1="48" y1="78" x2="140" y2="78" strokeWidth="1.5" opacity="0.55" />
            <line x1="48" y1="96" x2="116" y2="96" opacity="0.4" />
            <line x1="48" y1="114" x2="156" y2="114" opacity="0.3" />
            <circle cx="315" cy="145" r="78" opacity="0.25" />
            <circle cx="315" cy="145" r="46" opacity="0.35" />
          </g>
        )}
        {category === "finance" && (
          <g fill="none" stroke="#702D43" strokeWidth="1.2">
            <line x1="36" y1="205" x2="364" y2="205" opacity="0.3" />
            <line x1="36" y1="155" x2="364" y2="155" strokeDasharray="3 5" opacity="0.25" />
            <line x1="36" y1="105" x2="364" y2="105" strokeDasharray="3 5" opacity="0.25" />
            <path
              d="M42 190 C95 170, 128 130, 185 142 C240 154, 275 82, 355 68"
              strokeWidth="1.8"
              opacity="0.6"
            />
            <circle cx="185" cy="142" r="4" fill="#702D43" opacity="0.65" />
            <circle cx="355" cy="68" r="4.5" fill="#702D43" opacity="0.75" />
          </g>
        )}
        {category === "management" && (
          <g fill="none" stroke="#702D43" strokeWidth="1.1">
            <rect x="44" y="64" width="110" height="22" rx="11" opacity="0.45" />
            <rect x="118" y="106" width="150" height="22" rx="11" opacity="0.55" />
            <rect x="206" y="148" width="142" height="22" rx="11" opacity="0.45" />
            <line x1="154" y1="75" x2="154" y2="106" strokeDasharray="2 3" opacity="0.4" />
            <line x1="268" y1="117" x2="268" y2="148" strokeDasharray="2 3" opacity="0.4" />
          </g>
        )}
        {category === "social" && (
          <g fill="none" stroke="#702D43" strokeWidth="1.1">
            <circle cx="170" cy="128" r="64" opacity="0.35" />
            <circle cx="235" cy="128" r="64" opacity="0.45" />
            <circle cx="202" cy="84" r="42" opacity="0.25" />
          </g>
        )}
        {category === "data" && (
          <g fill="none" stroke="#702D43" strokeWidth="1.1">
            <rect x="64" y="140" width="28" height="60" rx="3" opacity="0.35" />
            <rect x="116" y="110" width="28" height="90" rx="3" opacity="0.45" />
            <rect x="168" y="84" width="28" height="116" rx="3" opacity="0.55" />
            <rect x="220" y="122" width="28" height="78" rx="3" opacity="0.4" />
            <rect x="272" y="64" width="28" height="136" rx="3" opacity="0.6" />
          </g>
        )}
      </svg>

      <div className="relative z-10 flex h-full flex-col justify-between">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full border border-[#702d43]/20 bg-[#faf7f2]/85 px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-[#702d43] backdrop-blur-sm dark:border-[#e8cfcb]/25 dark:bg-[#171012]/70 dark:text-[#e8cfcb]">
            {categoryLabel}
          </span>
          <span className="font-mono text-[11px] tracking-wider text-[#5c4b47] dark:text-[#d7cac4]">
            {period}
          </span>
        </div>

        <div className="flex items-end justify-between">
          <span className="font-serif text-6xl font-light italic leading-none text-[#702d43]/25 dark:text-[#e8cfcb]/20">
            {num}
          </span>
          <span className="h-[1px] w-16 bg-[#702d43]/35 dark:bg-[#e8cfcb]/35" />
        </div>
      </div>
    </div>
  );
}
