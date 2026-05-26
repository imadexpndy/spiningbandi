import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import confetti from "canvas-confetti";
import { toast } from "sonner";
import { ArrowRight, Check, Share2, SkipForward, Volume2, VolumeX, X, Zap } from "lucide-react";
import { Avatar } from "./header";
import { GoodieIcon, GOODIES, type GoodieKey } from "./goodie-icon";
import { SlotReel } from "./slot-reel";
import { useStore, store, getCurrentPlayer, type Spin } from "../store";
import { sound, vibrate } from "../sound";

const MAX_SPINS = 5;

const WIN_LINES = ["BUT !", "LUCARNE", "DANS LES FILETS", "QUELLE FINITION !", "IMPARABLE"];
const LOSS_LINES = ["Sur le poteau.", "Arrêté.", "Juste à côté.", "Sauvé sur la ligne.", "Barre transversale."];

function randSymbol(): GoodieKey {
  return GOODIES[Math.floor(Math.random() * GOODIES.length)].key;
}

function rollSpin(): { result: [GoodieKey, GoodieKey, GoodieKey]; win: boolean; goodie?: GoodieKey } {
  const winRoll = Math.random() < 0.35;
  if (winRoll) {
    const g = randSymbol();
    return { result: [g, g, g], win: true, goodie: g };
  }
  // Bias toward near-miss (reel 1 == reel 2, reel 3 different) for tension
  const nearMissRoll = Math.random() < 0.4;
  if (nearMissRoll) {
    const g = randSymbol();
    let other: GoodieKey;
    do { other = randSymbol(); } while (other === g);
    return { result: [g, g, other], win: false };
  }
  let r: [GoodieKey, GoodieKey, GoodieKey];
  do {
    r = [randSymbol(), randSymbol(), randSymbol()];
  } while (r[0] === r[1] && r[1] === r[2]);
  return { result: r, win: false };
}

