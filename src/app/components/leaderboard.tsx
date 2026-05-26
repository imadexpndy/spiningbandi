import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Plus, Trophy } from "lucide-react";
import { Avatar } from "./header";
import { GoodieIcon, GOODIES, type GoodieKey } from "./goodie-icon";
import { useStore, store } from "../store";

export function Leaderboard() {
  const players = useStore((s) => s.players);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setTick((v) => v + 1), 5000);
    return () => clearInterval(t);
  }, []);

  const ranked = [...players]
    .map((p) => ({
      ...p,
      total: Object.values(p.goodies).reduce((a, b) => a + (b ?? 0), 0),
    }))
    .sort((a, b) => b.total - a.total || a.number - b.number);

  const totalSpins = players.reduce((a, p) => a + p.spins.length, 0);
  const totalGoodies = ranked.reduce((a, p) => a + p.total, 0);

  return (
    <main className="relative min-h-[calc(100vh-64px)]">
      <div className="absolute inset-0 pitch-bg pitch-lines pointer-events-none" />
      <div className="relative mx-auto max-w-[1100px] px-5 sm:px-8 py-10 sm:py-14">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
          <div>
            <p className="label-mono text-slate-900/45">En direct · Classement de la session</p>
            <h1 className="font-display font-bold mt-2" style={{ fontSize: "clamp(36px,5vw,56px)", lineHeight: 1 }}>
              Classement.
            </h1>
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-900/55">
              <Inline label="Joueurs" value={String(players.length).padStart(2, "0")} />
              <Inline label="Tours" value={String(totalSpins).padStart(3, "0")} />
              <Inline label="Lots" value={String(totalGoodies).padStart(2, "0")} />
              <Inline label="Mis à jour" value={`il y a ${tick * 5 < 60 ? tick * 5 : "60+"}s`} live />
            </div>
          </div>
          <button
            onClick={() => {
              store.clearCurrentPlayer();
              store.navigate("register");
            }}
            className="h-12 px-5 rounded-2xl cta-gradient text-white font-medium flex items-center gap-2 self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            Ajouter un joueur
          </button>
        </div>

        {ranked.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="space-y-2">
            {ranked.map((p, i) => (
              <Row key={p.id} rank={i + 1} player={p} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

function Inline({ label, value, live }: { label: string; value: string; live?: boolean }) {
  return (
    <div className="flex items-center gap-2">
      {live && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 pulse-dot" />}
      <span className="label-mono text-slate-900/40">{label}</span>
      <span className="tabular text-slate-900/85 font-medium">{value}</span>
    </div>
  );
}

function Row({
  rank,
  player,
}: {
  rank: number;
  player: { id: string; name: string; email: string; number: number; goodies: Partial<Record<GoodieKey, number>>; total: number };
}) {
  const isPodium = rank <= 3;
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`glass rounded-2xl px-4 sm:px-5 py-4 flex items-center gap-4 ${
        rank === 1 ? "border-yellow-300/30" : ""
      }`}
      style={rank === 1 ? { boxShadow: "0 0 0 1px rgba(250,204,21,0.2), 0 10px 50px -10px rgba(250,204,21,0.25)" } : undefined}
    >
      <RankBadge rank={rank} />
      <Avatar name={player.name} size={40} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="font-medium truncate">{player.name}</span>
          <span className="label-mono text-slate-900/35 hidden sm:inline">P{String(player.number).padStart(2, "0")}</span>
        </div>
        <div className="text-xs text-slate-900/45 truncate">{player.email}</div>
      </div>
      <div className="hidden md:flex items-center gap-1.5">
        {GOODIES.map((g) => {
          const c = player.goodies[g.key] ?? 0;
          if (c === 0) return null;
          return (
            <div
              key={g.key}
              className="flex items-center gap-1 px-2 h-7 rounded-lg bg-slate-900/5"
              title={`${c} × ${g.label}`}
            >
              <GoodieIcon goodie={g.key} size={16} className="text-amber-600" />
              <span className="label-mono text-slate-900/70 tabular">×{c}</span>
            </div>
          );
        })}
        {player.total === 0 && <span className="label-mono text-slate-900/30">Aucun lot pour l'instant</span>}
      </div>
      <div className="text-right shrink-0">
        <div className={`font-display font-semibold tabular ${isPodium ? "text-amber-600" : "text-slate-900"}`} style={{ fontSize: 28, lineHeight: 1 }}>
          {String(player.total).padStart(2, "0")}
        </div>
        <div className="label-mono text-slate-900/40 mt-1">Lots</div>
      </div>
    </motion.div>
  );
}

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1)
    return (
      <div className="w-10 h-10 rounded-xl gold-gradient text-black flex items-center justify-center font-display font-bold shrink-0">
        1
      </div>
    );
  if (rank === 2)
    return (
      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-200 to-slate-400 text-black flex items-center justify-center font-display font-bold shrink-0">
        2
      </div>
    );
  if (rank === 3)
    return (
      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-600 to-amber-800 text-white flex items-center justify-center font-display font-bold shrink-0">
        3
      </div>
    );
  return (
    <div className="w-10 h-10 rounded-xl bg-slate-900/5 border border-slate-900/8 text-slate-900/55 flex items-center justify-center font-mono tabular shrink-0">
      {String(rank).padStart(2, "0")}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="glass rounded-3xl py-16 px-8 flex flex-col items-center text-center">
      <div className="w-20 h-20 rounded-2xl bg-slate-900/5 border border-slate-900/10 flex items-center justify-center mb-5">
        <Trophy className="w-10 h-10 text-slate-900/30" />
      </div>
      <h3 className="font-display font-semibold text-2xl">Le terrain est vide.</h3>
      <p className="mt-2 text-slate-900/55 max-w-[380px]">
        Aucun joueur n'a encore lancé. Soyez le premier au tableau — votre nom s'illumine.
      </p>
      <button
        onClick={() => store.navigate("register")}
        className="mt-6 h-12 px-6 rounded-2xl cta-gradient text-white font-medium flex items-center gap-2 idle-glow"
      >
        Commencer à jouer
      </button>
    </div>
  );
}
