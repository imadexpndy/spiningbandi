 Football Slot Machine
UX / UI Design Brief & Specification (v1.0)
Audience: Senior Product Designer / UI Designer
Goal: produce a next-generation visual and interaction redesign of an existing TanStack Start web app. This document captures product intent, user flows, screen-by-screen requirements, interaction details, motion language, accessibility, and the design-token contract used in code so the new design can drop into the existing system with minimal friction.

1. Product Summary
Bandi Mancho is a sequential, single-device, football-themed 3-reel slot machine used at events, kiosks, brand activations, and watch parties. Players take turns on the same device. Each player:

Checks in (name + email).
Spins a 3-reel slot machine up to 5 times.
Wins a football "goodie" (ball, jersey, trophy, boot, glove, whistle) when all three reels match.
Sees their trophy case and hands the device to the next player.
A session leaderboard shows everyone's haul.
Tone: premium sports broadcast meets esports cabinet — confident, kinetic, a little arcade, never childish. Think UEFA Champions League scoreboard × modern fintech polish × Apple Arcade restraint.

2. Personas & Contexts of Use
Persona	Context	Primary needs
Event attendee (primary)	Standing at a kiosk / tablet at a fan zone, 30–90 seconds of attention.	Instant clarity, satisfying feedback, zero learning curve, one-thumb reach.
Brand/event host	Walks players through the device, monitors leaderboard on a secondary screen.	Clear "who's playing now", easy reset to next player, readable leaderboard from 2–3m.
Remote player on phone	Plays standalone on their own device after scanning a QR.	Mobile-first layout, fast load, social-shareable win moments.
Devices to support (in priority order):

Mobile portrait, 360–430 px (one-hand).
Tablet portrait & landscape, 768–1180 px (kiosk).
Desktop, 1280–1920 px (host monitor, leaderboard display).
Optional TV / projector 1080p (leaderboard-only mode).
3. Information Architecture
/                 Landing / hero — explains the game, CTA "Start playing"
/register         Player check-in (name, email) — "Player 0X"
/play             Slot machine + trophy case (the heart of the product)
/results          Per-player summary + "Next player" CTA
/leaderboard      Session-wide ranking, live-polled
Global chrome: a slim header with logo, current player chip, and links to Play / Leaderboard. No footer on /play (immersive). Standard footer elsewhere with credits + legal.

4. End-to-End User Flow
[Landing]
   │ tap "Start playing"
   ▼
[Register Player N]
   │ submit valid name + email
   ▼
[Play screen — 5 spins]
   │  spin → animate → outcome
   │  win → confetti + goodie modal → continue
   │  loss → subtle "try again" microcopy
   │  trophy case updates in real time
   │ when spinsLeft == 0
   ▼
[Results screen]
   │ summary of goodies + share/print
   │ "Next player" → clears session player → /register
   │ "View leaderboard" → /leaderboard
   ▼
[Leaderboard]
   │ ranks all players this session
   │ "Add another player" → /register
Edge flows to design for:

Returning user on /play without a registered player → redirect to /register with toast.
Network failure on win submit → optimistic UI, retry with toast, never block gameplay.
Reduced-motion preference → no reel kinetic blur, no confetti burst (use a soft pulse).
Out-of-spins state → primary CTA swaps to "See results", spin button disabled with explainer.
Duplicate email in same session → allowed (fun rivalries), but show "Welcome back, {name}".
5. Screen-by-Screen Specification
5.1 Landing (/)
Purpose: Hook the player in 3 seconds, communicate "spin to win football goodies."

Required modules (top → bottom):

Hero
Eyebrow: STADIUM EDITION · BANDI MANCHO
H1 (display, 56–96 px): kinetic, two-line, with one accent word in gradient.
Sub (18–20 px): one sentence. ≤ 110 chars.
Primary CTA: "Start playing" → /register.
Secondary CTA (ghost): "View leaderboard" → /leaderboard.
Decorative reel preview: 3 mini reels with idle micro-animation (slow drift, occasional symbol swap every 4–6 s).
How it works — 3 steps in a horizontal card row (Check in → Spin 5× → Win goodies). Each step has an icon, title, 1-line description.
Goodie gallery — the 6 collectibles with name + rarity tag. Establishes the "what can I win" promise.
Footer — credits, year, small legal.
Hero animation direction: background uses a subtle, slow-drifting football-pitch line motif (chalk lines) + 2–3 floodlight glows. Avoid stock stadium photos.

5.2 Player Check-in (/register)
Purpose: Frictionless capture of name + email, with a clear sense of "you're Player 03 in this session."

