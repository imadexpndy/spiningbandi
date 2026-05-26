import { useEffect } from "react";
import { motion } from "motion/react";
import { ArrowRight, Check, Share2, Trophy, X } from "lucide-react";
import { toast } from "sonner";
import { Avatar } from "./header";
import { GoodieIcon, GOODIES, type GoodieKey } from "./goodie-icon";
import { useStore, store, getCurrentPlayer } from "../store";

export function Results() {
  const player = useStore((s) => getCurrentPlayer(s));
  useEffect(() => {
    if (!player) store.navigate("register");
  }, [player]);
  if (!player) return null;

  const totalGoodies = player.spins.filter((s) => s.win).length;
  const wonList = player.spins.filter((s) => s.win && s.goodie).map((s) => s.goodie!) as GoodieKey[];

  return (
    <main className="relative min-h-[calc(100vh-64px)]">
      <div className="absolute inset-0 pitch-bg pitch-lines pointer-events-none" />
      <div className="relative mx-auto max-w-[1100px] px-5 sm:px-8 py-10 sm:py-14">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="text-center mb-10"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass mb-5">
            <Trophy className="w-3.5 h-3.5 text-amber-600" />
            <span className="label-mono text-slate-900/75">Joueur {String(player.number).padStart(2, "0")} · Final</span>
          </div>
          <h1
            className="font-display font-bold tracking-tight"
            style={{ fontSize: "clamp(36px,6vw,72px)", lineHeight: 1 }}
          >
            {totalGoodies > 0 ? "Coup de sifflet final, " : "Coup de sifflet, "}
            <span
              style={{
                background: "linear-gradient(120deg, #fde047 0%, #f472b6 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              {player.name.split(" ")[0]}.
            </span>
          </h1>

          <div className="mt-8 inline-flex items-baseline gap-3">
            <span className="font-display font-bold tabular" style={{ fontSize: "clamp(80px,14vw,160px)", lineHeight: 1 }}>
              {String(totalGoodies).padStart(2, "0")}
            </span>
            <span className="label-mono text-slate-900/45">lots remportés</span>
          </div>
          <p className="mt-3 text-slate-900/55 max-w-[480px] mx-auto">
            {totalGoodies === 0
              ? "Soirée difficile. Les rouleaux ont été cruels."
              : totalGoodies <= 2
              ? "Belle prestation. Le vestiaire n'est pas vide."
              : "Le stade est debout. Une performance de MVP."}
          </p>
        </motion.div>

        {/* Goodie strip */}
        {wonList.length > 0 && (
          <section className="mb-10">
            <p className="label-mono text-slate-900/45 mb-3">Votre butin</p>
            <div className="flex flex-wrap gap-3">
              {wonList.map((g, idx) => {
                const meta = GOODIES.find((x) => x.key === g)!;
                return (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: idx * 0.06 }}
                    className="glass rounded-2xl px-4 py-3 flex items-center gap-3"
                  >
                    <div className="w-12 h-12 rounded-xl gold-gradient flex items-center justify-center text-black">
                      <GoodieIcon goodie={g} size={32} />
                    </div>
                    <div className="leading-tight">
                      <div className="text-[14px] font-medium">{meta.label}</div>
                      <div className="label-mono text-amber-700 mt-0.5">{meta.rarity}</div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </section>
        )}

        {/* Spin breakdown */}
        <section className="mb-10">
          <div className="flex items-center justify-between mb-3">
            <p className="label-mono text-slate-900/45">Détail des tours</p>
            <p className="label-mono text-slate-900/40 tabular">5 / 5</p>
          </div>
          <div className="grid grid-cols-5 gap-2.5">
            {player.spins.map((s, i) => (
              <div
                key={i}
                className={`rounded-xl p-3 flex flex-col items-center gap-2 border ${
                  s.win
                    ? "bg-amber-100 border-amber-300/60"
                    : "bg-slate-900/3 border-slate-900/8"
                }`}
              >
                <div className="label-mono text-slate-900/45">#{i + 1}</div>
                {s.win ? (
                  <Check className="w-5 h-5 text-amber-600" />
                ) : (
                  <X className="w-5 h-5 text-slate-900/30" />
                )}
                <span className={`text-[11px] ${s.win ? "text-amber-700" : "text-slate-900/40"}`}>
                  {s.win ? GOODIES.find((g) => g.key === s.goodie)?.label.split(" ")[0] : "Raté"}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => {
              store.clearCurrentPlayer();
              store.navigate("register");
            }}
            className="flex-1 h-14 rounded-2xl cta-gradient text-white font-medium flex items-center justify-center gap-2 idle-glow"
          >
            <span className="font-display font-semibold uppercase tracking-wide">Joueur suivant</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => store.navigate("leaderboard")}
            className="h-14 px-6 rounded-2xl border border-slate-900/15 text-slate-900/85 hover:bg-slate-900/5 flex items-center justify-center gap-2"
          >
            <Trophy className="w-4 h-4" />
            Voir le classement
          </button>
          <button
            onClick={() => {
              navigator.clipboard?.writeText(
                `${player.name} a remporté ${totalGoodies} lots sur Bandi Mancho !`
              );
              toast.success("Copié dans le presse-papiers");
            }}
            className="h-14 px-6 rounded-2xl border border-slate-900/10 text-slate-900/65 hover:text-slate-900 hover:bg-slate-900/5 flex items-center justify-center gap-2"
          >
            <Share2 className="w-4 h-4" />
            Partager
          </button>
        </div>

        {/* Player summary */}
        <div className="mt-10 flex items-center gap-3 text-slate-900/45 text-sm justify-center">
          <Avatar name={player.name} size={24} />
          <span>{player.name}</span>
          <span className="w-px h-4 bg-slate-900/10" />
          <span className="tabular">{player.email}</span>
        </div>
      </div>
    </main>
  );
}
