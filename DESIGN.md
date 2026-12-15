---
name: Gigachad Agenda
description: Local-first routine calendar PWA, drawn as a ruled training ledger under a Liquid Glass material system
colors:
  ink-bg: "#0a0e12"
  ink-surface: "#13181e"
  ink-accent: "#c2e233"
  aurora-bg: "#02121a"
  aurora-surface: "#051b25"
  aurora-accent: "#3adfd7"
  ember-bg: "#170d08"
  ember-surface: "#22150f"
  ember-accent: "#fb8371"
  paper-bg: "#f6efe3"
  paper-surface: "#fdfaf4"
  paper-accent: "#005129"
  warn-amber: "#d9a13a"
  danger-rose: "#e06a5f"
typography:
  display:
    fontFamily: "Fraunces Variable, Georgia, Times New Roman, serif"
    fontSize: "clamp(2.5rem, 1.5rem + 4.2vw, 4.5rem)"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.015em"
  headline:
    fontFamily: "Fraunces Variable, Georgia, Times New Roman, serif"
    fontSize: "clamp(1.75rem, 1.35rem + 2vw, 2.75rem)"
    fontWeight: 600
    lineHeight: 1.05
  title:
    fontFamily: "Bricolage Grotesque Variable, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.2
  body:
    fontFamily: "Bricolage Grotesque Variable, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "clamp(0.9375rem, 0.9rem + 0.15vw, 1rem)"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "JetBrains Mono Variable, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "0.6875rem"
    fontWeight: 500
    letterSpacing: "0.12em"
  figure:
    fontFamily: "Fraunces Variable, Georgia, serif"
    fontSize: "clamp(2.5rem, 1.5rem + 5vw, 5rem)"
    fontWeight: 600
    lineHeight: 0.95
    letterSpacing: "-0.03em"
  figure-xl:
    fontSize: "30px"
    fontWeight: 600
  figure-lg:
    fontSize: "26px"
    fontWeight: 600
  figure-md:
    fontSize: "21px"
    fontWeight: 600
  field:
    fontFamily: "Bricolage Grotesque Variable, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
  body-small:
    fontSize: "15px"
    fontWeight: 400
  ui:
    fontSize: "14px"
    fontWeight: 400
  small:
    fontSize: "13px"
    fontWeight: 400
  caption:
    fontSize: "12px"
    fontWeight: 400
  micro:
    fontSize: "11px"
    fontWeight: 500
rounded:
  xs: "6px"
  sm: "12px"
  md: "16px"
  lg: "20px"
  xl: "24px"
  pill: "999px"
spacing:
  x1: "4px"
  x2: "8px"
  x3: "12px"
  x4: "16px"
  x5: "24px"
  x6: "32px"
  x7: "48px"
  x8: "64px"
components:
  button-primary:
    backgroundColor: "{colors.ink-accent}"
    textColor: "{colors.ink-bg}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "40px"
  button-secondary:
    backgroundColor: "{colors.ink-surface}"
    textColor: "{colors.paper-bg}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "40px"
  stamp-chip:
    backgroundColor: "{colors.ink-surface}"
    textColor: "{colors.paper-bg}"
    rounded: "{rounded.pill}"
    padding: "2px 8px"
  sheet:
    backgroundColor: "{colors.ink-bg}"
    textColor: "{colors.paper-bg}"
    rounded: "{rounded.xl}"
    padding: "0 32px 32px"
  field:
    backgroundColor: "{colors.ink-bg}"
    textColor: "{colors.paper-bg}"
    rounded: "{rounded.pill}"
    height: "40px"
---

# Design System: Gigachad Agenda

## Overview

**Creative North Star: "The Training Ledger"**

A planner kept like a training log: a ruled sheet pinned to a desk, dates stamped into the margin, completed work inked in rather than decorated. The background image is the table; the app sheet now sits on it as a layered glass material — rounded, translucent where the platform allows, with a specular top edge like light catching glass — while inside the sheet the ruled sections, hairlines and ledger type are unchanged. There are no cards floating on the page, only ruled sections separated by hairlines.

The voice is printed, not glossy. Fraunces sets dates and figures like a ledger heading, Bricolage Grotesque carries the readable prose, and JetBrains Mono makes every time, count, percentage and timer a tabular entry. Colour is ink first: one accent per palette, used for what is alive or actionable, plus a small family of routine inks that belong to the content, not the chrome.

