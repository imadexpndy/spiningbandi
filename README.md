# 🎰 Bandi Mancho — Football Slot Machine

A premium football-themed 3-reel slot machine web app for live events, kiosks, and brand activations. Players check in, spin to win football goodies, and compete on a session leaderboard.

## Tech Stack

- **React 18** + **Vite 6** + **TypeScript**
- **Tailwind CSS v4** (CSS-based config, no `tailwind.config.js`)
- **shadcn/ui** (Radix primitives) — 48 UI components
- **Motion** (formerly Framer Motion) for animations
- **Sonner** for toasts, **canvas-confetti** for win celebrations
- Custom lightweight state management via `useSyncExternalStore`

## Getting Started

```bash
# Install dependencies
pnpm install
# or
npm install

# Start dev server
npm run dev

# Build for production
npm run build
```

## Project Structure

See [LOVABLE.md](./LOVABLE.md) for complete architecture documentation.

## Screens

1. **Landing** — Hero page with game explanation
2. **Register** — Player check-in (name + email)
3. **Play** — The slot machine (3 reels, 5 spins, win detection)
4. **Results** — Per-player summary
5. **Leaderboard** — Session-wide rankings

## Design

- **Theme**: Midnight Indigo (deep navy + electric indigo)
- **Fonts**: Space Grotesk (display), DM Sans (body), JetBrains Mono (numerics)
- **Tokens**: All defined as CSS custom properties in `src/styles/globals.css`