export function Play() {
  const player = useStore((s) => getCurrentPlayer(s));
  const [spinning, setSpinning] = useState(false);
  const [currentResult, setCurrentResult] = useState<{ target: [GoodieKey, GoodieKey, GoodieKey]; win: boolean; goodie?: GoodieKey } | null>(null);
  const [reelsLanded, setReelsLanded] = useState(0);
  const [winModal, setWinModal] = useState<{ goodie: GoodieKey; line: string } | null>(null);
  const [confirmNext, setConfirmNext] = useState(false);
  const [lastResultLine, setLastResultLine] = useState<{ text: string; ts: number; kind: "win" | "loss" | "spin" | null }>({
    text: "Appuyez pour lancer.",
    ts: Date.now(),
    kind: null,
  });
  const [now, setNow] = useState(new Date());
  const [soundOn, setSoundOn] = useState(true);
  const [showFlash, setShowFlash] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const [ledBeat, setLedBeat] = useState(0);
  const liveRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000 * 15);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    sound.setEnabled(soundOn);
  }, [soundOn]);

  useEffect(() => {
    if (!player) store.navigate("register");
  }, [player]);

  // LED beat — sweeps when spinning, breathes idle
  useEffect(() => {
    const interval = spinning ? 90 : 600;
    const t = setInterval(() => setLedBeat((v) => v + 1), interval);
    return () => clearInterval(t);
  }, [spinning]);

  const spinsLeft = player ? MAX_SPINS - player.spins.length : 0;
  const goodiesWon = player ? player.spins.filter((s) => s.win).length : 0;

  const motivational = useMemo(() => {
    if (goodiesWon === 0) return "Première touche.";
    if (goodiesWon === 1) return "Sur le tableau.";
    if (goodiesWon === 2) return "Doublé en vue.";
    if (goodiesWon === 3) return "Triplé. Glacial.";
    return "Le stade est debout.";
  }, [goodiesWon]);

  const onSpin = () => {
    if (!player || spinning || spinsLeft <= 0) return;
    sound.unlock();
    sound.click();
    sound.whoosh();
    vibrate(20);
    const result = rollSpin();
    setCurrentResult({ target: result.result, win: result.win, goodie: result.goodie });
    setReelsLanded(0);
    setSpinning(true);
    setLastResultLine({ text: "Rouleaux en mouvement…", ts: Date.now(), kind: "spin" });
    if (liveRef.current) liveRef.current.textContent = "Rouleaux en rotation.";
  };

  const onReelLanded = () => {
    sound.reelStop();
    vibrate(15);
    setReelsLanded((n) => {
      const next = n + 1;
      if (next === 3 && currentResult) {
        setTimeout(() => finalizeSpin(), 300);
      }
      return next;
    });
  };

  const finalizeSpin = () => {
    if (!currentResult || !player) return;
    const spin: Spin = {
      result: currentResult.target,
      win: currentResult.win,
      goodie: currentResult.goodie,
      timestamp: Date.now(),
    };
    store.addSpin(spin);
    setSpinning(false);

    if (spin.win && spin.goodie) {
      const line = WIN_LINES[Math.floor(Math.random() * WIN_LINES.length)];
      setLastResultLine({ text: `GAGNÉ · ${labelFor(spin.goodie)}`, ts: Date.now(), kind: "win" });
      if (liveRef.current) liveRef.current.textContent = `Vous avez gagné : ${labelFor(spin.goodie)}.`;
      vibrate([60, 40, 80, 40, 120]);
      sound.win();
      setShowFlash(true);
      setTimeout(() => setShowFlash(false), 500);
      setShakeKey((k) => k + 1);

      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const colors = ["#fde047", "#a78bfa", "#ffffff", "#818cf8", "#facc15"];
        const fire = (origin: { x: number; y: number }, count = 60) =>
          confetti({
            particleCount: count,
            spread: 80,
            startVelocity: 45,
            origin,
            colors,
            scalar: 1.1,
          });
        fire({ x: 0.3, y: 0.55 });
        fire({ x: 0.5, y: 0.5 }, 80);
        fire({ x: 0.7, y: 0.55 });
        setTimeout(() => {
          confetti({ particleCount: 40, spread: 100, startVelocity: 30, origin: { x: 0.5, y: 0.3 }, colors });
        }, 250);
      }

      setTimeout(() => setWinModal({ goodie: spin.goodie!, line }), 400);
    } else {
      const line = LOSS_LINES[Math.floor(Math.random() * LOSS_LINES.length)];
      setLastResultLine({ text: line, ts: Date.now(), kind: "loss" });
      if (liveRef.current) liveRef.current.textContent = `Pas de combinaison. ${line}`;
      sound.loss();
      vibrate(30);
    }
  };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.code === "Space" && !winModal && !confirmNext) {
        e.preventDefault();
        if (spinsLeft > 0) onSpin();
      }
      if (e.key === "Escape") {
        setWinModal(null);
        setConfirmNext(false);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  });

  if (!player) return null;

  // Anticipation: known up-front whenever reels 0 & 1 will match (win OR near-miss)
  const willAnticipate =
    currentResult !== null &&
    currentResult.target[0] === currentResult.target[1];
  // Visual anticipation kicks in once reels 1 & 2 have landed
  const showAnticipation = spinning && reelsLanded === 2 && willAnticipate;

  return (
    <main className="relative">
      <div className="absolute inset-0 pitch-bg pitch-lines pointer-events-none" />
      <div className="absolute inset-0 spotlight" />
      <div className="sr-only" aria-live="polite" ref={liveRef} />
      {showFlash && <div className="win-flash" />}

      <div className="relative mx-auto max-w-[1320px] px-4 sm:px-8 py-3 sm:py-5">
        {/* Compact status bar */}
        <div className="glass rounded-2xl px-3 sm:px-4 py-2.5 mb-4 flex items-center gap-3 sm:gap-5">
          <div className="flex items-center gap-2.5 min-w-0">
            <Avatar name={player.name} size={34} />
            <div className="leading-tight min-w-0 hidden sm:block">
              <div className="font-medium truncate text-[14px]">{player.name}</div>
              <div className="label-mono text-slate-900/45">P{String(player.number).padStart(2, "0")}</div>
            </div>
          </div>
          <div className="w-px h-8 bg-slate-900/8 hidden sm:block" />
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-1.5">
              <span className="label-mono text-slate-900/45">Tours</span>
              <span className="label-mono tabular text-slate-900/75">
                {player.spins.length}<span className="text-slate-900/30">/{MAX_SPINS}</span>
              </span>
            </div>
            <SpinMeter used={player.spins.length} />
          </div>
          <div className="w-px h-8 bg-slate-900/8" />
          <div className="flex items-center gap-2.5 shrink-0">
            <CountUp value={goodiesWon} className="font-display font-semibold tabular" style={{ fontSize: 22, lineHeight: 1 }} />
            <div className="leading-tight">
              <div className="label-mono text-slate-900/45">Lots</div>
              <div className="text-xs text-slate-900/55 hidden md:block">{motivational}</div>
            </div>
          </div>
        </div>

        {/* Main grid */}
        <div className="grid lg:grid-cols-[1fr_300px] gap-4 lg:gap-5">
          {/* Cabinet column */}
          <div>
            <div key={shakeKey} className={shakeKey > 0 ? "shake" : ""}>
              <Cabinet
                spinning={spinning}
                currentResult={currentResult}
                onReelLanded={onReelLanded}
                onReelTick={() => sound.tick()}
                winSymbols={
                  currentResult && currentResult.win && reelsLanded === 3
                    ? new Set([currentResult.goodie!])
                    : new Set()
                }
                now={now}
                soundOn={soundOn}
                onToggleSound={() => setSoundOn((v) => !v)}
                ledBeat={ledBeat}
                anticipationOnReel3={showAnticipation}
                willAnticipate={willAnticipate}
                reelsLanded={reelsLanded}
              />
            </div>

            {/* Controls — result line + spin button + next */}
            <div className="mt-3 flex flex-col sm:flex-row gap-2.5 items-stretch">
              {spinsLeft > 0 ? (
                <button
                  onClick={onSpin}
                  disabled={spinning}
                  className={`spin-btn flex-1 ${!spinning ? "idle-glow" : ""} disabled:opacity-60 disabled:cursor-not-allowed`}
                >
                  <div className="spin-btn-inner h-14 flex items-center justify-center gap-3 px-6">
                    <Zap className={`w-5 h-5 text-white relative z-10 ${spinning ? "animate-pulse" : ""}`} fill="currentColor" />
                    <span className="font-display font-bold tracking-[0.15em] uppercase text-white relative z-10" style={{ fontSize: 17 }}>
                      {spinning ? "Lancement…" : "Lancer"}
                    </span>
                    <span className="relative z-10 px-2.5 py-1 rounded-md bg-black/30 backdrop-blur label-mono text-white border border-white/10">
                      {spinsLeft} restants
                    </span>
                  </div>
                </button>
              ) : (
                <button
                  onClick={() => store.navigate("results")}
                  className="group flex-1 h-14 rounded-[20px] gold-gradient text-black font-medium flex items-center justify-center gap-2 glow-gold"
                >
                  <span className="font-display font-bold uppercase tracking-[0.15em]" style={{ fontSize: 17 }}>Voir les résultats</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              )}
              <button
                onClick={() => setConfirmNext(true)}
                className="h-14 sm:w-auto sm:px-5 rounded-[20px] border border-slate-900/15 text-slate-900/75 hover:text-slate-900 hover:bg-slate-900/5 flex items-center justify-center gap-2 transition"
                title="Passer au joueur suivant"
              >
                <SkipForward className="w-4 h-4" />
                <span className="font-medium sm:hidden">Joueur suivant</span>
              </button>
            </div>

            {/* Last spin line — slim, no card */}
            <div className="mt-2.5 flex items-center justify-between px-1 min-h-[20px]">
              <AnimatePresence mode="wait">
                <motion.span
                  key={lastResultLine.ts}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.22 }}
                  className={`text-xs truncate ${
                    lastResultLine.kind === "win"
                      ? "text-amber-600 font-medium"
                      : lastResultLine.kind === "loss"
                      ? "text-slate-900/60"
                      : "text-slate-900/45"
                  }`}
                >
                  {lastResultLine.text}
                </motion.span>
              </AnimatePresence>
              <span className="label-mono text-slate-900/35 shrink-0 hidden sm:inline">
                Appuyez sur <span className="px-1 py-0.5 rounded bg-slate-900/8 text-slate-900/65">espace</span> pour lancer
              </span>
            </div>
          </div>

          {/* Sidebar */}
          <aside>
            <TrophyCase goodies={player.goodies} />
          </aside>
        </div>
      </div>

      <AnimatePresence>
        {winModal && (
          <WinModal
            goodie={winModal.goodie}
            line={winModal.line}
            totalGoodies={goodiesWon}
            onClose={() => setWinModal(null)}
            onShare={() => {
              navigator.clipboard?.writeText(
                `Je viens de gagner : ${labelFor(winModal.goodie)} sur Bandi Mancho ! ⚽`
              );
              toast.success("Copié dans le presse-papiers");
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {confirmNext && (
          <ConfirmDialog
            onCancel={() => setConfirmNext(false)}
            onConfirm={() => {
              store.clearCurrentPlayer();
              setConfirmNext(false);
              store.navigate("register");
            }}
          />
        )}
      </AnimatePresence>
    </main>
  );
}

function labelFor(g: GoodieKey) {
  return GOODIES.find((x) => x.key === g)?.label ?? g;
}

function StatusCard({ children }: { children: React.ReactNode }) {
  return <div className="glass rounded-2xl p-4 sm:p-5">{children}</div>;
}

function SpinMeter({ used }: { used: number }) {
  return (
    <div className="flex gap-1.5">
      {Array.from({ length: MAX_SPINS }).map((_, i) => (
        <div
          key={i}
          className={`h-2 flex-1 rounded-full transition-all duration-300 ${
            i < used
              ? "gold-gradient shadow-[0_0_8px_rgba(250,204,21,0.5)]"
              : "bg-slate-900/8"
          }`}
        />
      ))}
    </div>
  );
}

function CountUp({ value, className, style }: { value: number; className?: string; style?: React.CSSProperties }) {
  const [display, setDisplay] = useState(value);
  const prev = useRef(value);
  useEffect(() => {
    if (prev.current === value) return;
    const from = prev.current;
    const to = value;
    const start = performance.now();
    const dur = 600;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(from + (to - from) * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
      else prev.current = to;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <div className={className} style={style}>{String(display).padStart(2, "0")}</div>;
}

const Cabinet = ((props: {
  spinning: boolean;
  currentResult: { target: [GoodieKey, GoodieKey, GoodieKey]; win: boolean; goodie?: GoodieKey } | null;
  onReelLanded: () => void;
  onReelTick: () => void;
  winSymbols: Set<GoodieKey>;
  now: Date;
  soundOn: boolean;
  onToggleSound: () => void;
  ledBeat: number;
  anticipationOnReel3: boolean;
  willAnticipate: boolean;
  reelsLanded: number;
}) => {
  const { spinning, currentResult, onReelLanded, onReelTick, winSymbols, now, soundOn, onToggleSound, ledBeat, anticipationOnReel3, willAnticipate, reelsLanded } = props;
  const isWin = currentResult?.win === true && reelsLanded === 3;
  const cellH = typeof window !== "undefined" && window.innerWidth < 640 ? 92 : 118;

  return (
    <div className={`cabinet-outer ${spinning ? "rumble" : ""}`}>
      <div className="cabinet-frame">
        <div className="cabinet-inner p-3 sm:p-5 relative">
          <div className="cabinet-sweep" aria-hidden />
          {spinning && (
            <div className="cabinet-embers" aria-hidden>
              {Array.from({ length: 14 }).map((_, i) => (
                <span key={i} style={{ ['--i' as any]: i, ['--x' as any]: `${(i * 7.3) % 100}%`, ['--d' as any]: `${(i * 0.18) % 2.4}s`, ['--h' as any]: `${60 + (i * 23) % 80}%` }} />
              ))}
            </div>
          )}
          {/* Crown */}
          <div className="relative z-10 flex items-center justify-center mb-3">
            <div className={`cabinet-crown flex items-center gap-3 ${isWin ? "glow-gold" : ""}`}>
              <div className="w-7 h-7 rounded-lg cta-gradient flex items-center justify-center">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="9" />
                  <polygon points="12,6 17,9.5 15,15 9,15 7,9.5" />
                </svg>
              </div>
              <div className="flex flex-col items-start leading-none">
                <span className="font-display font-bold tracking-wide text-white" style={{ fontSize: 14 }}>BANDI MANCHO</span>
                <span className="label-mono text-white/45 mt-1" style={{ fontSize: 9 }}>ÉDITION STADE · MK III</span>
              </div>
            </div>
          </div>

          {/* Status bar */}
          <div className="relative z-10 flex items-center justify-between mb-3 px-1">
            <div className="flex items-center gap-2 label-mono text-white/70">
              <span className="w-1.5 h-1.5 rounded-full bg-red-400 pulse-dot shadow-[0_0_8px_rgba(248,113,113,0.8)]" />
              <span>EN DIRECT · MACHINE 01</span>
            </div>
            <div className="hidden sm:flex items-center gap-2 label-mono text-white/50 tabular">
              <span>JACKPOT</span>
              <span className="text-yellow-300/90">×3 COMBO</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={onToggleSound}
                className="w-7 h-7 rounded-md bg-white/5 border border-white/10 flex items-center justify-center text-white/60 hover:text-white hover:bg-white/10 transition"
                aria-label={soundOn ? "Couper le son" : "Activer le son"}
              >
                {soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              </button>
              <div className="label-mono text-white/55 tabular">
                {now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </div>
            </div>
          </div>

          {/* Reels with side rails */}
          <div className="relative z-10 flex gap-2 sm:gap-3 items-stretch">
            <LedRail active={spinning} beat={ledBeat} win={isWin} />
            <div className="flex-1 flex gap-2 sm:gap-3">
              {[0, 1, 2].map((i) => (
                <SlotReel
                  key={i}
                  reelIndex={i}
                  state={spinning ? "spinning" : "idle"}
                  target={currentResult ? currentResult.target[i] : "ball"}
                  cellHeight={cellH}
                  spinDurationMs={i === 2 && willAnticipate ? 2200 : 850 + i * 220}
                  delayMs={i * 90}
                  onLanded={onReelLanded}
                  onTick={onReelTick}
                  win={currentResult?.win}
                  anticipation={i === 2 && anticipationOnReel3}
                />
              ))}
            </div>
            <LedRail active={spinning} beat={ledBeat + 5} win={isWin} />
          </div>

          {/* Legend */}
          <div className="relative z-10 mt-3 grid grid-cols-6 gap-2 pt-3 border-t border-white/5">
            {GOODIES.map((g) => {
              const lit = winSymbols.has(g.key);
              return (
                <div
                  key={g.key}
                  className={`flex flex-col items-center gap-1.5 py-2 rounded-lg transition-all ${
                    lit ? "bg-yellow-300/10 scale-105" : ""
                  }`}
                >
                  <GoodieIcon
                    goodie={g.key}
                    size={22}
                    className={lit ? "text-yellow-300" : "text-white/30"}
                  />
                  <span
                    className={`label-mono ${lit ? "text-yellow-300" : "text-white/30"}`}
                    style={{ fontSize: 8.5 }}
                  >
                    {g.label.split(" ")[0]}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Bottom bar — vents */}
          <div className="relative z-10 mt-3 flex items-center justify-between gap-3 hidden sm:flex">
            <div className="flex gap-1 flex-1">
              {Array.from({ length: 20 }).map((_, i) => (
                <div key={i} className="h-1 flex-1 rounded-full bg-white/3 border border-white/3" />
              ))}
            </div>
            <span className="label-mono text-white/35 tabular shrink-0">SN · 0042-MK3</span>
          </div>
        </div>
      </div>
    </div>
  );
});

function LedRail({ active, beat, win }: { active: boolean; beat: number; win?: boolean }) {
  const COUNT = 18;
  return (
    <div className="led-rail">
      {Array.from({ length: COUNT }).map((_, i) => {
        // Sequential chase when spinning, slow pulse when idle, all-on when win
        let on = false;
        if (win) on = true;
        else if (active) on = ((beat + i) % 4) === 0;
        else on = i % 6 === 0;
        return <span key={i} className={`led-dot ${on ? "on" : ""} ${win ? "win" : ""}`} />;
      })}
    </div>
  );
}

function TrophyCase({ goodies }: { goodies: Partial<Record<GoodieKey, number>> }) {
  const total = Object.values(goodies).reduce((a, b) => a + (b ?? 0), 0);
  return (
    <div className="glass rounded-2xl p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display font-semibold text-[17px]">Vitrine</h3>
        <span className="label-mono px-2 py-0.5 rounded-full bg-slate-900/5 border border-slate-900/8 text-slate-900/65 tabular">
          {total} gagnés
        </span>
      </div>
      <div className="grid grid-cols-3 gap-2.5">
        {GOODIES.map((g) => {
          const count = goodies[g.key] ?? 0;
          const owned = count > 0;
          return (
            <motion.div
              key={g.key}
              layout
              animate={owned ? { scale: [0.85, 1.05, 1] } : { scale: 1 }}
              transition={{ duration: 0.35 }}
              className={`relative aspect-square rounded-xl flex flex-col items-center justify-center gap-1 border ${
                owned
                  ? "bg-gradient-to-br from-amber-200/60 to-amber-50 border-amber-300/60"
                  : "border-dashed border-slate-900/12 opacity-60"
              }`}
            >
              <GoodieIcon
                goodie={g.key}
                size={36}
                className={owned ? "text-amber-600" : "text-slate-900/40"}
              />
              <span className="label-mono text-slate-900/45" style={{ fontSize: 8.5 }}>
                {g.label.split(" ")[0]}
              </span>
              {owned && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: "spring", stiffness: 500, damping: 18 }}
                  className="absolute -top-1.5 -right-1.5 min-w-[22px] h-[22px] px-1.5 rounded-full gold-gradient text-black flex items-center justify-center tabular font-mono font-semibold shadow-[0_0_12px_rgba(250,204,21,0.5)]"
                  style={{ fontSize: 11 }}
                >
                  ×{count}
                </motion.span>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

function InfoCard() {
  return (
    <div className="glass rounded-2xl p-5">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-display font-semibold text-[15px]">Comment ça marche</h3>
      </div>
      <ul className="space-y-2.5 text-sm text-slate-900/65 leading-relaxed">
        <li className="flex gap-2.5">
          <span className="mt-1.5 w-1 h-1 rounded-full bg-amber-500 shrink-0" />
          Alignez trois symboles identiques sur la ligne de paie.
        </li>
        <li className="flex gap-2.5">
          <span className="mt-1.5 w-1 h-1 rounded-full bg-indigo-500 shrink-0" />
          Chaque tour est indépendant — pas de temps de recharge, pas de séries.
        </li>
        <li className="flex gap-2.5">
          <span className="mt-1.5 w-1 h-1 rounded-full bg-slate-900/40 shrink-0" />
          5 tours par joueur. Passez l'appareil ensuite.
        </li>
      </ul>
    </div>
  );
}

/* ─────────── CINEMATIC WIN MODAL ─────────── */

function WinModal({
  goodie,
  line,
  totalGoodies,
  onClose,
  onShare,
}: {
  goodie: GoodieKey;
  line: string;
  totalGoodies: number;
  onClose: () => void;
  onShare: () => void;
}) {
  const meta = GOODIES.find((g) => g.key === goodie)!;
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const t1 = setTimeout(() => setStage(1), 200);
    const t2 = setTimeout(() => setStage(2), 600);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Vous avez gagné un lot"
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        className="absolute inset-0 bg-black/75 backdrop-blur-md"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        transition={{ duration: 0.4, ease: [0.2, 0.7, 0.2, 1] }}
        className="relative w-full max-w-[480px] rounded-[32px] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        style={{
          background:
            "linear-gradient(180deg, #1a1a3a 0%, #0c0c1f 100%)",
          boxShadow:
            "0 0 0 1px rgba(250, 204, 21, 0.4), 0 0 60px rgba(250, 204, 21, 0.35), 0 40px 100px -20px rgba(0,0,0,0.8)",
        }}
      >
        {/* Rotating rays */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="win-rays" />
        </div>

        {/* Top metallic strip */}
        <div className="relative h-1 gold-gradient" />

        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-black/40 backdrop-blur border border-white/10 hover:bg-white/10 flex items-center justify-center transition"
          aria-label="Fermer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="relative z-10 px-7 sm:px-9 pt-8 pb-7 text-center">
          <div className="label-mono text-yellow-300/90 mb-3">VOUS AVEZ MARQUÉ · LOT N°{String(totalGoodies).padStart(2, "0")}</div>

          {/* Title */}
          <div
            className="font-display font-bold tracking-tight title-rise"
            style={{ fontSize: "clamp(44px, 9vw, 64px)", lineHeight: 1 }}
          >
            <span className="shimmer">{line}</span>
          </div>

          {/* Trophy area */}
          <div className="relative my-7 flex justify-center items-center" style={{ height: 180 }}>
            {/* Expanding rings */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="relative w-40 h-40">
                <div className="win-ring" style={{ animationDelay: "0s" }} />
                <div className="win-ring" style={{ animationDelay: "0.5s" }} />
                <div className="win-ring" style={{ animationDelay: "1s" }} />
              </div>
            </div>

            {/* Glow halo */}
            <div
              className="absolute w-56 h-56 rounded-full"
              style={{
                background:
                  "radial-gradient(circle, rgba(250, 204, 21, 0.35) 0%, rgba(250, 204, 21, 0.1) 40%, transparent 70%)",
                filter: "blur(8px)",
              }}
            />

            {/* Trophy */}
            <div className="relative trophy-pop">
              <div
                className="relative w-36 h-36 rounded-[28px] flex items-center justify-center float-y"
                style={{
                  background:
                    "linear-gradient(160deg, #fef9c3 0%, #fde047 30%, #facc15 60%, #ca8a04 100%)",
                  boxShadow:
                    "0 24px 50px -10px rgba(250, 204, 21, 0.7), inset 0 2px 0 rgba(255,255,255,0.5), inset 0 -4px 8px rgba(133, 77, 14, 0.3)",
                }}
              >
                {/* Inner gloss */}
                <div
                  className="absolute inset-0 rounded-[28px] pointer-events-none"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(255,255,255,0.55) 0%, transparent 40%)",
                  }}
                />
                <GoodieIcon goodie={goodie} size={92} strokeWidth={2.2} className="text-yellow-950 relative z-10" />
              </div>

              {/* Sparkle dots */}
              {stage >= 1 && (
                <>
                  {[
                    { x: -30, y: -40, d: 0 },
                    { x: 50, y: -30, d: 0.1 },
                    { x: -50, y: 20, d: 0.2 },
                    { x: 60, y: 30, d: 0.3 },
                    { x: 0, y: -60, d: 0.05 },
                  ].map((s, i) => (
                    <motion.span
                      key={i}
                      initial={{ opacity: 0, scale: 0 }}
                      animate={{ opacity: [0, 1, 0], scale: [0, 1, 0], x: s.x, y: s.y }}
                      transition={{ duration: 1.2, delay: s.d, repeat: Infinity, repeatDelay: 1.5 }}
                      className="absolute top-1/2 left-1/2 w-2 h-2 rounded-full bg-yellow-200 shadow-[0_0_10px_rgba(254,240,138,1)]"
                    />
                  ))}
                </>
              )}
            </div>
          </div>

          {/* Goodie info */}
          <div>
            <p className="text-white/55 label-mono mb-1">VOUS AVEZ GAGNÉ</p>
            <h3 className="font-display font-bold text-white" style={{ fontSize: 28, lineHeight: 1.1 }}>
              {meta.label}
            </h3>
            <div className="mt-3 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10">
              <span className={`w-1.5 h-1.5 rounded-full ${
                meta.rarity === "Légendaire" ? "bg-yellow-300" :
                meta.rarity === "Épique" ? "bg-fuchsia-400" :
                meta.rarity === "Rare" ? "bg-indigo-400" : "bg-white/50"
              }`} />
              <span className="label-mono text-white/80">{meta.rarity}</span>
            </div>
          </div>

          <p className="mt-5 text-white/45 text-sm">Le reçu arrive dans votre boîte de réception.</p>

          {/* Actions */}
          <div className="mt-7 flex flex-col sm:flex-row gap-2.5">
            <button
              onClick={onShare}
              className="h-12 px-5 rounded-[16px] border border-white/15 text-white/85 hover:bg-white/5 hover:border-white/25 flex items-center justify-center gap-2 transition"
            >
              <Share2 className="w-4 h-4" /> Partager
            </button>
            <button
              onClick={onClose}
              autoFocus
              className="spin-btn flex-1 idle-glow"
            >
              <div className="spin-btn-inner h-12 flex items-center justify-center gap-2 px-5">
                <Check className="w-4 h-4 text-white relative z-10" strokeWidth={3} />
                <span className="font-display font-bold uppercase tracking-[0.12em] text-white relative z-10" style={{ fontSize: 14 }}>
                  Continuer
                </span>
              </div>
            </button>
          </div>
        </div>

        {/* Bottom metallic strip */}
        <div className="relative h-1 gold-gradient" />
      </motion.div>
    </div>
  );
}

function ConfirmDialog({ onCancel, onConfirm }: { onCancel: () => void; onConfirm: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4" onClick={onCancel}>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96 }}
        transition={{ duration: 0.24 }}
        className="relative w-full max-w-[420px] rounded-2xl p-7"
        style={{
          background: "linear-gradient(180deg, #15152e 0%, #0c0c1f 100%)",
          border: "1px solid rgba(255,255,255,0.08)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="font-display font-semibold text-xl">Passer l'appareil ?</h3>
        <p className="mt-2 text-white/60 leading-relaxed">
          Il vous reste des tours. Passer au joueur suivant met fin à votre partie.
        </p>
        <div className="mt-6 flex gap-2 justify-end">
          <button
            onClick={onCancel}
            className="h-11 px-5 rounded-xl border border-white/12 text-white/80 hover:bg-white/5"
          >
            Continuer à jouer
          </button>
          <button
            onClick={onConfirm}
            className="h-11 px-5 rounded-xl bg-white text-black font-medium hover:bg-white/90"
          >
            Oui, passer la main
          </button>
        </div>
      </motion.div>
    </div>
  );
}