The same skeleton serves four skins. Ink, Aurora, Ember and Paper swap OKLCH custom properties only; layout, type ramp, radii and motion never change. Half-finished states are drawn with dashes, never with a second hue.

**Key Characteristics:**
- Glass sheet layered over a photographic desk: a thick-material outer layer with backdrop blur, rounded corners and a specular edge; inside, ruled sections and ink underlines instead of floating cards.
- Serif figures, grotesque prose, monospaced data.
- One accent per palette, under a tenth of the surface; routine colours are data, not decoration.
- Ruled tables and stamped dates; dashed lines mean provisional, solid means recorded.
- Dense but calm: the month grid is the densest object, everything else breathes.

## Colors

Four hue-tinted OKLCH palettes, each built from a desk colour, a page colour, a panel, two text steps and a three-step line family. Hex values in the frontmatter are the portable metadata used by the manifest and theme swatches; `src/app.css` is the canonical OKLCH source.

### Primary
- **Ink Lime**: the default accent. Marks today's date, the selected tab rule, the streak figure, the focus underline and primary buttons. On-accent text is near-black.
- **Aurora Teal**, **Ember Coral**, **Paper Green**: the same single-accent role in the other palettes. Paper flips `color-scheme` to light and uses dark green so the accent still passes contrast on cream.

### Neutral
- **Desk**: the colour behind the sheet, visible as a margin around the app. It is the palette's darkest or warmest step.
- **Page / Panel / Panel-strong**: three steps for the sheet, popovers and raised strips. They are the solid bases of the glass materials (`--mat-*`); translucent variants exist only inside `@supports`, and a background image still sits behind the dim setting.
- **Text / Text-muted**: warm off-white on dark, dark brown on paper. Muted is for labels, times and secondary prose.
- **Line / Line-strong / Line-control**: hairline, emphasised rule and form-control border. All are hue-tinted, never pure grey.

### Tertiary
- **Warn Amber**: notes, "at risk", backup-due markers and out-of-month context. Used as a 4px pen dot or a dashed underline, not as a fill.
- **Danger Rose**: destructive actions and errors only.

### Named Rules
**The One Accent Rule.** A screen has one accent hue. It marks what is alive or actionable and stays under roughly a tenth of the pixels. Routine colours (`--ac`) are content: they may appear on task marks and progress bars, never on navigation or buttons.

**The Ink-Not-Glow Rule.** State is shown with a marker: a 3px ink bar under a date, a solid fraction bar, a dashed rule, a stamped numeral. No glows, no colour gradients for emphasis.

**The Neutral Specular Rule.** The specular highlight (`--spec-hi` / `--spec-inset`) is neutral material light — a 1px top edge in the text colour at low alpha, like light catching glass. It is not a second accent, not a glow, and never takes the palette accent or a routine colour. It belongs to the material, not to state.

## Typography

**Display Font:** Fraunces Variable (with Georgia, serif)
**Body Font:** Bricolage Grotesque Variable (with system-ui)
**Label/Mono Font:** JetBrains Mono Variable (with ui-monospace)

**Character:** A printed planner voice. Fraunces gives dates the weight of a stamped heading; Bricolage keeps instructions human; JetBrains Mono turns every changing number into a ledger entry that holds its width.

### Hierarchy
- **Display** (600, fluid 2.5–4.5rem, line-height 1): the month title, with optical size 72.
- **Headline** (600, fluid 1.75–2.75rem): week range, section titles that lead a page, dialog headings.
- **Title** (600, 1.25rem): routine names, view headings inside sections.
- **Body** (400, fluid 0.9375–1rem, line-height 1.55): all prose and controls; inputs stay at 16px so iOS does not zoom.
- **Label** (500, 0.6875rem, 0.12em tracking, uppercase): margin labels, weekday headers, counters and keyboard hints.
- **Figure** (600, fluid 2.5–5rem, line-height 0.95): the streak hero and other hero statistics only.

### Named Rules
**The Tabular Numbers Rule.** Every number that can change in place — times, counts, percentages, heatmap levels, the focus timer — uses the mono font with `tabular-nums`. It must not shift width as it updates.

**The Two-Voice Rule.** Fraunces is reserved for dates, page-level headings and hero figures. UI labels and body copy are always Bricolage; data is always JetBrains Mono.

## Layout

