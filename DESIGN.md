---
name: Gigachad Agenda
description: Local-first routine calendar PWA
colors:
  ink-bg: "#0c0d10"
  ink-text: "#eceae3"
  ink-text-muted: "#a5a49b"
  accent-lime: "#d7f25c"
  on-accent: "#11150a"
  warn-amber: "#f3b13e"
  danger-rose: "#ff6f8e"
  aurora-bg: "#071017"
  aurora-teal: "#5eead4"
  ember-coral: "#ff8a5b"
  paper-bg: "#f3eee4"
  paper-text: "#1d1b17"
  paper-accent: "#2a6b4f"
  surface-soft: "rgba(255, 255, 255, 0.045)"
  surface-raised: "rgba(255, 255, 255, 0.075)"
  line-soft: "rgba(255, 255, 255, 0.09)"
  line-control: "rgba(255, 255, 255, 0.34)"
  panel-solid: "#16171c"
  panel-solid-strong: "#121318"
typography:
  display:
    fontFamily: "Fraunces Variable, Georgia, Times New Roman, serif"
    fontSize: "clamp(30px, 5vw, 46px)"
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: "-0.015em"
  week:
    fontFamily: "Fraunces Variable, Georgia, Times New Roman, serif"
    fontSize: "clamp(26px, 4vw, 40px)"
    fontWeight: 600
  headline:
    fontSize: "26px"
    fontWeight: 600
  dialog:
    fontSize: "22px"
    fontWeight: 600
  card-title:
    fontSize: "21px"
    fontWeight: 600
  title:
    fontSize: "17px"
    fontWeight: 600
  subtitle:
    fontSize: "16px"
    fontWeight: 400
  body:
    fontFamily: "Bricolage Grotesque Variable, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
  body-small:
    fontSize: "14px"
    fontWeight: 400
  small:
    fontSize: "13px"
    fontWeight: 400
  label:
    fontFamily: "JetBrains Mono Variable, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "12px"
    fontWeight: 500
    letterSpacing: "0.12em"
  micro:
    fontFamily: "JetBrains Mono Variable, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "11px"
    fontWeight: 500
rounded:
  xxs: "2px"
  xs: "4px"
  micro: "6px"
  sm: "10px"
  md: "14px"
  lg: "18px"
  xl: "24px"
  pill: "99px"
spacing:
  x1: "4px"
  x2: "8px"
  x3: "12px"
  x4: "16px"
  x5: "24px"
  x6: "32px"
components:
  button-primary:
    backgroundColor: "{colors.accent-lime}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.sm}"
    padding: "0 16px"
    height: "40px"
  button-secondary:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.ink-text}"
    rounded: "{rounded.sm}"
    padding: "0 16px"
    height: "40px"
  chip:
    backgroundColor: "{colors.panel-solid}"
    textColor: "{colors.ink-text-muted}"
    rounded: "{rounded.sm}"
    padding: "2px 12px"
  card:
    backgroundColor: "{colors.panel-solid}"
    rounded: "{rounded.lg}"
    padding: "24px"
  input:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink-text}"
    rounded: "{rounded.sm}"
    height: "40px"
---

# Design System: Gigachad Agenda

## Overview

**Creative North Star: "The Worn Notebook"**

A calendar that feels carried around: a serif display face that behaves like a printed heading, monospaced numerals that read as handwritten ledgers, and flat opaque panels separated by hairlines — nothing glows, blurs or floats unless it must. The interface is a tool, not a poster — every decorative choice costs nothing in scanability.

The system is one skeleton with four skins. Ink, Aurora, Ember and Paper swap CSS variables only; layout, type scale, radii and motion never change. Consistency across skins is the brand.

**Key Characteristics:**
- Dark ink by default, warm paper as an equal citizen, not an afterthought.
- Flat opaque panels with 1px hairlines; no glows, backdrop blur, grain or vignette.
- Serif display, grotesque body, mono for every number.
- Dense month grids, calm cards, one accent used sparingly.

## Colors

One accent per palette; everything else is a neutral step of text, surface and line.

