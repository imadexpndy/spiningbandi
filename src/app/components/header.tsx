import type { Player, Route } from "../store";

interface Props {
  route: Route;
  navigate: (r: Route) => void;
  player: Player | null;
}

export function Header({ route, navigate, player }: Props) {
  return (
    <header className="sticky top-0 z-40 glass">
      <div className="mx-auto max-w-[1320px] flex items-center justify-between px-5 sm:px-8 h-16">
        <button
          onClick={() => navigate("landing")}
          className="flex items-center gap-2.5 group"
        >
          <div className="relative">
            <div className="w-8 h-8 rounded-lg cta-gradient flex items-center justify-center shadow-lg">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="9" />
                <polygon points="12,6 17,9.5 15,15 9,15 7,9.5" />
              </svg>
            </div>
          </div>
          <div className="flex flex-col items-start leading-none">
            <span className="font-display font-semibold text-[15px] tracking-tight">Bandi Mancho</span>
            <span className="label-mono text-slate-900/40 mt-0.5">Édition Stade</span>
          </div>
        </button>

        <nav className="hidden md:flex items-center gap-1">
          {[
            { key: "play" as Route, label: "Jouer" },
            { key: "leaderboard" as Route, label: "Classement" },
          ].map((item) => (
            <button
              key={item.key}
              onClick={() => navigate(item.key)}
              className={`px-3.5 h-9 rounded-lg text-sm transition-colors ${
                route === item.key
                  ? "bg-slate-900/10 text-slate-900"
                  : "text-slate-900/60 hover:text-slate-900 hover:bg-slate-900/5"
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {player ? (
            <div className="flex items-center gap-2.5 pl-1 pr-3 py-1 rounded-full glass">
              <Avatar name={player.name} />
              <div className="hidden sm:flex flex-col leading-none">
                <span className="label-mono text-slate-900/50">En cours de jeu</span>
                <span className="text-[13px] font-medium mt-0.5">{player.name}</span>
              </div>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full glass">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 pulse-dot" />
              <span className="label-mono text-slate-900/60">En direct · Aucun joueur</span>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export function Avatar({ name, size = 28 }: { name: string; size?: number }) {
  const initials = name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const hue = [...name].reduce((a, c) => a + c.charCodeAt(0), 0) % 360;
  return (
    <div
      className="rounded-full flex items-center justify-center font-display font-semibold text-white shrink-0"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.42,
        background: `linear-gradient(135deg, hsl(${hue}, 80%, 60%), hsl(${(hue + 60) % 360}, 80%, 50%))`,
      }}
    >
      {initials || "?"}
    </div>
  );
}