A centred sheet, max-width 1120px, with a fluid gutter (16–32px) and a margin of 8–32px showing the desk. The sheet is a single vertical flow: sticky header, numbered tab strip, then the active view. Sections are separated by 1px rules and 16–24px of space, not by cards.

The month view is a seven-column ruled grid with 1px gaps that read as printed rules. Cells are at least 120px tall on desktop and 64px on mobile, with the completed fraction drawn as a 3px ink bar along the bottom edge. The week view is seven columns above 980px, two columns between 700 and 980px, and one column below 700px. Stats use an asymmetric hero row: the streak takes 1.5 shares, the other three figures one share each, separated by vertical rules.

Vertical rhythm uses a 4px scale (4/8/12/16/24/32/48/64). On mobile the tab bar is a floating pill dock above the bottom edge, and reserves `--nav-h` of page padding. Breakpoints: **700px** (floating dock, bottom-sheet dialog, one-column forms) and **980px** (week grid and stats hero collapse).

## Elevation & Depth

Depth is tonal plus material. The sheet's glass layer (`.sheetbg`, behind `.app` so `position: fixed` descendants keep working) and the whitelisted floating layers carry translucent palette materials, a 1px translucent edge and a neutral specular inset; everything inside the sheet stays flat ruled content. Separation still comes from hairlines and one step of surface lightness. The app sheet carries a wide, soft shadow so it reads as a layer above the desk. Everything that leaves the page plane — day dialog, command palette, confirm dialog, focus card, toasts, month-year popover, mobile dock — shares the same shadow tokens.

Background images are user-supplied and render as a fixed layer on the desk at full opacity, reduced by the **Dimming** setting (0–60%, default 26% → 74% opacity). Inside the sheet the photo is attenuated by `--mat-sheet-img` + `--glass-veil-img` (T ≈ 0.19), and the stack is sized so the worst case — a uniform white image at full opacity on the dark palettes, uniform black on Paper — still guarantees `--tx2` ≥ 5.0:1 and `--tx` ≥ 9.3:1. The month and week views add no plate of their own (transparent headers, cells and week cards over the sheet), so that floor applies literally to calendar text: measured with standard sRGB encoding, Ink white dim0 5.10/9.52, Aurora 5.06/9.39, Ember 5.03/9.41, Ink white dim26 6.10/11.38, Paper black dim0 5.49/9.78. The 1px rules do not reach 3:1 non-text contrast in the worst case (white photo at dim 0); no regression versus before and no change without an image — Dimming (0–60%) is the user lever to darken the photo. Blur is capped on small screens, so legibility never depends on the photograph alone. Without an image the sheet is unchanged.

### Material Vocabulary

All materials are defined once in `src/app.css` and consumed by token name; components never hardcode a fill, blur or edge.

| Material | Token | Fill (inside `@supports`) | Backdrop filter | Used by |
| --- | --- | --- | --- | --- |
| Ultrathin | `--mat-ultrathin` | `--bg` at ≥40% (Paper ≥58%) | `--glass-ultrathin` `blur(8px)` | reserved lightest tier |
| Clear | `--mat-clear` | `--surface-2` at ≥42% (Paper ≥58%) | `--glass-clear` `blur(12px)` | buttons, chips, fields, hover fills — translucent fill only, never blur on the control itself |
| Regular | `--mat-regular` | `--panel` at ≥64% (Paper ≥78%) | `--glass-regular` `blur(18px)` (12px ≤700px) | sheet glass layer, sticky header, mobile dock |
| Thick | `--mat-thick` | `--panel` at ≥84% (Paper ≥92%) | `--glass-thick` `blur(24px)` (18px ≤700px) | dialog cards, popovers, toasts, floating pills |
| Scrim | `--scrim-glass` | `--desk` at 52% (45% Paper) | `--glass-scrim` exists but scrims carry no blur of their own | dialog/command-palette/focus overlays |
| Sheet over image | `--mat-sheet-img` / `--glass-veil-img` | `--panel` 64% + `--desk` 48% veil (Paper 78% + 14%) | `--glass-regular` `blur(18px)` (12px ≤700px) | sheet glass layer only when a background image is set |
| Cell hover | `--mat-cell-hover` | `--surface` 28% / `--surface-2` 34% Paper, in oklab (guard: `color-mix` oklch+oklab; fallback `--surface`) | none | `@media (hover:hover)` month cell hover only; solid under `prefers-reduced-transparency`; cell base transparent with no token |

