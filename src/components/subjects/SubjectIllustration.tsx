"use client";

import Image from "next/image";
import { useId } from "react";
import { cn } from "@/lib/utils";
import type { DomainId } from "@/types/academic";

const TRACK_BACKDROPS: Record<DomainId, string> = {
  cse: "/assets/images/track-cse.jpg",
  "cse-ai": "/assets/images/track-cse-ai.jpg",
  "cse-cs": "/assets/images/track-cse-cs.jpg",
};

interface SubjectIllustrationProps {
  paperCode: string;
  paperName: string;
  domainId: DomainId;
  paperType?: string;
  className?: string;
  variant?: "card" | "hero";
}

/**
 * High-craft bespoke SVG academic cover illustrations uniquely themed
 * for every subject in the existing MAKAUT catalog. Zero broken image URLs,
 * sharp on every Retina display, lightweight for mobile performance.
 */
function renderArtwork(paperCode: string, ids: { cyan: string; violet: string; stroke: string }) {
  const code = paperCode.toUpperCase();
  const glowCyan = `url(#${ids.cyan})`;
  const glowViolet = `url(#${ids.violet})`;
  const strokeNeon = `url(#${ids.stroke})`;

  if (code === "PEC-CS701B") {
    // Cloud Computing
    return (
      <g>
        <circle cx="240" cy="110" r="68" fill={glowCyan} opacity="0.55" />
        {/* Data links */}
        <path
          d="M120 165 L195 125 M360 165 L285 125 M240 165 L240 132"
          stroke="#00f0ff"
          strokeWidth="2"
          strokeDasharray="5 5"
          opacity="0.7"
        />
        {/* Server nodes */}
        {[100, 220, 340].map((x) => (
          <g key={x} transform={`translate(${x}, 158)`}>
            <rect
              width="40"
              height="24"
              rx="6"
              fill="#0b142d"
              stroke="#00f0ff"
              strokeWidth="1.8"
            />
            <circle cx="10" cy="12" r="2.5" fill="#00f0ff" />
            <rect x="18" y="10" width="14" height="4" rx="2" fill="#38bdf8" opacity="0.7" />
          </g>
        ))}
        {/* Cloud shape */}
        <path
          d="M175 130h128c22 0 40-16 40-36 0-18-14-33-32-36-7-24-30-42-57-42-31 0-56 22-59 51-19 2-34 16-34 34 0 16 14 29 30 29z"
          transform="translate(0, 6)"
          fill="#0c1d40"
          stroke="#00f0ff"
          strokeWidth="2.4"
        />
        <path
          d="M210 92 L240 72 L270 92 L240 112 Z"
          fill="rgba(0,240,255,0.22)"
          stroke="#a855f7"
          strokeWidth="1.8"
        />
        <circle cx="240" cy="92" r="5" fill="#00f0ff" />
      </g>
    );
  }

  if (code === "PEC-CS702E") {
    // Cyber Security
    return (
      <g>
        <circle cx="240" cy="108" r="76" fill={glowCyan} opacity="0.5" />
        {/* Concentric radar rings */}
        <circle cx="240" cy="108" r="68" fill="none" stroke="#00f0ff" strokeOpacity="0.25" strokeDasharray="4 6" />
        <circle cx="240" cy="108" r="48" fill="none" stroke="#8b5cf6" strokeOpacity="0.4" />
        {/* Cyber nodes */}
        <path
          d="M120 75 L186 96 M360 75 L294 96 M125 152 L192 128 M355 152 L288 128"
          stroke="#00f0ff"
          strokeWidth="1.6"
          opacity="0.6"
        />
        {[
          [116, 75],
          [364, 75],
          [122, 152],
          [358, 152],
        ].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="5" fill="#0b142d" stroke="#00f0ff" strokeWidth="2" />
        ))}
        {/* Shield */}
        <path
          d="M240 42 L296 64 V108 C296 144 271 168 240 180 C209 168 184 144 184 108 V64 Z"
          fill="#0c1b3b"
          stroke={strokeNeon}
          strokeWidth="3"
        />
        {/* Padlock inside shield */}
        <path
          d="M225 104 V92 C225 83 231 77 240 77 C249 77 255 83 255 92 V104"
          fill="none"
          stroke="#00f0ff"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <rect
          x="217"
          y="102"
          width="46"
          height="36"
          rx="7"
          fill="#061026"
          stroke="#00f0ff"
          strokeWidth="2.4"
        />
        <circle cx="240" cy="117" r="4.5" fill="#a855f7" />
        <rect x="238" y="120" width="4" height="9" rx="2" fill="#00f0ff" />
      </g>
    );
  }

  if (code === "OECCS701B") {
    // Multimedia Systems
    return (
      <g>
        <circle cx="240" cy="108" r="74" fill={glowViolet} opacity="0.5" />
        {/* Media frame */}
        <rect
          x="130"
          y="46"
          width="220"
          height="122"
          rx="14"
          fill="#0b1530"
          stroke="#38bdf8"
          strokeWidth="2.4"
        />
        {/* Play triangle */}
        <polygon
          points="224,84 224,132 266,108"
          fill="rgba(0,240,255,0.22)"
          stroke="#00f0ff"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        {/* Audio waveform bars */}
        {[-1, 0, 1, 2, 3, 4, 5].map((i) => {
          const heights = [18, 34, 24, 48, 28, 38, 18];
          const h = heights[i + 1];
          return (
            <rect
              key={`l-${i}`}
              x={94 - i * 8}
              y={108 - h / 2}
              width="4"
              height={h}
              rx="2"
              fill={i % 2 === 0 ? "#00f0ff" : "#8b5cf6"}
              opacity="0.85"
            />
          );
        })}
        {[-1, 0, 1, 2, 3, 4, 5].map((i) => {
          const heights = [18, 34, 24, 48, 28, 38, 18];
          const h = heights[i + 1];
          return (
            <rect
              key={`r-${i}`}
              x={382 + i * 8}
              y={108 - h / 2}
              width="4"
              height={h}
              rx="2"
              fill={i % 2 === 0 ? "#a855f7" : "#38bdf8"}
              opacity="0.85"
            />
          );
        })}
        {/* Timeline bar */}
        <rect x="150" y="146" width="180" height="6" rx="3" fill="#172a57" />
        <rect x="150" y="146" width="108" height="6" rx="3" fill={strokeNeon} />
        <circle cx="258" cy="149" r="6" fill="#00f0ff" />
      </g>
    );
  }

  if (code === "HSMC701") {
    // Project Management & Entrepreneurship
    return (
      <g>
        <circle cx="240" cy="108" r="74" fill={glowViolet} opacity="0.48" />
        {/* Rising bars / Gantt */}
        {[
          { x: 140, h: 42, c: "#3b82f6" },
          { x: 186, h: 66, c: "#00f0ff" },
          { x: 232, h: 52, c: "#8b5cf6" },
          { x: 278, h: 86, c: "#00f0ff" },
          { x: 324, h: 108, c: "#a855f7" },
        ].map((bar) => (
          <rect
            key={bar.x}
            x={bar.x}
            y={166 - bar.h}
            width="28"
            height={bar.h}
            rx="6"
            fill={bar.c}
            fillOpacity="0.28"
            stroke={bar.c}
            strokeWidth="2"
          />
        ))}
        {/* Growth curve */}
        <path
          d="M132 136 L198 102 L248 112 L338 48"
          fill="none"
          stroke="#00f0ff"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <polygon points="338,48 320,50 331,64" fill="#00f0ff" />
        {[
          [132, 136],
          [198, 102],
          [248, 112],
        ].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="5" fill="#0b142d" stroke="#00f0ff" strokeWidth="2.5" />
        ))}
        <line x1="120" y1="168" x2="365" y2="168" stroke="#64748b" strokeWidth="2" />
      </g>
    );
  }

  if (code === "PECICB701A") {
    // Digital Forensics
    return (
      <g>
        <circle cx="235" cy="105" r="76" fill={glowCyan} opacity="0.52" />
        {/* Evidence matrix / hex lines */}
        <rect x="115" y="48" width="160" height="122" rx="12" fill="#09142c" stroke="#1e3a5f" strokeWidth="2" />
        {[68, 86, 104, 122, 140].map((y, idx) => (
          <rect
            key={y}
            x="132"
            y={y}
            width={idx % 2 === 0 ? 105 : 78}
            height="6"
            rx="3"
            fill={idx === 2 ? "#00f0ff" : "#38bdf8"}
            opacity={idx === 2 ? "0.9" : "0.35"}
          />
        ))}
        {/* Magnifier glass */}
        <line x1="292" y1="142" x2="342" y2="180" stroke={strokeNeon} strokeWidth="10" strokeLinecap="round" />
        <circle cx="255" cy="108" r="46" fill="rgba(0,240,255,0.08)" stroke="#00f0ff" strokeWidth="4" />
        {/* Fingerprint arcs inside glass */}
        <path
          d="M236 116 C236 96 274 96 274 116"
          fill="none"
          stroke="#a855f7"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M244 118 C244 104 266 104 266 118"
          fill="none"
          stroke="#00f0ff"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M229 108 C229 84 281 84 281 108"
          fill="none"
          stroke="#38bdf8"
          strokeWidth="1.8"
          strokeLinecap="round"
          opacity="0.7"
        />
      </g>
    );
  }

  if (code === "PECICB702B") {
    // Malware Analysis
    return (
      <g>
        <circle cx="240" cy="108" r="76" fill={glowViolet} opacity="0.52" />
        {/* Sandbox octagon */}
        <polygon
          points="204,42 276,42 326,84 326,134 276,174 204,174 154,134 154,84"
          fill="#0b132b"
          stroke="#a855f7"
          strokeWidth="2.4"
        />
        <polygon
          points="212,54 268,54 310,88 310,128 268,162 212,162 170,128 170,88"
          fill="none"
          stroke="#00f0ff"
          strokeWidth="1.4"
          strokeDasharray="6 4"
        />
        {/* Abstract cyber bug / node emblem */}
        <ellipse cx="240" cy="112" rx="22" ry="30" fill="#171036" stroke="#00f0ff" strokeWidth="2.5" />
        <circle cx="240" cy="76" r="12" fill="#171036" stroke="#a855f7" strokeWidth="2.5" />
        <path
          d="M218 98 L194 86 M262 98 L286 86 M218 116 L188 116 M262 116 L292 116 M220 132 L196 146 M260 132 L284 146"
          stroke="#00f0ff"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {/* Scanner beam */}
        <line x1="168" y1="108" x2="312" y2="108" stroke="#f43f5e" strokeWidth="2" opacity="0.85" />
      </g>
    );
  }

  if (code === "PROJICB781") {
    // Project I (SS)
    return (
      <g>
        <circle cx="240" cy="108" r="76" fill={glowCyan} opacity="0.48" />
        {/* Layered blueprint cards */}
        <rect x="135" y="60" width="160" height="106" rx="10" fill="#09152e" stroke="#3b82f6" strokeWidth="2" opacity="0.7" />
        <rect x="175" y="42" width="170" height="114" rx="12" fill="#0d1d3d" stroke="#00f0ff" strokeWidth="2.4" />
        {/* Wireframe diagram inside blueprint */}
        <rect x="195" y="60" width="44" height="30" rx="6" fill="rgba(0,240,255,0.2)" stroke="#00f0ff" strokeWidth="1.6" />
        <rect x="281" y="60" width="44" height="30" rx="6" fill="rgba(139,92,246,0.22)" stroke="#a855f7" strokeWidth="1.6" />
        <rect x="238" y="110" width="44" height="30" rx="6" fill="rgba(59,130,246,0.25)" stroke="#38bdf8" strokeWidth="1.6" />
        <path
          d="M239 75 H281 M217 90 L248 110 M303 90 L272 110"
          stroke="#00f0ff"
          strokeWidth="2"
        />
        {/* Check badge */}
        <circle cx="348" cy="148" r="20" fill="#061026" stroke="#34d399" strokeWidth="2.6" />
        <path d="M339 148 L346 155 L358 141" fill="none" stroke="#34d399" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    );
  }

  if (code === "OECICB701A") {
    // Soft Skill and Interpersonal Communication
    return (
      <g>
        <circle cx="240" cy="108" r="76" fill={glowViolet} opacity="0.48" />
        {/* Back speech bubble */}
        <path
          d="M225 60 H335 C347 60 356 69 356 80 V120 C356 131 347 140 335 140 H282 L256 164 V140 H225 C213 140 204 131 204 120 V80 C204 69 213 60 225 60 Z"
          fill="#0b1533"
          stroke="#a855f7"
          strokeWidth="2.4"
        />
        {/* Front speech bubble */}
        <path
          d="M142 82 H246 C257 82 266 91 266 102 V136 C266 147 257 156 246 156 H204 L178 178 V156 H142 C131 156 122 147 122 136 V102 C122 91 131 82 142 82 Z"
          fill="#081a38"
          stroke="#00f0ff"
          strokeWidth="2.6"
        />
        <line x1="146" y1="108" x2="240" y2="108" stroke="#00f0ff" strokeWidth="3" strokeLinecap="round" />
        <line x1="146" y1="126" x2="218" y2="126" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
        <circle cx="305" cy="96" r="5" fill="#a855f7" />
        <circle cx="323" cy="96" r="5" fill="#00f0ff" />
        <circle cx="287" cy="96" r="5" fill="#38bdf8" />
      </g>
    );
  }

  if (code === "PEC-AI701B") {
    // Computer Vision
    return (
      <g>
        <circle cx="240" cy="108" r="78" fill={glowViolet} opacity="0.54" />
        {/* Corner reticle brackets */}
        <path
          d="M140 72 V50 H168 M340 72 V50 H312 M140 144 V166 H168 M340 144 V166 H312"
          fill="none"
          stroke="#00f0ff"
          strokeWidth="3"
          strokeLinecap="round"
        />
        {/* Eye outline */}
        <path
          d="M150 108 C178 62 302 62 330 108 C302 154 178 154 150 108 Z"
          fill="#0b1430"
          stroke={strokeNeon}
          strokeWidth="3"
        />
        {/* Iris & Pupil */}
        <circle cx="240" cy="108" r="34" fill="rgba(139,92,246,0.22)" stroke="#a855f7" strokeWidth="2.5" />
        <circle cx="240" cy="108" r="18" fill="#050914" stroke="#00f0ff" strokeWidth="2.8" />
        <circle cx="240" cy="108" r="7" fill="#00f0ff" />
        <circle cx="248" cy="99" r="3" fill="#ffffff" />
      </g>
    );
  }

  if (code === "PEC-AI702A") {
    // Robotics
    return (
      <g>
        <circle cx="240" cy="108" r="76" fill={glowViolet} opacity="0.5" />
        {/* Base platform */}
        <rect x="132" y="162" width="120" height="16" rx="6" fill="#0c1b3b" stroke="#00f0ff" strokeWidth="2.2" />
        {/* Robotic arm segments */}
        <line x1="192" y1="162" x2="170" y2="108" stroke="#38bdf8" strokeWidth="14" strokeLinecap="round" />
        <line x1="170" y1="108" x2="262" y2="72" stroke="#a855f7" strokeWidth="12" strokeLinecap="round" />
        <line x1="262" y1="72" x2="314" y2="104" stroke="#00f0ff" strokeWidth="10" strokeLinecap="round" />
        {/* Joints */}
        {[
          [192, 162, 11],
          [170, 108, 12],
          [262, 72, 10],
          [314, 104, 8],
        ].map(([cx, cy, r]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill="#050914" stroke="#00f0ff" strokeWidth="3" />
        ))}
        {/* Gripper */}
        <path
          d="M320 96 L342 84 M320 112 L342 124 M342 84 L350 94 M342 124 L350 114"
          fill="none"
          stroke="#00f0ff"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        {/* Floating target cube */}
        <rect x="336" y="138" width="22" height="22" rx="4" fill="rgba(139,92,246,0.28)" stroke="#a855f7" strokeWidth="2" />
      </g>
    );
  }

  // OEC-AI701C — E-commerce and ERP (and default fallback)
  return (
    <g>
      <circle cx="240" cy="108" r="76" fill={glowCyan} opacity="0.5" />
      {/* ERP connected rings / modules */}
      <path
        d="M240 60 L306 94 L306 142 L240 176 L174 142 L174 94 Z"
        fill="#0b1530"
        stroke={strokeNeon}
        strokeWidth="2.6"
      />
      <path
        d="M174 94 L240 128 L306 94 M240 128 V176"
        stroke="#00f0ff"
        strokeWidth="2"
        opacity="0.7"
      />
      {/* Orbiting commerce badges */}
      {[
        [128, 72, "#00f0ff"],
        [352, 72, "#a855f7"],
        [128, 148, "#38bdf8"],
        [352, 148, "#00f0ff"],
      ].map(([x, y, c]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x as number} cy={y as number} r="14" fill="#07122a" stroke={c as string} strokeWidth="2" />
          <circle cx={x as number} cy={y as number} r="4" fill={c as string} />
        </g>
      ))}
      <circle cx="240" cy="102" r="14" fill="rgba(0,240,255,0.2)" stroke="#00f0ff" strokeWidth="2.2" />
    </g>
  );
}