Layout: single centered card, max-width ~480 px. On desktop, flank with a passive visual (mini reel cluster or trophy silhouettes) without competing.

Fields:

Full name — required, 1–60 chars, letters/spaces/'/-. Inline validation on blur. Autofocus on mount.
Email — required, valid format, max 120 chars. Used for receipt + future event marketing (opt-in copy).
Consent checkbox (optional, host-toggleable) — "Email me about future events."
Behavior:

Submit button is disabled until both fields are valid.
On submit: loading state on the button (spinner + label "Checking in…"), then route push to /play.
Error states inline under each field; no modal alerts.
Header chip shows Player 0N based on session-stored count.
Microcopy tone: confident and brief ("You're up.", "Lock in your name to spin.").

5.3 Play (/play) — the hero screen
This screen is the product. Spend the most design time here.

5.3.1 Layout
Desktop / tablet landscape (≥ 1024 px): split-screen.
Left column (≈ 60–70%): slot machine cabinet + spin controls.
Right column (≈ 30–40%, 320–400 px): trophy case + "how matching works" info card.
Mobile (< 1024 px): single column, order = top status → slot cabinet → result strip → primary CTA → trophy case → info card.
5.3.2 Top status row (3 modules, equal height)
Player chip — avatar monogram (gradient circle), name, email.
Session progress — label, X/5 counter, progress bar, "Spins left" stat.
Goodies won — large numeric (display font), motivational microcopy that changes with count.
5.3.3 The slot cabinet
Framed as a jumbotron / scoreboard, not a Vegas slot. Industrial-feel bezel, subtle inner shadow, soft top gloss, side LED notches (small glowing dots).
Status bar (above reels): "LIVE" indicator (pulsing dot), cabinet ID ("Cabinet 01"), current time HH:MM.
3 reels centered, equal gap, on a dark inner panel. Each reel is a tall window showing 1 symbol on the payline with partial neighbors above/below (top/bottom fade mask to suggest motion continuity).
Payline: a thin horizontal accent line across the center; intensifies (glow + color) only on a win.
Symbols: 6 football icons — ⚽ ball, 👕 jersey, 🏆 trophy, 🥾 boot, 🧤 glove, 📣 whistle. The redesign should replace emojis with custom monoline icons (single weight, ~2.5 px stroke at 96 px) for brand consistency. Provide light + dark variants.
Legend row (below reels): all 6 symbols at 40% opacity; the matched symbol(s) light to 100% after a win.
Spin meter: 5 pill segments, filled in gold gradient as spins are consumed.
5.3.4 Reel motion (canonical spec)
Idle: completely still, faint inner gradient.
Spin start: ease-in over 120 ms to full velocity (~25 symbols/sec visual rate), with vertical motion blur (CSS filter or pre-rendered blur strip).
Spin sustain: 700–900 ms of constant speed. Reels are visually independent strips of randomized symbols.
Stop: reels stop left → middle → right, each 200–250 ms after the previous. Ease-out cubic-bezier (.2,.7,.2,1) over ~500 ms, landing the target symbol exactly on the payline (must be pixel-accurate at every breakpoint).
Post-stop micro-bounce on the landed symbol (4–6 px overshoot, 120 ms).
Win: 250 ms after the third reel stops → payline glow ramps up → reels softly pulse with a gold ring → confetti burst from 3 origins → win modal slides up after 350 ms.
5.3.5 Result strip (below reels)
A single 44 px tall card: "Last spin" label + outcome ("Match! 🏆 Trophy" / "No match — try again" / "Reels spinning…") + timestamp on the right.

5.3.6 Controls
Primary CTA — "Spin · N left" — 56 px tall, full width on mobile, gradient fill, glow shadow. Disabled when spinning or spinsLeft === 0. Keyboard shortcut: Space.
Secondary CTA — context-dependent:
If spins remain: "Next player" (ghost, low-emphasis, requires confirmation modal to prevent accidental tap mid-session).
If out of spins: "See results →" (secondary fill).
Keyboard hint below the row: Press [Space] to spin.
5.3.7 Win modal
Centered dialog, ~420 px wide, gold-edge border, soft glow shadow.
Title: "GOAL!" in display font, gradient shimmer animation (1.4 s loop).
Large icon of the won goodie (~128 px), gentle float animation (3 s sine).
Subtitle: "You won a {Goodie Label}!"
Primary CTA: "Continue" → closes modal, returns focus to spin button.
Tertiary action: "Share" (copies a deep link + line of text to clipboard, toast on success).
Dismiss on Esc, click outside, or "Continue."
5.3.8 Trophy case (right column / below on mobile)
Card with title "Trophy case" + count badge.
Grid of 6 slots (one per goodie type), each showing icon + label + count badge (e.g. ×2). Unowned slots are 25% opacity with a dashed border — clearly "lockable" but visible so the player knows what's possible.
Newly-won slot animates in: scale 0.85 → 1.05 → 1.0 over 350 ms, count badge punches in after.
5.3.9 Info card ("How matching works")
Small explainer with 3 bullets. Persistent on desktop, collapsed accordion on mobile to save vertical space.
5.4 Results (/results)
Purpose: Celebrate the player, summarize their haul, hand off.

