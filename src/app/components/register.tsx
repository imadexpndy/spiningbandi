import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { ArrowLeft, ArrowRight, Loader2, Mail, User } from "lucide-react";
import { GoodieIcon, GOODIES } from "./goodie-icon";
import { useStore, store } from "../store";

export function Register() {
  const playerNumber = useStore((s) => s.players.length + 1);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    nameRef.current?.focus();
  }, []);

  const validateName = (v: string) => {
    if (!v.trim()) return "Le nom est requis.";
    if (v.length > 60) return "60 caractères maximum.";
    if (!/^[\p{L}\s'\-.]+$/u.test(v)) return "Lettres, espaces, ' . - uniquement.";
    return undefined;
  };
  const validateEmail = (v: string) => {
    if (!v.trim()) return "L'e-mail est requis.";
    if (v.length > 120) return "E-mail trop long.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return "Utilisez un e-mail valide.";
    return undefined;
  };

  const nameOk = !validateName(name);
  const emailOk = !validateEmail(email);
  const canSubmit = nameOk && emailOk && !submitting;

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ne = validateName(name);
    const ee = validateEmail(email);
    setErrors({ name: ne, email: ee });
    if (ne || ee) return;
    setSubmitting(true);
    setTimeout(() => {
      store.registerPlayer(name.trim(), email.trim());
    }, 600);
  };

  return (
    <main className="relative min-h-[calc(100vh-64px)]">
      <div className="absolute inset-0 pitch-bg pitch-lines pointer-events-none" />
      <div className="relative mx-auto max-w-[1100px] px-5 sm:px-8 py-10 sm:py-16">
        <button
          onClick={() => store.navigate("landing")}
          className="inline-flex items-center gap-1.5 text-sm text-slate-900/55 hover:text-slate-900 mb-6"
        >
          <ArrowLeft className="w-4 h-4" /> Retour
        </button>

        <div className="grid lg:grid-cols-[1fr_480px_1fr] gap-8 items-center">
          <SidePanel align="right" />

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="glass rounded-3xl p-7 sm:p-9"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="label-mono text-slate-900/50">Inscription</span>
              <span className="label-mono px-2 py-1 rounded-md bg-slate-900/5 text-slate-900/70 tabular">
                Joueur {String(playerNumber).padStart(2, "0")}
              </span>
            </div>
            <h1 className="font-display font-semibold mt-3" style={{ fontSize: "clamp(28px,4vw,40px)" }}>
              À vous de jouer.
            </h1>
            <p className="mt-2 text-slate-900/55 leading-relaxed">
              Entrez votre nom pour lancer les rouleaux. Votre score restera au classement pour toute la soirée.
            </p>

            <form onSubmit={onSubmit} noValidate className="mt-7 space-y-5">
              <Field
                id="name"
                label="Nom complet"
                icon={<User className="w-4 h-4" />}
                error={errors.name}
              >
                <input
                  ref={nameRef}
                  id="name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) setErrors({ ...errors, name: undefined });
                  }}
                  onBlur={() => setErrors((s) => ({ ...s, name: validateName(name) }))}
                  placeholder="Marta Silva"
                  maxLength={60}
                  className="w-full bg-transparent outline-none text-[16px] placeholder-slate-900/30"
                  aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? "name-err" : undefined}
                />
              </Field>

              <Field
                id="email"
                label="E-mail"
                icon={<Mail className="w-4 h-4" />}
                error={errors.email}
                hint="Pour le reçu de votre lot. Pas de spam."
              >
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors({ ...errors, email: undefined });
                  }}
                  onBlur={() => setErrors((s) => ({ ...s, email: validateEmail(email) }))}
                  placeholder="you@club.com"
                  maxLength={120}
                  className="w-full bg-transparent outline-none text-[16px] placeholder-slate-900/30"
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? "email-err" : "email-hint"}
                />
              </Field>

              <label className="flex items-start gap-3 cursor-pointer select-none">
                <span
                  className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center transition ${
                    consent ? "bg-primary border-primary" : "border-slate-900/20 bg-slate-900/5"
                  }`}
                >
                  {consent && (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  )}
                </span>
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="sr-only"
                />
                <span className="text-sm text-slate-900/65 leading-snug">
                  Recevoir les actualités des prochains événements. <span className="text-slate-900/40">Optionnel.</span>
                </span>
              </label>

              <button
                type="submit"
                disabled={!canSubmit}
                className="group w-full h-14 rounded-2xl cta-gradient text-white font-medium flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed enabled:idle-glow"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Inscription…
                  </>
                ) : (
                  <>
                    Commencer à jouer
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </>
                )}
              </button>
            </form>
          </motion.div>

          <SidePanel align="left" />
        </div>
      </div>
    </main>
  );
}

function Field({
  id,
  label,
  icon,
  children,
  error,
  hint,
}: {
  id: string;
  label: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  error?: string;
  hint?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="label-mono text-slate-900/55 block mb-2">
        {label}
      </label>
      <div
        className={`flex items-center gap-3 px-4 h-14 rounded-2xl bg-slate-900/4 border transition ${
          error ? "border-red-400/60" : "border-slate-900/10 focus-within:border-slate-900/30 focus-within:bg-slate-900/6"
        }`}
      >
        <span className="text-slate-900/40">{icon}</span>
        {children}
      </div>
      {error ? (
        <p id={`${id}-err`} className="mt-2 text-xs text-red-400">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-2 text-xs text-slate-900/40">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

function SidePanel({ align }: { align: "left" | "right" }) {
  return (
    <div className={`hidden lg:flex flex-col gap-3 ${align === "right" ? "items-end" : "items-start"}`}>
      {GOODIES.slice(...(align === "right" ? [0, 3] : [3, 6])).map((g, i) => (
        <motion.div
          key={g.key}
          initial={{ opacity: 0, x: align === "right" ? 20 : -20 }}
          animate={{ opacity: 0.85, x: 0 }}
          transition={{ delay: 0.2 + i * 0.08 }}
          className="glass rounded-2xl px-4 py-3 flex items-center gap-3"
        >
          <GoodieIcon goodie={g.key} size={36} className="text-slate-900/80" />
          <div className="leading-tight">
            <div className="text-[13px] font-medium">{g.label}</div>
            <div className="label-mono text-slate-900/40 mt-0.5">{g.rarity}</div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