Companion tokens: `--glass-edge` (1px translucent line), `--glass-veil` (desk tinted veil over the sheet layer, 22% / 14% Paper), `--mat-cell-hover` (month-cell hover fill in oklab; solid under `prefers-reduced-transparency`, no token on the cell base), `--mat-sheet-img` / `--glass-veil-img` (the sheet-over-image stack from the table row above, active only when a background image is set), `--spec-hi` / `--spec-inset` (neutral specular top edge), `--glass-shadow` / `--glass-shadow-sm` (floating shadows). Motion tokens: `--spring-out` / `--spring-soft` easings with `--dur-in` .28s / `--dur-out` .18s / `--dur-press` .12s.

### Shadow Vocabulary
- **Floating** (`--glass-shadow`): the app sheet, dialog and popover cards, toasts. Retuned per palette; Paper uses a lighter desk mix.
- **Floating small** (`--glass-shadow-sm`): the mobile dock, floating today/focus pills. Nothing else.

### Named Rules
**The Flat-By-Default Rule.** Rows, sections, tables and inputs are flat at rest. If a surface has a shadow, it is because it floats above the page.

**The Glass Material Rule.** Translucent materials exist only inside `@supports` for `backdrop-filter` (standard and `-webkit-`) plus `color-mix`; outside it every `--mat-*` and `--scrim-glass` falls back to the solid palette colour, so unsupported browsers get the opaque ledger exactly as before. No month cell (`.dow span`, `.cell`, `.cell.out`) and no WeekView card (`.wgrid`, `.wcard`) carries its own fill: the 1px rules sit on transparent containers over the sheet, and only hover-capable month-cell hover takes `--mat-cell-hover` (the cell base has no token). Blur (`backdrop-filter`) is whitelisted to outer layers only: `.sheetbg`, `header.top`, the mobile dock (`Tabs`), the MonthView popover, the dialog cards (DayModal, CommandPalette, ConfirmDialog, Focus), the toast, `.fpill` and `.ftoday`. Scrims use `--scrim-glass` fill with no blur of their own, and the dragged Routines row carries no blur. Buttons and fields may take a translucent `--mat-clear` fill but never a backdrop filter. `prefers-reduced-transparency` forces the solid materials and sets every `--glass-*` to `none`; `prefers-reduced-motion` flattens springs and transitions in CSS; print forces light solids, no glass and no blur. Deliberate exception: the sheet-over-image stack (`--mat-sheet-img` / `--glass-veil-img`) stays translucent — no blur, contrast guaranteed by the veil math — under `prefers-reduced-transparency` and in browsers without `backdrop-filter`, so the user-chosen photo remains visible; everything else stays solid.

## Shapes

Corner language is cut paper inside, glass outside. Outer floating layers take the large radii — `--r-xl` (24px) for the sheet, dialogs and popovers, `--r-pill` (999px) for the dock, buttons, inputs, chips, toasts and floating pills — while dense data stays unrounded: month cells radius 0, heatmap cells ≤6px (`--r-xs`), checkboxes and kbd `--r-xs`, textareas `--r-md`. Radii are consumed by token (`--r-*` in `src/app.css`), never hardcoded per component.

Borders are 1px hairlines, with 1.5px on the task checkbox and 2px on the selected tab rule and the focus-visible outline. The left edge of a task uses a 4px square mark in its routine colour. Dashed rules mean provisional or excused data — rest days, upcoming heatmap cells, at-risk streaks; solid rules mean recorded data.

## Components

### Buttons
- **Shape:** `--r-pill` radius, 40px minimum height (44px on mobile), 16px horizontal padding; `--mat-clear` fill only, never a backdrop filter on the control itself.
- **Primary:** the palette accent with near-black (or near-white on Paper) text, 600 weight; used once per view at most.
- **Secondary:** a raised surface step with a 1px strong-line border; hover steps up one surface.
- **Danger:** rose text and border on a transparent surface.
- **Focus:** a 2px accent outline with 2px offset, never a shadow ring.

### Chips / Stamps
- **Style:** pill radius (`--r-pill`), 1px strong-line border, `--mat-clear` fill (translucent only inside `@supports`, solid surface step as fallback), mono uppercase label at 11px, 0.06em tracking, 2px 8px padding. A stamped label in a pill, not a badge.
- **State:** warning stamps take the amber border and text ("backup due", "editing"); neutral stamps carry counts and dates.

