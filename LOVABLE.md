# 🎰 Bandi Mancho — Football Slot Machine (Lovable Onboarding Guide)

> **Purpose of this file**: This document is written specifically for Lovable AI to understand the full project context, architecture, design decisions, and constraints. Read this FIRST before making any changes.

---

## 1. What Is This Project?

**Bandi Mancho** is a football-themed 3-reel slot machine web app used at live events, kiosks, brand activations, and watch parties. Players take turns on the same device:

1. **Check in** with name + email
2. **Spin** a 3-reel slot machine up to 5 times
3. **Win** football "goodies" (ball, jersey, trophy, boot, glove, whistle) when all 3 reels match
4. **See results** and hand the device to the next player
5. A **session leaderboard** shows everyone's haul

**Tone**: Premium sports broadcast meets esports cabinet — confident, kinetic, arcade, never childish. Think UEFA Champions League scoreboard × modern fintech polish.

---

## 2. Tech Stack

| Layer | Technology | Version |
|---|---|---|
| **Framework** | React | 18.3.1 |
| **Build tool** | Vite | 6.3.5 |
| **CSS** | Tailwind CSS v4 | 4.1.12 (via `@tailwindcss/vite` plugin) |
| **UI Components** | shadcn/ui (Radix primitives) | Latest |
| **Animation** | Motion (formerly Framer Motion) | 12.x (`motion/react`) |
| **Styling architecture** | CSS custom properties (design tokens) in `src/styles/` |
| **State management** | Custom lightweight store using `useSyncExternalStore` (no Redux, no Zustand) |
| **Routing** | In-app state-based routing (NOT React Router for pages — `route` is a state field) |
| **Toasts** | Sonner |
| **Confetti** | canvas-confetti |
| **Package manager** | pnpm (workspace mode via `pnpm-workspace.yaml`) |

### ⚠️ Critical Notes for Lovable

- **DO NOT** add `react` or `react-dom` to `dependencies` — they are in `peerDependencies` intentionally (Figma Make convention). Lovable should resolve them as peers.
- **Tailwind v4** uses `@tailwindcss/vite` plugin — there is NO `tailwind.config.js` file. Configuration is done via CSS `@theme` directives in `src/styles/tailwind.css` and `src/styles/globals.css`.
- The `@` alias is configured in `vite.config.ts` to point to `./src`.
- The `figmaAssetResolver` plugin in `vite.config.ts` resolves `figma:asset/` imports to `src/assets/` — keep this plugin even if no assets exist yet.

---

## 3. Project Structure

```
├── index.html                  # Vite entry HTML
├── package.json                # Dependencies & scripts (pnpm)
├── pnpm-workspace.yaml         # pnpm workspace config
├── vite.config.ts              # Vite config (React + Tailwind + Figma asset resolver)
├── postcss.config.mjs          # PostCSS config
├── default_shadcn_theme.css    # Default shadcn theme reference (for token reference)
├── ATTRIBUTIONS.md             # Credits
├── guidelines/
│   └── Guidelines.md           # Design guidelines template (customize here)
│
└── src/
    ├── main.tsx                # React entry point — mounts <App />
    │
    ├── styles/
    │   ├── index.css           # Master CSS import (imports tailwind.css)
    │   ├── tailwind.css        # Tailwind v4 directives (@import "tailwindcss")
    │   ├── globals.css         # 🎨 DESIGN TOKENS + global styles (THE source of truth)
    │   ├── theme.css           # Additional theme overrides
    │   └── fonts.css           # Font imports (Space Grotesk, DM Sans, JetBrains Mono)
    │
    ├── app/
    │   ├── App.tsx             # Root component — route switch + AnimatePresence transitions
    │   ├── store.ts            # 📦 Global state (route, players, spins) — useSyncExternalStore
    │   ├── sound.ts            # Sound effects engine (Web Audio API)
    │   │
    │   └── components/
    │       ├── header.tsx      # App header (logo, player chip, nav)
    │       ├── landing.tsx     # Landing page — hero, CTA, how-it-works, goodie gallery
    │       ├── register.tsx    # Player registration form (name + email)
    │       ├── play.tsx        # 🎮 THE MAIN SCREEN — slot cabinet, reels, spin controls, trophy case
    │       ├── slot-reel.tsx   # Individual reel component with spin animation
    │       ├── results.tsx     # Per-player results summary
    │       ├── leaderboard.tsx # Session leaderboard
    │       ├── goodie-icon.tsx # SVG icons for the 6 football goodies
    │       │
    │       ├── figma/
    │       │   └── ImageWithFallback.tsx  # Image component with fallback (Figma Make utility)
    │       │
    │       └── ui/             # 📐 shadcn/ui component library (48 components)
    │           ├── button.tsx
    │           ├── card.tsx
    │           ├── dialog.tsx
    │           ├── input.tsx
    │           ├── progress.tsx
    │           ├── badge.tsx
    │           ├── table.tsx
    │           ├── tooltip.tsx
    │           ├── utils.ts    # cn() utility (clsx + tailwind-merge)
    │           ├── use-mobile.ts
    │           └── ... (40+ more shadcn components)
    │
    └── imports/
        └── pasted_text/
            └── football-slot-ux-brief.md  # 📋 Full UX/UI design specification (READ THIS)
```

