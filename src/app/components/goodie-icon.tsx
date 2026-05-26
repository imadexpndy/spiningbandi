type GoodieKey = "ball" | "jersey" | "trophy" | "boot" | "glove" | "whistle";

export const GOODIES: { key: GoodieKey; label: string; rarity: "Commun" | "Rare" | "Épique" | "Légendaire" }[] = [
  { key: "ball", label: "Ballon de Match", rarity: "Commun" },
  { key: "jersey", label: "Maillot Domicile", rarity: "Rare" },
  { key: "trophy", label: "Trophée des Champions", rarity: "Légendaire" },
  { key: "boot", label: "Soulier d'Or", rarity: "Épique" },
  { key: "glove", label: "Gant de Gardien", rarity: "Rare" },
  { key: "whistle", label: "Sifflet d'Arbitre", rarity: "Commun" },
];

export type { GoodieKey };

interface Props {
  goodie: GoodieKey;
  size?: number;
  className?: string;
  strokeWidth?: number;
}

export function GoodieIcon({ goodie, size = 48, className = "", strokeWidth = 1.75 }: Props) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 48 48",
    fill: "none",
    stroke: "currentColor",
    strokeWidth,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
  };
  switch (goodie) {
    case "ball":
      return (
        <svg {...common}>
          <circle cx="24" cy="24" r="16" />
          <polygon points="24,15 31,20 28,28 20,28 17,20" fill="currentColor" fillOpacity="0.15" />
          <line x1="24" y1="8" x2="24" y2="15" />
          <line x1="38" y1="20" x2="31" y2="20" />
          <line x1="10" y1="20" x2="17" y2="20" />
          <line x1="14" y1="36" x2="20" y2="28" />
          <line x1="34" y1="36" x2="28" y2="28" />
        </svg>
      );
    case "jersey":
      return (
        <svg {...common}>
          <path d="M16 8 L20 6 Q24 10 28 6 L32 8 L40 14 L36 20 L32 18 V40 H16 V18 L12 20 L8 14 Z" />
          <line x1="20" y1="14" x2="28" y2="14" />
          <text x="24" y="32" textAnchor="middle" fontSize="10" fill="currentColor" stroke="none" fontFamily="Space Grotesk" fontWeight="700">10</text>
        </svg>
      );
    case "trophy":
      return (
        <svg {...common}>
          <path d="M16 8 H32 V18 Q32 26 24 26 Q16 26 16 18 Z" />
          <path d="M16 12 H10 Q10 18 16 20" />
          <path d="M32 12 H38 Q38 18 32 20" />
          <line x1="24" y1="26" x2="24" y2="34" />
          <path d="M18 34 H30 L31 40 H17 Z" />
        </svg>
      );
    case "boot":
      return (
        <svg {...common}>
          <path d="M8 28 V22 Q8 18 12 18 H22 L26 12 H32 Q34 12 34 14 V22 L40 26 Q42 28 42 32 V36 H8 Z" />
          <circle cx="14" cy="34" r="1" fill="currentColor" />
          <circle cx="20" cy="34" r="1" fill="currentColor" />
          <circle cx="26" cy="34" r="1" fill="currentColor" />
          <circle cx="32" cy="34" r="1" fill="currentColor" />
          <line x1="22" y1="18" x2="26" y2="22" />
        </svg>
      );
    case "glove":
      return (
        <svg {...common}>
          <path d="M14 40 V22 Q14 18 18 18 V12 Q18 9 21 9 Q24 9 24 12 V18 Q24 14 27 14 Q30 14 30 17 V18 Q30 15 33 15 Q36 15 36 18 V22 Q36 15 38 15 Q40 15 40 18 V28 Q40 36 32 40 Z" />
          <line x1="18" y1="22" x2="24" y2="22" />
          <line x1="27" y1="22" x2="30" y2="22" />
          <line x1="33" y1="22" x2="36" y2="22" />
        </svg>
      );
    case "whistle":
      return (
        <svg {...common}>
          <path d="M8 22 H28 Q34 22 34 28 Q34 34 28 34 H14 Q8 34 8 28 Z" />
          <circle cx="26" cy="28" r="3" />
          <path d="M28 22 L36 14 Q40 12 42 14 Q44 16 42 20 L34 24" />
          <circle cx="14" cy="28" r="1" fill="currentColor" />
        </svg>
      );
  }
}
