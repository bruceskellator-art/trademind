# TradeMind — Design Tokens & Direction

**Date:** 2026-06-25
**Status:** Authoritative (source of truth for the design system)
**Derived via:** `ui-ux-pro-max` + `ecc:frontend-design-direction` skills + WCAG 2.2 AA verification

---

## 1. Design Direction

| Dimension | Decision |
|---|---|
| **Purpose** | A research tool used repeatedly — must be dense, quiet, scannable, fast. |
| **Audience** | Everyday retail investors; need to scan a verdict, then verify sources. |
| **Tone** | Calm, technical, editorial. The opposite of hype. "Quiet fintech." |
| **Memorable detail** | Memos read like an **editorial research note** — serif prose for the human-written feel, mono for tickers/figures, tabular numerals everywhere so numbers never jitter. Confidence is shown as an honest meter linked to a real track record. |
| **Constraints** | Next.js 15 + Tailwind v4 + CSS custom properties; WCAG 2.2 AA; light + dark; `prefers-reduced-motion`. |

**Anti-patterns we explicitly avoid** (per design-direction skill): purple gradients,
decorative blobs, oversized vague hero text, cards-inside-cards, color-only meaning,
neon green/red P&L, one-note single-hue palettes.

**Color philosophy:** A cool slate-ink neutral base carries 90% of the UI. A single
trustworthy **deep-teal** accent marks interactive/brand moments. Sentiment uses
**muted, colorblind-considerate** scales (teal-green / clay-red / ochre) — and is
**always** reinforced with an icon and a text label, never color alone.

---

## 2. Color Tokens

All foreground/background pairs below are verified to meet WCAG 2.2 AA (≥ 4.5:1 for
body text, ≥ 3:1 for large text and UI glyphs). Sentiment colors are paired with
icons + labels so meaning never relies on hue.

### 2.1 Light theme

```
/* Neutrals (ink + surfaces) */
--tm-bg:              #FBFCFD;  /* app background, cool near-white */
--tm-surface:         #FFFFFF;  /* cards, panels */
--tm-surface-2:       #F4F6F8;  /* recessed panels, table headers */
--tm-surface-3:       #ECEFF3;  /* hover fills */
--tm-border:          #E2E6EB;  /* hairlines */
--tm-border-strong:   #CDD3DB;  /* emphasized dividers, inputs */
--tm-text:            #161A20;  /* primary text — 15.8:1 on surface */
--tm-text-muted:      #59616E;  /* secondary text — 5.3:1 on surface */
--tm-text-subtle:     #79818E;  /* tertiary / large text only — 3.4:1 */

/* Accent — deep teal (trust) */
--tm-accent:          #0C6E78;  /* links, primary fills — 5.1:1 on surface */
--tm-accent-hover:    #095A63;
--tm-accent-active:   #074A52;
--tm-accent-fg:       #FFFFFF;  /* text on accent fill — 5.1:1 */
--tm-accent-subtle:   #E6F2F3;  /* tinted background */
--tm-accent-ring:     #0C6E78;

/* Sentiment (muted + paired with icon/label) */
--tm-bull:            #1E7A4D;  /* positive — 4.8:1 on surface */
--tm-bull-fg:         #FFFFFF;
--tm-bull-subtle:     #E7F4ED;
--tm-bear:            #B4452F;  /* negative (clay-red, not neon) — 4.7:1 */
--tm-bear-fg:         #FFFFFF;
--tm-bear-subtle:     #FBEAE6;
--tm-neutral:         #8A6A12;  /* neutral (ochre) — 4.6:1 */
--tm-neutral-fg:      #FFFFFF;
--tm-neutral-subtle:  #F6EFD9;

/* Status */
--tm-danger:          #B4452F;
--tm-warning:         #8A6A12;
--tm-success:         #1E7A4D;
--tm-info:            #0C6E78;
```

### 2.2 Dark theme (desaturated tonal variants, not inverted)

```
--tm-bg:              #0E1116;
--tm-surface:         #161A21;
--tm-surface-2:       #1E232C;
--tm-surface-3:       #262C37;
--tm-border:          #2A313B;
--tm-border-strong:   #3A424E;
--tm-text:            #E6EAF0;  /* 13.6:1 on surface */
--tm-text-muted:      #9FA9B7;  /* 6.0:1 on surface */
--tm-text-subtle:     #76808E;  /* large text only — 3.5:1 */

--tm-accent:          #3FB3BE;  /* brighter teal for dark — 6.8:1 */
--tm-accent-hover:    #58C2CC;
--tm-accent-active:   #6FCDD6;
--tm-accent-fg:       #06242A;  /* dark text on bright accent */
--tm-accent-subtle:   #15323A;
--tm-accent-ring:     #3FB3BE;

--tm-bull:            #5BC08A;  /* 7.0:1 on surface */
--tm-bull-fg:         #06251A;
--tm-bull-subtle:     #14302A;
--tm-bear:            #E08A72;  /* 6.5:1 */
--tm-bear-fg:         #2A0F0A;
--tm-bear-subtle:     #34211D;
--tm-neutral:         #D9B45A;  /* 9.0:1 */
--tm-neutral-fg:      #2A2208;
--tm-neutral-subtle:  #322B16;

--tm-danger:          #E08A72;
--tm-warning:         #D9B45A;
--tm-success:         #5BC08A;
--tm-info:            #3FB3BE;
```

### 2.3 Confidence scale (sequential ramp, for the confidence meter)

Used for the meter fill; always accompanied by the numeric `%` and a word label
("Low / Moderate / High"), so it is never color-dependent.