### Sheets / Sections
- **Corner Style:** `--r-xl` (24px) on the app sheet, popovers and dialogs; sections are not rounded.
- **Background:** the sheet glass layer (`.sheetbg`, behind `.app`) takes `--mat-regular` with the regular blur (`--glass-regular`) and the `--glass-edge` border; popovers and dialogs take `--mat-thick` at the same `--r-xl` radius. Outside `@supports` every material falls back to its solid palette colour.
- **Border:** a single 1px edge — with glass active, `.sheetbg`'s `--glass-edge` is the only visible sheet border (`.app`'s border goes transparent); in the solid fallback `.app` keeps its 1px `--line` border. Section boundaries are top rules, not boxes.
- **Internal Padding:** 16px mobile, 24–32px desktop, aligned to the 4px scale.

### Inputs / Fields
- **Style:** `--r-pill` radius for single-line fields (`textarea` takes `--r-md`, `--r-sm` inside the day dialog), control-line border, 40px tall (44px on mobile), 16px body text. Global fields fill with solid `--bg`; the day dialog overrides some inputs and the textarea to `--mat-clear` (translucent only inside `@supports`). No backdrop filter on the control itself.
- **Focus:** accent border plus the shared 2px accent outline at 2px offset. No browser default ring.
- **Error / Disabled:** disabled controls drop to 45% opacity; errors use rose text and border, never a coloured fill.

### Navigation
- **Desktop:** a horizontal tab strip under the header, each tab numbered `01`–`06` in mono beside its label. Tabs are pills (`--r-pill`); on hover (hover-capable devices only) a tab takes a `--mat-clear` fill, and the selected tab gets a 2px accent rule that grows from the left with the `--spring-soft` easing.
- **Mobile:** a floating pill dock, not a fixed bottom bar — `--r-pill`, `--mat-regular` fill with the regular blur (`--glass-regular`), 12px side margins plus `env(safe-area-inset-bottom)`, 60px tall — with icon over an 11px label and the same accent rule on the top edge. Each tab is at least 52px tall, and the page reserves `--nav-h` (`calc(78px + env(safe-area-inset-bottom))`) of bottom padding.

### Month Cell (signature)
A ruled cell, not a card: stamped date numeral, up to two task lines with a 4px routine mark, and a 3px ink fraction along the bottom edge showing completed share. Today carries a 2px accent top rule and an accent stamp behind the numeral; rest days carry a dashed bottom rule and the word "rest"; out-of-month cells recede to .65 opacity (`.cell.out .d`); a note is a 4px amber pen dot.

### Task Row (signature)
One tap target that cycles open → done → excused: a 20px square checkbox, mono time, task name and a 4px routine mark. Done becomes struck-through and muted; excused becomes italic with a dashed checkbox. The row is 44px tall, ruled underneath rather than boxed.

### Stats Ledger (signature)
The streak is the hero figure in the accent colour. The other three figures sit in a ruled row divided by vertical hairlines. Below, the heatmap uses solid `color-mix` steps of the accent over the page colour, with dashed cells for rest/upcoming and a 2px outline for today; "The last seven" is a ruled seven-column bar chart, and "By routine" is a headerless ruled table with mono percentages and a 4px ink bar.

## Do's and Don'ts

### Do:
- **Do** swap palettes through CSS custom properties only; never hardcode a palette colour in a component.
- **Do** use the mono font with `tabular-nums` for every number that updates.
- **Do** keep one accent per screen and reserve it for action and "alive" state.
- **Do** use dashed rules for provisional or excused data and solid rules for recorded data.
- **Do** consume glass materials by token (`--mat-*`) inside `@supports` only, with the solid palette colour as fallback, and keep blur on the whitelisted outer layers.
- **Do** respect `prefers-reduced-motion` and keep focus outlines at 2px accent.

### Don't:
- **Don't** add drop shadows to rows, sections or tables; shadows are only for floating layers.
- **Don't** introduce a second accent hue for decoration.
- **Don't** put backdrop blur outside the whitelisted outer layers — never on controls, cells or rows — or add radial glows, grain or vignettes.
- **Don't** hardcode fills, blurs or edges in components; consume the `--mat-*` / `--glass-*` tokens from `src/app.css`.
- **Don't** lower a material's alpha below its floor to buy more blur; legibility comes first.
- **Don't** shrink touch targets below 44px on mobile.
- **Don't** rely on colour alone for state; pair it with a dash, mark, icon or text.