### Primary
- **Ink Lime** (#d7f25c): the default accent. Today's number, primary buttons, selected tab underline, streak flame, focus ring. On-accent is near-black (#11150a).
- **Aurora Teal** (#5eead4), **Ember Coral** (#ff8a5b), **Paper Green** (#2a6b4f): the same role in the other palettes. Paper flips `color-scheme` to light.

### Neutral
- **Ink Background** (#0c0d10): the flat page background.
- **Ink Text** (#eceae3) / **Ink Text Muted** (#a5a49b): body and secondary text.
- **Soft Surface** (rgba(255,255,255,0.045)) / **Raised Surface** (rgba(255,255,255,0.075)): cards, rows, controls.
- **Soft Line** (rgba(255,255,255,0.09)) / **Control Line** (rgba(255,255,255,0.34)): card borders and input borders.
- **Solid Panel** (#16171c) / **Solid Panel Strong** (#121318): cards and dialogs. Fully opaque; each palette defines its own pair (Aurora #0c1820/#0a141c, Ember #1e1212/#1a0f0f, Paper #ffffff/#fffcf5).
- **Paper Background** (#f3eee4) / **Paper Text** (#1d1b17): the light palette's equivalents.

### Named Rules
**The One Accent Rule.** A screen uses a single accent hue. It marks what is actionable or alive (today, primary action, streak) and stays under roughly a tenth of the pixels. Routine accent colors (`--ac`) are content, not chrome; they appear only on task rows and pills.

## Typography

**Display Font:** Fraunces Variable (with Georgia, serif)
**Body Font:** Bricolage Grotesque Variable (with system-ui)
**Label/Mono Font:** JetBrains Mono Variable (with ui-monospace)

**Character:** A printed planner voice: Fraunces carries dates and section titles, Bricolage keeps UI text human, JetBrains Mono turns times, counts and percentages into ledger entries.

### Hierarchy
- **Display** (600, clamp(30px–46px), 1.05): month title and week range only. Optical size 72.
- **Headline** (600, 21–26px): dialog titles and card headings.
- **Title** (600, 14–17px): routine names, day numbers, task titles.
- **Body** (400, 15px, 1.5): everything else.
- **Label** (500–600, 11–12px, mono): weekday headers, counters, badges, timestamps, keyboard hints.

### Named Rules
**The Tabular Numbers Rule.** Every number that can change in place (times, counts, percentages, timers) uses the mono font with `tabular-nums`; it must not shift width as it updates.

## Layout

A single centered column, max-width 1100px, page padding 24px (12px on mobile). The month is a 7-column grid with 8px gaps; cells are at least 116px tall on desktop and 62px on mobile. The week view is 7 columns above 980px, 2 columns to 700px, then one column.

Vertical rhythm uses the 4px scale (4/8/12/16/24/32). Section cards are separated by 16px. Sticky header at the top; mobile navigation is a fixed bottom tab bar 68px tall plus safe-area inset.

Breakpoints: **700px** (mobile layout, bottom tabs, day dialog becomes a bottom sheet) and **980px** (week grid and stats columns collapse).

## Elevation & Depth

Tonal layering first: surfaces separate by opaque color and 1px hairlines, never by blur or translucency. Cards, rows and the header are flat. Shadows belong only to layers that leave the page plane — dialogs, the command palette, toasts and the mobile tab bar (`0 24px 64px rgba(0,0,0,.5)`) — which sit on an opaque panel or a solid scrim.

Background images (user-supplied) render as a fixed layer at their dim setting (default 26%, adjustable 0–60%); no vignette is drawn over them.

### Named Rules
**The Floating-Only-Shadow Rule.** Cards are flat. Shadows belong to layers that leave the page plane: dialogs, popovers, toasts, the tab bar.

**The Opaque-Panel Rule.** Panels are solid palette colors. If content is hard to read over a background image, raise the dim — never reach for backdrop blur.

## Shapes

Generously rounded, never pill-shaped except where a pill is the point (chips, focus timer button, day number). Radii: 10px controls, 14px rows and calendar cells, 18px cards, 24px dialogs. Borders are 1px hairlines; the left edge of task rows and routine rows carries a 3px accent bar. Dashed borders mean "not fixed data": excused states, rest days, drag targets, upcoming heatmap cells.

## Components

### Buttons
- **Shape:** 10px radius, 40px minimum height (44px on mobile).
- **Primary:** lime (or the palette accent) with near-black text, 600 weight. Used once per view at most.
- **Secondary:** raised translucent surface with a hairline border; hover raises the surface one step.
- **Danger:** rose text and border, transparent surface.
- **Focus:** 2px accent outline with 2px offset.

### Chips
- **Style:** pill, 1px border, muted text on the solid panel; 12px text, 500 weight.
- **State:** warning chips (amber border/text) mark "not the current month", "backup due", "editing".

### Cards / Containers
- **Corner Style:** 18px radius.
- **Background:** the palette's solid panel.
- **Border:** 1px soft line.
- **Internal Padding:** 24px (16px on mobile).

### Inputs / Fields
- **Style:** 40px tall, 10px radius, control-line border, background mixed from the page color, 16px text (prevents iOS zoom).
- **Focus:** accent border plus a 3px 22%-opacity accent ring. No browser outline.

### Navigation
- **Desktop:** a single tab strip under the header; selected tab gets a raised surface and a 2px accent underline.
- **Mobile:** fixed bottom bar, icon above an 11px label, solid panel with a shadow; each tab is at least 52px tall.

### Task Row (signature)
A checkbox-style button: 20px box on the left, mono time, task title. States: open, done (strike-through, muted), excused (dashed border, italic, striped background). The whole row is one tap target and carries the routine accent as a 3px left bar.

## Validation Notes

Two patterns read like detector hits but are deliberate here:

- **Cream page background (Paper palette).** The default is Ink; Paper is one of four opt-in palettes and the product's notebook metaphor, not a reflexive beige surface. It stays.
- **Repeating diagonal stripes (rest days).** The texture is the rest-day state and always ships with a "Rest day", "Rest period" or legend label, so it is never color alone.

## Do's and Don'ts

### Do:
- **Do** swap palettes through CSS variables only; never hardcode a palette color in a component.
- **Do** use the mono font and `tabular-nums` for any number that updates.
- **Do** keep one accent per screen and reserve it for action and "alive" state.
- **Do** use dashed borders for provisional or excused data, solid borders for fixed data.
- **Do** respect `prefers-reduced-motion`; respect `prefers-reduced-transparency` by never introducing transparency in the first place.

### Don't:
- **Don't** add drop shadows to flat cards or list rows.
- **Don't** introduce a second accent hue for decoration.
- **Don't** add radial glows, backdrop blur, film grain or vignettes — the surface system is opaque by design.
- **Don't** use rounded pills for buttons or cards; pills belong to chips and the timer.
- **Don't** shrink touch targets below 44px on mobile.
- **Don't** rely on color alone for state; pair it with icon, dash or text.