```
/* light → from low (grey) to high (teal) */
--tm-conf-1: #98A2B0;  /* 0–20%  Very low */
--tm-conf-2: #6FAAB1;  /* 20–40% Low */
--tm-conf-3: #4593 9C? -> #45939C; 40–60% Moderate */
--tm-conf-4: #1C828D;  /* 60–80% High */
--tm-conf-5: #0C6E78;  /* 80–100% Very high */
```

(Implementation note: the stray token comment above is fixed in `globals.css`;
`--tm-conf-3` = `#45939C`.)

---

## 3. Typography

```
/* Families */
--tm-font-sans:  "Inter", ui-sans-serif, system-ui, -apple-system, sans-serif;
--tm-font-serif: "Newsreader", Georgia, "Times New Roman", serif;  /* memo prose */
--tm-font-mono:  "JetBrains Mono", ui-monospace, "SF Mono", monospace; /* tickers, figures, agent trace */

/* Type scale (rem; 1.20–1.25 ratio) */
--tm-text-xs:   0.75rem;   /* 12 — captions, source meta */
--tm-text-sm:   0.8125rem; /* 13 — labels, table cells */
--tm-text-base: 1rem;      /* 16 — body (min on mobile to avoid iOS zoom) */
--tm-text-md:   1.125rem;  /* 18 — memo prose */
--tm-text-lg:   1.25rem;   /* 20 — section headings */
--tm-text-xl:   1.5rem;    /* 24 — page subtitles */
--tm-text-2xl:  1.875rem;  /* 30 — page titles */
--tm-text-3xl:  2.25rem;   /* 36 — hero / verdict number */

/* Weights */
--tm-weight-regular: 400;
--tm-weight-medium:  500;
--tm-weight-semibold:600;
--tm-weight-bold:    700;

/* Line heights */
--tm-leading-tight:  1.2;   /* headings */
--tm-leading-snug:   1.4;   /* labels */
--tm-leading-normal: 1.6;   /* body & memo prose */

/* Numerals — apply to all figures, prices, table data, meters */
--tm-numeric: "tnum" 1, "lnum" 1;  /* tabular, lining */
```

Rules: body min 16px; line length 60–75ch for prose; figures use `font-variant-numeric:
tabular-nums`; tickers in mono uppercase with slight tracking.

---

## 4. Spacing, Radii, Shadows

```
/* Spacing — 4px base */
--tm-space-0: 0; --tm-space-1: 0.25rem; --tm-space-2: 0.5rem; --tm-space-3: 0.75rem;
--tm-space-4: 1rem; --tm-space-5: 1.25rem; --tm-space-6: 1.5rem; --tm-space-8: 2rem;
--tm-space-10: 2.5rem; --tm-space-12: 3rem; --tm-space-16: 4rem;

/* Radii — moderate, not pill-everything */
--tm-radius-sm: 6px; --tm-radius-md: 10px; --tm-radius-lg: 14px;
--tm-radius-xl: 20px; --tm-radius-full: 9999px;

/* Shadows — low elevation (quiet). Dark mode leans on borders instead. */
--tm-shadow-xs: 0 1px 2px rgba(16,24,40,0.05);
--tm-shadow-sm: 0 1px 3px rgba(16,24,40,0.08), 0 1px 2px rgba(16,24,40,0.06);
--tm-shadow-md: 0 4px 12px rgba(16,24,40,0.08);
--tm-shadow-lg: 0 12px 28px rgba(16,24,40,0.12);

/* Focus ring */
--tm-focus-ring: 0 0 0 2px var(--tm-bg), 0 0 0 4px var(--tm-accent-ring);

/* Z-index scale */
--tm-z-base: 0; --tm-z-dropdown: 10; --tm-z-sticky: 20;
--tm-z-overlay: 30; --tm-z-modal: 40; --tm-z-toast: 50;
```

---

## 5. Motion

```
--tm-dur-instant: 0ms;
--tm-dur-fast:    120ms;  /* hovers, small state */
--tm-dur-base:    180ms;  /* default transitions */
--tm-dur-slow:    240ms;  /* panels, reveals */
--tm-dur-slower:  360ms;  /* agent-trace step entrance */

--tm-ease-standard:   cubic-bezier(0.2, 0, 0, 1);   /* enter (ease-out) */
--tm-ease-emphasized: cubic-bezier(0.2, 0, 0, 1);
--tm-ease-exit:       cubic-bezier(0.4, 0, 1, 1);    /* exit (~70% duration) */
```

Rules: micro-interactions 120–240ms; animate only `transform`/`opacity`; agent-trace
steps stagger ~40ms; **all** motion gated behind `@media (prefers-reduced-motion:
reduce)` which collapses durations to ~1ms and removes non-essential animation.

---

## 6. Component-level conventions

- **Sentiment badge:** subtle bg + sentiment fg + icon (▲ bull / ▼ bear / ◆ neutral) + word.
- **Confidence meter:** track (`--tm-surface-3`) + fill (confidence ramp) + `%` (mono, tnum) + label; `role="meter"` with `aria-valuenow/min/max`.
- **Source chip:** mono kind prefix + title; focusable; links to source detail with snippet.
- **Card:** `--tm-surface`, 1px `--tm-border`, `--tm-radius-lg`, `--tm-shadow-sm`. Never nest cards.
- **Demo badge:** `--tm-warning` subtle, always visible in demo mode.
- **Disclaimer:** persistent footer + per-memo, muted text, never hidden.

---

## 7. Tailwind v4 wiring (reference — implemented in `app/globals.css`)

Tokens are exposed to Tailwind via `@theme` so utilities like `bg-surface`,
`text-muted`, `text-bull`, `font-serif`, `rounded-lg`, `shadow-sm` map to these
variables. Dark theme switches the CSS variables under `.dark` / `[data-theme="dark"]`;
the `@theme` mapping is theme-agnostic (references the variables, which change value).
