import { motion } from "motion/react";
import { ArrowRight, Trophy, UserCheck, Sparkles } from "lucide-react";
import { GoodieIcon, GOODIES } from "./goodie-icon";
import { useStore, store } from "../store";

export function Landing() {
  const totalPlayers = useStore((s) => s.players.length);

  return (
    <main className="relative">
      <div className="absolute inset-0 pitch-bg pitch-lines pointer-events-none" />

      {/* Hero */}
      <section className="relative mx-auto max-w-[1320px] px-5 sm:px-8 pt-12 sm:pt-20 pb-20">
        <div className="grid lg:grid-cols-[1.2fr_1fr] gap-12 lg:gap-16 items-center">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass mb-6"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-yellow-300 pulse-dot" />
              <span className="label-mono text-slate-900/80">Édition Stade · Bandi Mancho</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.05 }}
              className="font-display font-bold leading-[0.95] tracking-tight"
              style={{ fontSize: "clamp(48px, 8vw, 88px)" }}
            >
              Lancez les rouleaux,
              <br />
              <span
                style={{
                  background: "linear-gradient(120deg, #fde047 0%, #c084fc 50%, #818cf8 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                décrochez la gloire.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="mt-6 text-lg text-slate-900/65 max-w-[560px] leading-relaxed"
            >
              Une machine à 3 rouleaux sur le thème du football pour les fan zones, kiosques et soirées match. Cinq tours.
              Six lots. Un classement. Passez l'appareil — le premier au triplé remporte tout.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.25 }}
              className="mt-9 flex flex-wrap items-center gap-3"
            >
              <button
                onClick={() => store.navigate("register")}
                className="group relative h-14 px-7 rounded-2xl cta-gradient text-white font-medium flex items-center gap-2.5 idle-glow"
              >
                <span>Commencer à jouer</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </button>
              <button
                onClick={() => store.navigate("leaderboard")}
                className="h-14 px-6 rounded-2xl border border-slate-900/15 text-slate-900/90 hover:bg-slate-900/5 hover:border-slate-900/25 transition flex items-center gap-2"
              >
                <Trophy className="w-4 h-4" />
                Voir le classement
              </button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="mt-10 flex items-center gap-6 text-sm text-slate-900/50"
            >
              <Stat label="Joueurs ce soir" value={String(totalPlayers).padStart(2, "0")} />
              <Divider />
              <Stat label="Lots en jeu" value="06" />
              <Divider />
              <Stat label="Machines actives" value="01" />
            </motion.div>
          </div>

          {/* Hero cabinet preview */}
          <HeroCabinetPreview />
        </div>
      </section>

      {/* How it works */}
      <section className="relative mx-auto max-w-[1320px] px-5 sm:px-8 pb-20">
        <div className="flex items-end justify-between mb-6">
          <div>
            <p className="label-mono text-slate-900/40">Comment ça marche</p>
            <h2 className="font-display font-semibold mt-2" style={{ fontSize: "clamp(24px,3.2vw,36px)" }}>
              Trois étapes vers la lucarne.
            </h2>
          </div>
        </div>
        <div className="grid sm:grid-cols-3 gap-4">
          {[
            { i: UserCheck, t: "Inscription", d: "Entrez votre nom et e-mail. On vous attribue un numéro de joueur." },
            { i: Sparkles, t: "5 tours", d: "Tapez pour lancer. Alignez trois symboles pour gagner un lot." },
            { i: Trophy, t: "Le butin", d: "Remplissez la vitrine. Grimpez au classement de la session." },
          ].map((s, idx) => (
            <div key={idx} className="glass rounded-2xl p-6 relative overflow-hidden group">
              <div className="absolute top-4 right-5 label-mono text-slate-900/30">0{idx + 1}</div>
              <div className="w-11 h-11 rounded-xl bg-slate-900/5 border border-slate-900/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition">
                <s.i className="w-5 h-5 text-slate-900" />
              </div>
              <h3 className="font-display font-medium text-[20px]">{s.t}</h3>
              <p className="mt-1.5 text-slate-900/55 text-sm leading-relaxed">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Goodie gallery */}
      <section className="relative mx-auto max-w-[1320px] px-5 sm:px-8 pb-24">
        <div className="flex items-end justify-between mb-6">
          <div>
            <p className="label-mono text-slate-900/40">Le vestiaire</p>
            <h2 className="font-display font-semibold mt-2" style={{ fontSize: "clamp(24px,3.2vw,36px)" }}>
              Six lots à remporter.
            </h2>
          </div>
          <span className="label-mono text-slate-900/40 hidden sm:block">06 / 06</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {GOODIES.map((g) => (
            <div key={g.key} className="glass rounded-2xl p-5 flex flex-col items-center text-center hover:bg-slate-900/5 transition group">
              <div className="w-16 h-16 flex items-center justify-center text-slate-900/85 mb-3 group-hover:scale-105 transition">
                <GoodieIcon goodie={g.key} size={64} />
              </div>
              <div className="text-[13px] font-medium">{g.label}</div>
              <span
                className={`mt-2 label-mono px-2 py-0.5 rounded-full ${
                  g.rarity === "Légendaire"
                    ? "bg-amber-100 text-amber-700 border border-amber-300/60"
                    : g.rarity === "Épique"
                    ? "bg-fuchsia-100 text-fuchsia-700 border border-fuchsia-300/60"
                    : g.rarity === "Rare"
                    ? "bg-indigo-100 text-indigo-700 border border-indigo-300/60"
                    : "bg-slate-100 text-slate-600 border border-slate-200"
                }`}
              >
                {g.rarity}
              </span>
            </div>
          ))}
        </div>
      </section>

      <footer className="relative border-t border-slate-900/5 mt-8">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 py-8 flex flex-col sm:flex-row gap-3 items-center justify-between text-xs text-slate-900/40">
          <div className="label-mono">© 2026 Bandi Mancho · Édition Stade</div>
          <div className="flex gap-5">
            <a className="hover:text-slate-900/70">Confidentialité</a>
            <a className="hover:text-slate-900/70">Conditions</a>
            <a className="hover:text-slate-900/70">Crédits</a>
          </div>
        </div>
      </footer>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col">
      <span className="label-mono text-slate-900/40">{label}</span>
      <span className="font-display font-semibold text-slate-900 text-xl tabular mt-0.5">{value}</span>
    </div>
  );
}

function Divider() {
  return <span className="w-px h-8 bg-slate-900/10" />;
}

function HeroCabinetPreview() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.7, delay: 0.2 }}
      className="relative"
    >
      <div className="absolute -inset-10 rounded-[40px] bg-gradient-to-tr from-indigo-500/20 via-fuchsia-500/10 to-yellow-400/10 blur-3xl opacity-60" />
      <div className="relative scoreboard rounded-[28px] p-5 sm:p-7">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 label-mono text-white/70">
            <span className="w-1.5 h-1.5 rounded-full bg-red-400 pulse-dot" />
            En direct · Machine 01
          </div>
          <div className="label-mono text-white/55 tabular">
            {new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {(["trophy", "trophy", "trophy"] as const).map((g, i) => (
            <div key={i} className="reel-window rounded-xl" style={{ height: 140 }}>
              <div className="payline" />
              <motion.div
                className="reel-strip"
                animate={{ y: [-140, -280, -140] }}
                transition={{ duration: 6 + i, repeat: Infinity, ease: "easeInOut" }}
              >
                {GOODIES.map((it, j) => (
                  <div key={j} className="flex items-center justify-center" style={{ height: 140 }}>
                    <GoodieIcon goodie={it.key} size={70} className="text-white/85" />
                  </div>
                ))}
              </motion.div>
            </div>
          ))}
        </div>
        <div className="mt-5 flex items-center justify-between">
          <div className="flex gap-1.5">
            {[1, 2, 3, 4, 5].map((i) => (
              <span key={i} className={`h-1.5 w-9 rounded-full ${i <= 2 ? "gold-gradient" : "bg-white/10"}`} />
            ))}
          </div>
          <span className="label-mono text-white/55">Compteur de tours</span>
        </div>
      </div>
    </motion.div>
  );
}
