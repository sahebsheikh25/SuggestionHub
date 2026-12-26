"use client";

interface AvatarTheme {
  bg1: string;
  bg2: string;
  ring: string;
  skin1: string;
  skin2: string;
  hair: string;
  shirt1: string;
  shirt2: string;
  accessory: "glasses" | "headphones" | "cap" | "beanie" | "collar" | "none";
  hairStyle: "short" | "wave" | "bun" | "spiky" | "bob" | "curly";
}

const AVATAR_THEMES: Record<string, AvatarTheme> = {
  "avatar-01": {
    bg1: "#0e2b4d",
    bg2: "#081426",
    ring: "#20D9FF",
    skin1: "#f6c9a0",
    skin2: "#d89c6f",
    hair: "#1e293b",
    shirt1: "#20D9FF",
    shirt2: "#0284c7",
    accessory: "glasses",
    hairStyle: "short",
  },
  "avatar-02": {
    bg1: "#2a164a",
    bg2: "#0c0f24",
    ring: "#9875FF",
    skin1: "#e9b384",
    skin2: "#c28557",
    hair: "#2d1b2e",
    shirt1: "#a855f7",
    shirt2: "#6d28d9",
    accessory: "headphones",
    hairStyle: "wave",
  },
  "avatar-03": {
    bg1: "#331e0d",
    bg2: "#0f101f",
    ring: "#FF8A24",
    skin1: "#f1c29b",
    skin2: "#cc9165",
    hair: "#111827",
    shirt1: "#FF8A24",
    shirt2: "#c2410c",
    accessory: "cap",
    hairStyle: "spiky",
  },
  "avatar-04": {
    bg1: "#0d332d",
    bg2: "#08151f",
    ring: "#25D6A2",
    skin1: "#d99f72",
    skin2: "#a87049",
    hair: "#18181b",
    shirt1: "#25D6A2",
    shirt2: "#047857",
    accessory: "none",
    hairStyle: "bun",
  },
  "avatar-05": {
    bg1: "#12264d",
    bg2: "#070f21",
    ring: "#38bdf8",
    skin1: "#f5cfa8",
    skin2: "#d19d72",
    hair: "#2c1e16",
    shirt1: "#3b82f6",
    shirt2: "#1d4ed8",
    accessory: "beanie",
    hairStyle: "curly",
  },
  "avatar-06": {
    bg1: "#38122f",
    bg2: "#0d0f22",
    ring: "#ec4899",
    skin1: "#e8b48a",
    skin2: "#c28258",
    hair: "#1f121f",
    shirt1: "#ec4899",
    shirt2: "#be185d",
    accessory: "glasses",
    hairStyle: "bob",
  },
  "avatar-07": {
    bg1: "#1f2e4a",
    bg2: "#090f1f",
    ring: "#FFAA45",
    skin1: "#c98e62",
    skin2: "#99643d",
    hair: "#111827",
    shirt1: "#f59e0b",
    shirt2: "#b45309",
    accessory: "headphones",
    hairStyle: "short",
  },
  "avatar-08": {
    bg1: "#18244a",
    bg2: "#070d1e",
    ring: "#818cf8",
    skin1: "#f2c69e",
    skin2: "#c9946b",
    hair: "#27272a",
    shirt1: "#6366f1",
    shirt2: "#4338ca",
    accessory: "collar",
    hairStyle: "wave",
  },
};