export function SubjectIllustration({
  paperCode,
  paperName,
  domainId,
  paperType,
  className,
  variant = "card",
}: SubjectIllustrationProps) {
  const reactId = useId().replace(/:/g, "");
  const ids = {
    cyan: `glow-cyan-${reactId}`,
    violet: `glow-violet-${reactId}`,
    stroke: `stroke-neon-${reactId}`,
  };

  const accentFrom =
    domainId === "cse-cs"
      ? "from-cyan-950/80 via-navy-950 to-indigo-950/75"
      : domainId === "cse-ai"
        ? "from-violet-950/85 via-navy-950 to-blue-950/75"
        : "from-blue-950/85 via-navy-950 to-cyan-950/70";

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-xl border border-cyan-neon/30 bg-gradient-to-br shadow-[inset_0_0_24px_rgba(0,240,255,0.08)]",
        accentFrom,
        variant === "hero" ? "aspect-[16/8]" : "aspect-[16/9]",
        className
      )}
    >
      {/* Atmospheric generated domain artwork blended softly behind subject motif */}
      <Image
        src={TRACK_BACKDROPS[domainId]}
        alt=""
        fill
        sizes={variant === "hero" ? "(max-width: 1024px) 100vw, 60vw" : "(max-width: 640px) 100vw, 33vw"}
        aria-hidden="true"
        className="pointer-events-none object-cover opacity-30 transition-transform duration-700 group-hover:scale-110"
      />

      {/* Gradient vignette to keep SVG focal artwork sharp */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/85 via-navy-950/45 to-obsidian/35"
      />

      {/* Subtle architectural grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(0,240,255,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,240,255,0.14) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />

      <svg
        viewBox="0 0 480 216"
        role="img"
        aria-label={`Illustration for ${paperName} (${paperCode})`}
        className="relative h-full w-full transition-transform duration-500 group-hover:scale-105"
      >
        <defs>
          <radialGradient id={ids.cyan} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#00f0ff" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#00f0ff" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={ids.violet} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={ids.stroke} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#00f0ff" />
            <stop offset="100%" stopColor="#a855f7" />
          </linearGradient>
        </defs>
        {renderArtwork(paperCode, ids)}
      </svg>

      {/* Bottom corner overlay badges */}
      <div className="pointer-events-none absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2">
        <span className="rounded-md border border-cyan-neon/40 bg-obsidian/80 px-2.5 py-1 font-mono text-xs font-bold tracking-wider text-cyan-neon backdrop-blur-md">
          {paperCode}
        </span>
        {paperType && (
          <span className="rounded-md border border-violet-electric/40 bg-obsidian/80 px-2.5 py-1 font-mono text-xs uppercase tracking-wider text-violet-neon backdrop-blur-md">
            {paperType}
          </span>
        )}
      </div>
    </div>
  );
}