Hero stat: total goodies won, large display number.
Goodie strip: horizontal cards for each won goodie with rarity tag.
Spin breakdown: 5 small cells (one per spin) — green check if it was a winning spin.
CTAs:
Primary: "Next player →" (clears session player, routes to /register).
Secondary: "View leaderboard".
Tertiary: "Share my haul".
5.5 Leaderboard (/leaderboard)
Purpose: Friendly competition + recap.

Title + session info (player count, total spins, total goodies).
Ranked table:
Rank badge (1st = gold, 2nd = silver, 3rd = bronze, rest = numeric in muted style).
Player name + first-letter avatar.
Goodie inline strip (icons + counts).
Total goodies (right-aligned, tabular numerals).
Auto-refresh every 5 s with a subtle "Updated 3s ago" caption.
Empty state: illustration + "No players yet — be the first to spin."
"Add another player" CTA pinned at the bottom on mobile, top-right on desktop.
6. Visual Language
6.1 Mood & references
UEFA Champions League broadcast graphics (typography, kinetic energy).
Apple Arcade card surfaces (depth, restraint).
Linear / Vercel dashboards (semantic tokens, minimal chrome).
Modern sportsbook apps (DraftKings, Stake) for cabinet density without the casino kitsch.
Avoid: stock football photography, generic "spin to win" carnival aesthetics, Comic Sans-adjacent playfulness, emoji-heavy UI.

6.2 Color (current code contract)
The current palette is Midnight Indigo (deep navy + electric indigo). It is implemented as OKLCH tokens in src/styles.css. Designers should propose updated palettes within this token contract — names stay, values can change.

Token	Current value (OKLCH)	Role
--background	0.16 0.04 280	App background
--foreground	near-white	Body text
--card	slightly lighter than bg	Surfaces
--primary	electric indigo	Buttons, focus
--gold (legacy name)	0.66 0.22 278	Accent / wins / CTAs (despite the name, currently an indigo — keep the token name, change the value if needed)
--gold-foreground	dark	Text on gold/CTA
--muted-foreground	desaturated	Secondary text
--ring	primary tint	Focus rings
Provide light + dark themes. Default is dark.

6.3 Typography
Role	Family	Weight	Size scale
Display / headings	Space Grotesk	600/700	28 / 36 / 48 / 64 / 80
Body / UI	DM Sans	400/500/600	12 / 14 / 16 / 18
Numerics, labels, time, IDs	JetBrains Mono	400/500	10 / 12 / 14 (uppercase, letter-spacing 0.22 em for labels)
Type rules:

Display font ONLY for h1–h3, big stats, CTAs in caps.
Mono ONLY for labels, timestamps, counters (tabular numerals).
Never use a serif. Never mix more than these 3 families.
6.4 Surfaces & elevation
Glass — backdrop-blur + 8–10% white tint over the navy background. Used for status cards, info modules. Border: 1 px rgba(255,255,255,.06).
Scoreboard frame — deeper black inset, dual border (outer subtle, inner brighter), soft outer glow. Reserved for the slot cabinet.
Solid card — --card token, used for modals, leaderboard rows.
Elevation is communicated with glow (colored, low-opacity outer shadow), not drop shadow. Three steps: none / shadow-glow / shadow-glow-strong.
6.5 Iconography
Custom monoline set, 24 px grid, 2 px stroke, rounded joins.
Two weights: regular (UI) and bold (in the slot cabinet, 96 px+).
Goodie icons must read at 24 px (legend) and 128 px (win modal).
6.6 Imagery
Avoid photography in core flows. Use illustrations + geometric motifs (chalk pitch lines, halftone, floodlight gradients).
Empty states get spot illustrations (line + 1 accent color).
7. Motion Language
Motion	Duration	Easing	Notes
UI hover/press	120–160 ms	ease-out	Subtle scale 0.98 on press.
Card enter	240 ms	cubic-bezier(.2,.7,.2,1)	Fade + 8 px up.
Modal enter	280 ms	same	Scale 0.96 → 1.0 + fade.
Reel spin sustain	700–900 ms	linear	Per reel; staggered stops.
Reel stop	500 ms	cubic-bezier(.2,.7,.2,1)	Lands on payline pixel-perfect.
Confetti burst	1.2 s	n/a	3 origins, gold + indigo + white.
Idle glow / shimmer	1.4–3 s loop	sine	Used sparingly: CTA, win title, payline.
Reduced motion: disable spin blur, replace confetti with a soft radial pulse, swap shimmer for a static gradient. Maintain feedback parity (the player still knows they won).