---

## 4. Application Routes (State-Based)

Routes are managed via `store.ts` — NOT file-based routing. The `route` field in state determines which screen renders:

| Route | Component | Purpose |
|---|---|---|
| `"landing"` | `<Landing />` | Hero page, explains the game, CTAs |
| `"register"` | `<Register />` | Player check-in (name + email) |
| `"play"` | `<Play />` | 🎮 Slot machine — THE core screen |
| `"results"` | `<Results />` | Per-player summary after 5 spins |
| `"leaderboard"` | `<Leaderboard />` | Session-wide ranking |

**Navigation**: Call `store.navigate("routeName")` to change screens. There are guards:
- If a user hits `/play` or `/results` without being registered → redirected to `register`
- After submitting registration → auto-navigates to `play`

---

## 5. State Architecture

The state store (`src/app/store.ts`) uses a minimal custom implementation:

```typescript
interface State {
  route: Route;                    // Current screen
  currentPlayerId: string | null;  // Active player
  players: Player[];               // All session players
}

interface Player {
  id: string;
  number: number;         // Player sequence (Player 01, 02, etc.)
  name: string;
  email: string;
  spins: Spin[];          // Array of up to 5 spin results
  goodies: Record<GoodieKey, number>;  // Won items with counts
}

interface Spin {
  result: [GoodieKey, GoodieKey, GoodieKey];  // 3 reel results
  win: boolean;
  goodie?: GoodieKey;     // Which goodie was won (if win)
  timestamp: number;
}
```

**Key store methods**:
- `store.navigate(route)` — change screen
- `store.registerPlayer(name, email)` — create player, auto-navigate to play
- `store.addSpin(spin)` — record a spin result
- `store.clearCurrentPlayer()` — reset for next player
- `useStore(selector)` — React hook using `useSyncExternalStore`

---

## 6. The 6 Goodies (Collectible Items)

These are the football-themed prizes. Their keys are used throughout the codebase:

| Key | Label | Icon |
|---|---|---|
| `ball` | Ball | ⚽ Custom SVG |
| `jersey` | Jersey | 👕 Custom SVG |
| `trophy` | Trophy | 🏆 Custom SVG |
| `boot` | Boot | 🥾 Custom SVG |
| `glove` | Glove | 🧤 Custom SVG |
| `whistle` | Whistle | 📣 Custom SVG |

Icons are defined as React components in `src/app/components/goodie-icon.tsx`.

---

## 7. Design System & Tokens

All design tokens are defined as CSS custom properties in `src/styles/globals.css`. This is the **single source of truth** for colors, spacing, and theming.

### Color Palette (Midnight Indigo theme)
The app uses OKLCH color values:

| Token | Role |
|---|---|
| `--background` | App background (deep navy) |
| `--foreground` | Body text (near-white) |
| `--card` | Surface color (slightly lighter than bg) |
| `--primary` | Buttons, focus rings (electric indigo) |
| `--gold` | Accent / wins / CTAs (despite name — currently indigo, token name preserved) |
| `--muted-foreground` | Secondary text |
| `--ring` | Focus ring color |