export function StudentAvatar3D({
  avatarId,
  className = "h-12 w-12",
}: {
  avatarId: string;
  className?: string;
}) {
  const key = AVATAR_THEMES[avatarId] ? avatarId : "avatar-01";
  const t = AVATAR_THEMES[key];
  const uid = key.replace(/[^a-z0-9]/gi, "");

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-2xl p-[1.5px] shadow-lg ${className}`}
      style={{
        background: `linear-gradient(135deg, ${t.ring}, rgba(255,255,255,0.22), ${t.shirt2})`,
      }}
    >
      <svg
        viewBox="0 0 96 96"
        aria-hidden="true"
        className="h-full w-full rounded-[14px]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id={`bg-${uid}`} cx="30%" cy="22%" r="80%">
            <stop offset="0%" stopColor={t.bg1} />
            <stop offset="100%" stopColor={t.bg2} />
          </radialGradient>
          <radialGradient id={`skin-${uid}`} cx="36%" cy="30%" r="70%">
            <stop offset="0%" stopColor={t.skin1} />
            <stop offset="100%" stopColor={t.skin2} />
          </radialGradient>
          <linearGradient id={`shirt-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={t.shirt1} />
            <stop offset="100%" stopColor={t.shirt2} />
          </linearGradient>
        </defs>

        {/* Ambient shaded backdrop */}
        <rect width="96" height="96" fill={`url(#bg-${uid})`} />
        <circle cx="24" cy="20" r="24" fill={t.ring} fillOpacity="0.16" />

        {/* Shoulders / Hoodie / Shirt with 3D sheen */}
        <path
          d="M14 96 C14 72, 29 63, 48 63 C67 63, 82 72, 82 96 Z"
          fill={`url(#shirt-${uid})`}
        />
        <path
          d="M28 74 C36 69, 60 69, 68 74"
          stroke="#FFFFFF"
          strokeOpacity="0.28"
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
        />

        {/* Neck */}
        <rect x="40" y="53" width="16" height="16" rx="7" fill={t.skin2} />

        {/* Ears */}
        <circle cx="28" cy="44" r="5.5" fill={t.skin2} />
        <circle cx="68" cy="44" r="5.5" fill={t.skin2} />

        {/* Hair Back (for bun/wave/bob) */}
        {t.hairStyle === "bun" && <circle cx="48" cy="18" r="10" fill={t.hair} />}
        {t.hairStyle === "bob" && (
          <path d="M23 36 C23 20, 73 20, 73 36 L72 60 C65 62, 31 62, 24 60 Z" fill={t.hair} />
        )}
        {t.hairStyle === "wave" && (
          <path d="M24 38 C24 18, 72 18, 72 38 L70 50 C63 44, 33 44, 26 50 Z" fill={t.hair} />
        )}

        {/* Head with soft 3D radial shading */}
        <rect x="28" y="24" width="40" height="39" rx="19" fill={`url(#skin-${uid})`} />

        {/* Glossy forehead highlight */}
        <ellipse cx="40" cy="33" rx="6" ry="3" fill="#FFFFFF" fillOpacity="0.22" />

        {/* Eyes & friendly smile */}
        <circle cx="40.5" cy="44" r="2.8" fill="#0f172a" />
        <circle cx="55.5" cy="44" r="2.8" fill="#0f172a" />
        <circle cx="41.4" cy="43.1" r="1" fill="#FFFFFF" />
        <circle cx="56.4" cy="43.1" r="1" fill="#FFFFFF" />
        <path
          d="M42.5 52.5 Q48 57 53.5 52.5"
          stroke="#7c3d22"
          strokeWidth="2.2"
          strokeLinecap="round"
          fill="none"
        />

        {/* Hair Top */}
        {t.hairStyle === "short" && (
          <path d="M26 39 C26 19, 70 19, 70 39 C64 29, 34 29, 26 39 Z" fill={t.hair} />
        )}
        {t.hairStyle === "spiky" && (
          <path
            d="M27 36 L30 22 L38 27 L46 16 L53 26 L63 20 L68 36 C60 28, 36 28, 27 36 Z"
            fill={t.hair}
          />
        )}
        {t.hairStyle === "curly" && (
          <g fill={t.hair}>
            <circle cx="33" cy="27" r="7" />
            <circle cx="43" cy="23" r="8" />
            <circle cx="54" cy="23" r="8" />
            <circle cx="64" cy="28" r="7" />
          </g>
        )}
        {(t.hairStyle === "bun" || t.hairStyle === "bob" || t.hairStyle === "wave") && (
          <path d="M26 36 C28 21, 68 21, 70 36 C62 28, 38 28, 26 36 Z" fill={t.hair} />
        )}

        {/* Accessories */}
        {t.accessory === "glasses" && (
          <g stroke={t.ring} strokeWidth="2.2" fill="rgba(255,255,255,0.08)">
            <rect x="33.5" y="39" width="12.5" height="9.5" rx="3" />
            <rect x="50" y="39" width="12.5" height="9.5" rx="3" />
            <line x1="46" y1="43.5" x2="50" y2="43.5" />
          </g>
        )}
        {t.accessory === "headphones" && (
          <g>
            <path d="M24 44 C24 17, 72 17, 72 44" stroke={t.ring} strokeWidth="4" fill="none" />
            <rect x="19" y="39" width="8" height="15" rx="4" fill={t.ring} />
            <rect x="69" y="39" width="8" height="15" rx="4" fill={t.ring} />
          </g>
        )}
        {t.accessory === "cap" && (
          <g>
            <path d="M25 32 C27 17, 69 17, 71 32 Z" fill={t.ring} />
            <rect x="24" y="29" width="50" height="5" rx="2.5" fill="#0f172a" />
          </g>
        )}
        {t.accessory === "beanie" && (
          <path d="M26 32 C26 15, 70 15, 70 32 Z" fill={t.ring} fillOpacity="0.92" />
        )}
        {t.accessory === "collar" && (
          <path d="M36 65 L48 76 L60 65" stroke="#FFFFFF" strokeWidth="2.5" fill="none" />
        )}
      </svg>
    </div>
  );
}
