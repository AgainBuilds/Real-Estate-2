# PropertyFlow AI — Landing Page DESIGN.md

## 0. Brief
- Product: PropertyFlow AI — multi-tenant SaaS that captures, scores, and
  organizes real-estate leads from Instagram, WhatsApp, Facebook Messenger,
  and website forms into one dashboard.
- Audience: Nigerian real-estate company owners/agents — sales-driven,
  WhatsApp-native, mobile-first, skeptical of "tech" that doesn't obviously
  make them money. They need to feel this is premium and real, not a toy.
- Tier: L2→L3 hybrid. Rich scroll choreography, a signature hero moment,
  no true WebGL (see Don'ts — reliability over spectacle given no visual
  QA loop available while building).
- Business model context: founder sets up each client personally — this
  page sells the outcome, not a self-serve signup flow. Primary CTA is
  "talk to us," not "create account."

## 1. Visual Theme & Atmosphere
Deep-teal-and-brass "closing room at night" feeling — the calm confidence
of a deal about to close, not a bubbly startup demo. Continuity with the
existing PropertyFlow dashboard (same core palette) so the marketing site
and the product feel like one brand, not two.

## 2. Color Palette & Roles
```css
:root {
  --ink: #13221F;
  --ink-soft: #57655F;
  --ink-faint: #8B978F;
  --base: #0E3B37;
  --base-deep: #081F1C;
  --base-light: #1C5850;
  --accent: #C6963C;
  --accent-bright: #E4BB6E;
  --accent-soft: #F1E1BC;
  --paper: #F6F6F2;
  --paper-deep: #ECEDE7;
  --white: #FFFFFF;
  --border: #DDDED2;
  --border-on-dark: rgba(255,255,255,0.14);

  --rgb-base: 14,59,55;
  --rgb-accent: 198,150,60;
  --rgb-white: 255,255,255;
}
```
- `--base` / `--base-deep`: hero + dark section backgrounds, footer.
- `--accent`: every CTA, every "this is the AI" signal, hero glow.
- `--paper`: light section backgrounds (alternate with dark for rhythm).
- `--ink` / `--ink-soft`: text on light sections.
- `--white` / `rgba(255,255,255,x)`: text and borders on dark sections.
- Source-brand colors (WhatsApp green #25D366, Instagram #C13584,
  Facebook #1877F2) appear ONLY as small channel-icon accents inside the
  "connect everything" visual — never as section backgrounds.

## 3. Typography
- Display: Space Grotesk 500/600/700 — hero headline, section titles,
  big stat numbers.
- Body: IBM Plex Sans 400/500/600 — paragraphs, nav, buttons.
- Data/labels: IBM Plex Mono 400/500 — stat labels, badges, code-like tags.
- Google Fonts URL: `https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap`
- Scale (fluid, clamp-based): hero `clamp(2.5rem, 6vw, 4.5rem)` /
  section title `clamp(1.75rem, 3.5vw, 2.75rem)` / body `1.05rem` /
  small `0.875rem`.
- Forbidden: system-ui/Arial as anything but the final fallback; no
  script/handwriting fonts (wrong register for this buyer).

## 4. Component Stylings
- **Primary button**: solid `--accent`, `--base-deep` text, `border-radius: 0.9rem`,
  hover = lift 2px + brighten, active = scale 0.96, focus-visible = 2px
  `--accent-bright` outline.
- **Secondary button** (on dark): transparent, 1px `border-on-dark`, white
  text; hover = border brightens to accent, background tints 6% white.
- **Nav**: fixed, transparent over hero, gains `--base-deep` background +
  blur once scrolled past hero (scroll-position driven, not on-load).
- **Feature card**: `--white` bg, 1px `--border`, `border-radius: 1.25rem`,
  hover = lift + shadow, icon chip inside uses accent-tinted background.
- **Stat block**: no card chrome — just large mono/display number + label,
  sits directly on the section background.
- **Channel chip** (Instagram/WhatsApp/Facebook/Website tag): pill, 1px
  border in that channel's own tint, used only inside the hero demo card
  and the "connect everything" diagram.

## 5. Layout Principles
- Container max-width 1180px, side padding `clamp(1.25rem, 5vw, 3rem)`.
- Alternate dark (`--base-deep`) / light (`--paper`) sections for scroll
  rhythm — hero dark, problem light, how-it-works dark, features light,
  proof-stats dark, final CTA dark→darker.
- Feature grid: asymmetric Bento — one 2-col-span hero feature, others
  single-col, not a uniform 3×2 grid.
- Section vertical rhythm: `clamp(4rem, 10vw, 7rem)` top/bottom padding.

## 6. Depth & Elevation
- Light-section cards: `0 1px 2px rgba(19,34,31,.04), 0 12px 24px -12px rgba(19,34,31,.12)`.
- Dark-section cards/glass panels: `0 1px 0 rgba(255,255,255,.06) inset, 0 20px 40px -20px rgba(0,0,0,.5)`.
- Hero demo card: stronger — `0 30px 60px -20px rgba(0,0,0,.45)` so it
  visibly floats off the gradient behind it.
- No skeuomorphic bevels; shadows communicate elevation only, never texture.

## 7. Animation & Interaction — Tier: L2→L3 hybrid
No injected `<style>`/`@keyframes` block and no external animation
library — every effect below is plain React state driving inline
`style` + CSS `transition`. This is a deliberate, tested choice: it's
what actually renders correctly in this environment (confirmed while
fixing the dashboard), whereas keyframe blocks were unreliable here.

- **Entrance**: hero content staggers in on mount (headline words, then
  subhead, then CTAs, then the floating demo card) via per-word/per-item
  mount-delay + opacity/translateY transition.
- **Scroll reveal**: every section below the fold uses an
  IntersectionObserver (`useInView`) — fires once, opacity 0→1 +
  translateY 24px→0, ~700ms ease, small stagger between siblings.
- **Scroll-driven nav**: nav background/blur switches based on
  `window.scrollY` vs hero height (rAF-throttled scroll listener).
- **Parallax**: two background glow blobs in the hero drift at different
  rates of `scrollY` (rAF-throttled) — subtle, not vestibular-triggering.
- **Signature moment**: hero demo card runs a looping 3-phase sequence —
  a raw customer message appears → a brief "AI reading it" pulse →
  it resolves into a structured lead card (property/location/budget/score)
  — driven by a single `setInterval` stepping through a phase array, not
  nested timeouts. This directly visualizes the product's core value in
  the first three seconds on the page.
- **Micro-interactions**: buttons/cards get both `hover:` (mouse) and
  `active:scale-95`-style press feedback (tap), since this will be viewed
  on phones — hover alone is not sufficient feedback on touch.
- Every hook is called unconditionally at each component's top level —
  never inside `.map()`/loops/conditionals (root cause of the dashboard
  bug; not repeating it here).

## 8. Do's and Don'ts
**Do**
1. Reuse the dashboard's exact color tokens — one brand, not two.
2. Let the hero's message→lead-card animation carry the "wow," not
   generic particle effects.
3. Keep every CTA pointed at "talk to us" — matches the real business
   model (founder does setup personally).
4. Use real Unsplash photography for the one "property card" visual,
   with an `onError` fallback to a gradient block if the image fails.
5. Keep section copy short — this buyer scans on a phone between calls.

**Don't**
1. Don't add true WebGL/Three.js here — can't visually QA it before
   shipping, and a broken 3D scene is worse than no 3D scene.
2. Don't fabricate customer testimonials or fake usage numbers — this is
   pre-launch; use capability statements, not invented social proof.
3. Don't rely on `:hover` alone for anything essential — this audience
   is on phones.
4. Don't use an injected `<style>`/`@keyframes` block for any animation
   that matters — proven unreliable in this exact environment.
5. Don't build a self-serve pricing table or signup form that implies a
   working backend that doesn't exist yet.

## 9. Responsive Behavior
- Breakpoints: mobile-first; `md` (768px) switches feature grid to 2/3
  columns and nav to full horizontal; `lg` (1024px) unlocks the widest
  hero layout.
- Touch targets ≥ 44px on every interactive element.
- Parallax/scroll-driven nav effects degrade gracefully (still functional,
  just less dramatic) on narrow viewports — never disabled outright.
- Hero demo card stacks below the headline on mobile instead of sitting
  beside it.