### Typography
| Role | Font Family | Usage |
|---|---|---|
| Display / headings | Space Grotesk | h1–h3, big stats, CTAs |
| Body / UI | DM Sans | General text, labels, descriptions |
| Numerics / labels | JetBrains Mono | Timestamps, counters, IDs |

**Rule**: Never use a serif. Never mix more than these 3 font families.

---

## 8. Key UI Patterns

### Slot Machine (play.tsx)
- 3 reels with independent spin animations
- Reels stop left → middle → right with staggered timing
- Win detection: all 3 reels show the same goodie
- Win celebration: confetti burst + "GOAL!" modal
- 5 spins per player, tracked via spin meter

### Reel Animation (slot-reel.tsx)
- Idle: completely still
- Spin: ease-in to full velocity, sustained 700-900ms, then ease-out with micro-bounce
- Uses CSS transforms and motion library for smooth animation
- Respects `prefers-reduced-motion`

### Trophy Case
- Grid of 6 slots showing owned vs unowned goodies
- Unowned: 25% opacity with dashed border
- Newly won: scale animation with count badge

---

## 9. What Has Been Built So Far

✅ **Complete screens**: Landing, Register, Play, Results, Leaderboard
✅ **Full slot machine**: 3-reel spinning with win/loss detection
✅ **Player management**: Registration, multi-player session
✅ **Trophy system**: Win tracking, goodie counting, trophy case display
✅ **Animations**: Page transitions (AnimatePresence), reel spins, confetti
✅ **Sound engine**: Web Audio API sound effects
✅ **Responsive design**: Mobile-first with tablet/desktop breakpoints
✅ **UI component library**: 48 shadcn/ui components configured
✅ **Design tokens**: Full OKLCH color system in CSS variables

---

## 10. What Lovable Should Know When Making Changes

### DO ✅
- Use the existing design tokens from `globals.css` — don't hardcode colors
- Use the `cn()` utility from `src/app/components/ui/utils.ts` for className merging
- Follow the existing component patterns (functional components, Motion for animation)
- Keep the store pattern — use `useStore()` hook for state access
- Use `store.navigate()` for routing, not React Router
- Use shadcn/ui components from the `ui/` directory when possible
- Import motion from `motion/react` (not `framer-motion`)
- Test at mobile (375px), tablet (768px), and desktop (1440px) widths

### DON'T ❌
- Don't add `react`/`react-dom` to regular dependencies (they're peerDependencies)
- Don't create a `tailwind.config.js` — Tailwind v4 uses CSS-based config
- Don't use `framer-motion` import — use `motion/react` instead
- Don't replace the custom store with Redux/Zustand unless explicitly asked
- Don't remove the `figmaAssetResolver` plugin from vite config
- Don't add file-based routing (react-router is a dependency but routing is state-based)
- Don't use serif fonts or add font families beyond the 3 specified
- Don't remove existing CSS custom properties without understanding their usage

### Build & Run
```bash
# Install dependencies
pnpm install
# or
npm install

# Development server
npm run dev

# Production build
npm run build
```

---

## 11. Full UX Specification

For the complete, detailed UX/UI design specification including screen-by-screen requirements, motion language, accessibility guidelines, and responsive breakpoints, see:

📋 **`src/imports/pasted_text/football-slot-ux-brief.md`**

This 294-line document is the authoritative design brief and should be consulted for any UX/UI decisions.

---

## 12. File Dependency Graph (Simplified)

```
index.html
  └── src/main.tsx
       ├── src/styles/index.css
       │    ├── tailwind.css → globals.css, theme.css, fonts.css
       │    └── (all design tokens)
       └── src/app/App.tsx
            ├── store.ts (state management)
            ├── sound.ts (audio engine)
            └── components/
                 ├── header.tsx
                 ├── landing.tsx
                 ├── register.tsx
                 ├── play.tsx ← imports slot-reel.tsx, goodie-icon.tsx
                 ├── results.tsx
                 ├── leaderboard.tsx
                 └── ui/* (shadcn components)
```

---

*This project was originally designed in Figma and exported via Figma Make, then significantly enhanced with custom game logic, animations, and a full design system. All components are production-ready and tested.*
