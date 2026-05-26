import { useEffect, useRef, useState } from "react";
import { GoodieIcon, GOODIES, type GoodieKey } from "./goodie-icon";

type ReelState = "idle" | "spinning" | "landed";

interface Props {
  state: ReelState;
  target: GoodieKey;
  cellHeight?: number;
  spinDurationMs?: number;
  delayMs?: number;
  onLanded?: () => void;
  onTick?: () => void;
  win?: boolean;
  anticipation?: boolean;
  reelIndex?: number;
}

const REPEATS = 18;

function buildStrip(target: GoodieKey): GoodieKey[] {
  const base: GoodieKey[] = [];
  for (let i = 0; i < REPEATS; i++) {
    GOODIES.forEach((g) => base.push(g.key));
  }
  base.push(target);
  return base;
}

export function SlotReel({
  state,
  target,
  cellHeight = 140,
  spinDurationMs = 900,
  delayMs = 0,
  onLanded,
  onTick,
  win,
  anticipation,
}: Props) {
  const stripRef = useRef<HTMLDivElement>(null);
  const blurRef = useRef<HTMLDivElement>(null);
  const [strip, setStrip] = useState<GoodieKey[]>(() => buildStrip(target));
  const [phase, setPhase] = useState<ReelState>("idle");
  const tickIntervalRef = useRef<number | null>(null);

  // Stash callbacks in refs so changing them mid-spin doesn't restart the effect
  const onLandedRef = useRef(onLanded);
  const onTickRef = useRef(onTick);
  useEffect(() => { onLandedRef.current = onLanded; }, [onLanded]);
  useEffect(() => { onTickRef.current = onTick; }, [onTick]);

  useEffect(() => {
    if (state === "spinning") {
      const newStrip = buildStrip(target);
      setStrip(newStrip);
      setPhase("spinning");
      const el = stripRef.current;
      const blur = blurRef.current;
      if (!el) return;

      const timeouts: number[] = [];
      const T = (fn: () => void, ms: number) => {
        const id = window.setTimeout(fn, ms);
        timeouts.push(id);
        return id;
      };

      el.style.transition = "none";
      el.style.transform = `translateY(0px)`;
      el.style.filter = "none";
      void el.offsetHeight;

      const finalIndex = newStrip.length - 1;
      const finalY = (1 - finalIndex) * cellHeight;

      const WINDUP_MS = 180;
      const WINDUP_Y = cellHeight * 0.42;

      // Phase 1 — WIND-UP: pull the reel slightly UP before plunging
      T(() => {
        el.style.transition = `transform ${WINDUP_MS}ms cubic-bezier(.5,0,.75,.2)`;
        el.style.transform = `translateY(${WINDUP_Y}px)`;
      }, delayMs);

      // ramp blur in just before main spin
      T(() => {
        if (blur) blur.classList.add("active");
        el.classList.add("blur-heavy");
      }, delayMs + WINDUP_MS - 40);

      // Phase 2 — PLUNGE: long fast deceleration to target
      T(() => {
        el.style.transition = `transform ${spinDurationMs}ms cubic-bezier(.12,.55,.18,1)`;
        el.style.transform = `translateY(${finalY}px)`;

        // synthesized tick during spin — faster cadence early, slower near end
        const startAt = performance.now();
        let nextTick = startAt;
        const scheduleTick = () => {
          const elapsed = performance.now() - startAt;
          if (elapsed > spinDurationMs - 120) {
            if (tickIntervalRef.current) {
              clearInterval(tickIntervalRef.current);
              tickIntervalRef.current = null;
            }
            return;
          }
          // gradually slow tick frequency from 55ms → 140ms across the spin
          const p = Math.min(1, elapsed / spinDurationMs);
          const interval = 55 + p * 85;
          nextTick = performance.now() + interval;
          onTickRef.current?.();
        };
        tickIntervalRef.current = window.setInterval(() => {
          if (performance.now() >= nextTick) scheduleTick();
        }, 16);

        // Easing the velocity blur down across the spin (heavy → med → light)
        T(() => el.classList.replace("blur-heavy", "blur-med"), Math.max(80, spinDurationMs * 0.55));
        T(() => {
          el.classList.remove("blur-heavy");
          el.classList.remove("blur-med");
          el.classList.add("blur-light");
        }, Math.max(160, spinDurationMs * 0.8));
        T(() => {
          el.classList.remove("blur-light");
        }, spinDurationMs - 60);
        T(() => {
          if (blur) blur.classList.remove("active");
        }, spinDurationMs - 180);
      }, delayMs + WINDUP_MS);

      // Phase 3 — LAND: multi-stage overshoot & settle
      T(() => {
        if (tickIntervalRef.current) {
          clearInterval(tickIntervalRef.current);
          tickIntervalRef.current = null;
        }
        setPhase("landed");
        onLandedRef.current?.();
        if (!el) return;

        // Heavy overshoot down
        el.style.transition = "transform 110ms cubic-bezier(.34,1.56,.64,1)";
        el.style.transform = `translateY(${finalY + 10}px)`;
        T(() => {
          if (!el) return;
          // Rebound up
          el.style.transition = "transform 130ms cubic-bezier(.34,1.56,.64,1)";
          el.style.transform = `translateY(${finalY - 7}px)`;
        }, 110);
        T(() => {
          if (!el) return;
          // Small dip
          el.style.transition = "transform 90ms ease-out";
          el.style.transform = `translateY(${finalY + 2}px)`;
        }, 240);
        T(() => {
          if (!el) return;
          // Settle
          el.style.transition = "transform 110ms ease-out";
          el.style.transform = `translateY(${finalY}px)`;
        }, 330);
      }, delayMs + WINDUP_MS + spinDurationMs);

      return () => {
        timeouts.forEach(clearTimeout);
        if (tickIntervalRef.current) {
          clearInterval(tickIntervalRef.current);
          tickIntervalRef.current = null;
        }
        if (el) {
          el.classList.remove("blur-heavy", "blur-med", "blur-light");
        }
      };
    }
    if (state === "idle") {
      setPhase("idle");
      const el = stripRef.current;
      if (el) {
        el.style.transition = "none";
        el.style.transform = "translateY(0px)";
      }
    }
  }, [state, target, cellHeight, spinDurationMs, delayMs]);

  const winning = win && phase === "landed";

  return (
    <div
      className={`reel-window flex-1 ${anticipation ? "anticipation" : ""}`}
      style={{ height: cellHeight * 3 }}
      role="img"
      aria-label={phase === "landed" ? `Reel landed on ${target}` : "Reel"}
    >
      <div className={`payline ${winning ? "win" : ""}`} />
      <div className={`payline-pointer left ${winning ? "win" : ""}`} />
      <div className={`payline-pointer right ${winning ? "win" : ""}`} />
      <div className="reel-glass" />
      <div ref={blurRef} className="reel-blur" />

      <div
        ref={stripRef}
        className="reel-strip"
        style={{
          transform: phase === "idle" ? `translateY(0px)` : undefined,
        }}
      >
        {phase === "idle" ? (
          [target, target, target].map((g, i) => (
            <div
              key={i}
              style={{ height: cellHeight }}
              className={`reel-cell ${i === 1 && winning ? "winner" : ""}`}
            >
              <SymbolBadge goodie={g} size={cellHeight * 0.58} winning={i === 1 && winning} dim={i !== 1} />
            </div>
          ))
        ) : (
          strip.map((g, i) => {
            const isFinalLanded = i === strip.length - 1;
            return (
              <div
                key={i}
                style={{ height: cellHeight }}
                className={`reel-cell ${winning && isFinalLanded ? "winner" : ""}`}
              >
                <SymbolBadge goodie={g} size={cellHeight * 0.58} winning={winning && isFinalLanded} />
              </div>
            );
          })
        )}
      </div>

      {winning && (
        <div
          className="absolute inset-0 pointer-events-none z-[2]"
          style={{
            background: "radial-gradient(ellipse at center, rgba(250, 204, 21, 0.18), transparent 65%)",
            boxShadow: "inset 0 0 60px rgba(250, 204, 21, 0.35)",
          }}
        />
      )}
    </div>
  );
}

function SymbolBadge({ goodie, size, winning, dim }: { goodie: GoodieKey; size: number; winning?: boolean; dim?: boolean }) {
  return (
    <div
      className="relative flex items-center justify-center"
      style={{
        width: size * 1.4,
        height: size * 1.4,
        borderRadius: 16,
        background: winning
          ? "radial-gradient(circle at 30% 25%, rgba(254, 240, 138, 0.35), rgba(250, 204, 21, 0.08) 60%, transparent 75%)"
          : "radial-gradient(circle at 30% 25%, rgba(255,255,255,0.08), transparent 55%)",
        boxShadow: winning
          ? "0 0 24px rgba(250, 204, 21, 0.5), inset 0 0 20px rgba(254, 240, 138, 0.2)"
          : "inset 0 0 12px rgba(0,0,0,0.4)",
        opacity: dim ? 0.85 : 1,
      }}
    >
      <GoodieIcon
        goodie={goodie}
        size={size}
        strokeWidth={1.9}
        className={winning ? "text-yellow-200" : "text-white/95"}
      />
    </div>
  );
}