8. Accessibility
WCAG 2.2 AA minimum, AAA where feasible on body text.
Color contrast: body text ≥ 7:1 on background; CTA text ≥ 4.5:1.
All interactive elements ≥ 44×44 px touch target.
Visible focus ring (2 px, --ring) on every focusable element.
Space triggers spin; Enter submits forms; Esc closes modals.
Live region (aria-live="polite") announces spin outcome and wins.
Reels have aria-label per stop ("Reel 1 landed on ball").
Trophy case slots have aria-label="Won 2 jerseys" etc.
All animations respect prefers-reduced-motion: reduce.
Form fields have visible labels (not placeholder-only), inline error text, aria-describedby wiring.
9. Responsive Rules
Breakpoint	Layout change
< 480 px	Single column. Status row collapses to 1 card (carousel of 3). Spin CTA full-width, sticky bottom.
480–768 px	Single column. Status row is a 3-col compact grid. Trophy case below cabinet.
768–1024 px	Cabinet centered, trophy case below in 2-col grid.
≥ 1024 px	Split: cabinet left (≈ 1fr), sidebar right (360–400 px fixed).
≥ 1440 px	Max-width 1280 px container, generous whitespace, optional ambient pitch-line background.
Touch and pointer: design for thumb-zone on mobile (primary CTA in lower third). Hover states are decorative-only — never the only affordance.

10. Content & Microcopy
Voice: confident, brief, sport-broadcast cadence. Never cute.
Win line examples: "GOAL!", "Top corner.", "Back of the net.", "Hat-trick incoming." (rotate randomly).
Loss line examples: "Off the post.", "Saved.", "Just wide.", "Try again." (rotate randomly).
Numbers always tabular. Times are HH:MM local. Labels are UPPERCASE + tracked.
11. Component Inventory (for the design system file)
The redesign should produce a Figma library with these components, each in default / hover / active / focus / disabled / loading states:

Button — Primary, Secondary (ghost), Tertiary (text), Destructive.
Input — text, email, with inline validation.
Checkbox & Radio.
Card — Glass, Solid, Scoreboard.
Modal / Dialog — with header, body, footer.
Toast — info, success, error.
Badge — count, rarity, rank (gold/silver/bronze).
Avatar — monogram with gradient.
Progress — linear, segmented (spin meter).
Stat block — label + big numeric.
Reel cell (idle / spinning / landed / winning).
Slot cabinet frame.
Trophy slot (locked / unlocked / newly-won).
Leaderboard row.
Empty state.
Header bar.
12. Deliverables Expected from the Designer
Figma file organized as: Foundations / Components / Screens / Prototypes / Motion specs.
All 5 screens in mobile (375), tablet (834), and desktop (1440) — light + dark themes.
Interactive prototype of the play loop end-to-end (register → 1 spin → win modal → results).
Motion specs as Lottie or short MP4s for: reel spin & stop, win modal entrance, confetti, CTA idle glow.
Token export matching the names in §6.2 so engineering can swap values into src/styles.css with no renaming.
Icon set (SVG, 24/48/96 px artboards) for the 6 goodies + UI icons (spin, share, leaderboard, close, check).
Accessibility annotations on each screen (focus order, ARIA labels, contrast notes).
Empty / error / loading states for each screen.
13. Out of Scope (do not redesign)
Sound design (will be added in a later phase).
Native mobile app shell.
Real-money mechanics, payments, age-gating.
Multi-language localization (design for English copy lengths but keep room for +30% expansion).
14. Success Criteria
A redesign is successful if:

A first-time player completes registration → first spin in ≤ 20 seconds.
The win moment is unmistakable (no player ever asks "did I win?").
The screen reads at 2 m on a tablet (kiosk mode).
The UI works one-handed on a 375 px phone with no horizontal scroll.
The visual language feels like a 2026 sports product — not an AI-generated template.
All states (loading, empty, error, reduced-motion) are designed, not afterthoughts.
End of brief — v1.0. Engineering contact: this app is built on TanStack Start + Tailwind v4 + shadcn/ui, with semantic tokens in src/styles.css. Any new tokens must be added there before usage.