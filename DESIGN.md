---
name: Gigachad Agenda
description: Local-first routine calendar PWA, drawn as a ruled training ledger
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
  stamp: "2px"
  control: "4px"
  popover: "6px"
  dialog: "10px"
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
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "40px"
  button-secondary:
    backgroundColor: "{colors.ink-surface}"
    textColor: "{colors.paper-bg}"
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "40px"
  stamp-chip:
    backgroundColor: "{colors.ink-surface}"
    textColor: "{colors.paper-bg}"
    rounded: "{rounded.stamp}"
    padding: "2px 8px"
  sheet:
    backgroundColor: "{colors.ink-bg}"
    textColor: "{colors.paper-bg}"
    rounded: "{rounded.stamp}"
    padding: "0 32px 32px"
  field:
    backgroundColor: "{colors.ink-bg}"
    textColor: "{colors.paper-bg}"
    rounded: "{rounded.control}"
    height: "40px"
---

# Design System: Gigachad Agenda

## Overview

**Creative North Star: "The Training Ledger"**

A planner kept like a training log: a ruled sheet pinned to a desk, dates stamped into the margin, completed work inked in rather than decorated. The background image is the table; the app itself is the paper on it — opaque, square-cornered, and shadowed only enough to sit above the wood. There are no cards floating on the page, only ruled sections separated by hairlines.

The voice is printed, not glossy. Fraunces sets dates and figures like a ledger heading, Bricolage Grotesque carries the readable prose, and JetBrains Mono makes every time, count, percentage and timer a tabular entry. Colour is ink first: one accent per palette, used for what is alive or actionable, plus a small family of routine inks that belong to the content, not the chrome.

The same skeleton serves four skins. Ink, Aurora, Ember and Paper swap OKLCH custom properties only; layout, type ramp, radii and motion never change. Half-finished states are drawn with dashes, never with a second hue.

**Key Characteristics:**
- Opaque sheet on a photographic desk; square corners and ink underlines instead of floating cards.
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
- **Page / Panel / Panel-strong**: three opaque steps for the sheet, popovers and raised strips. Never translucent; a background image is dimmed instead of blurred through.
- **Text / Text-muted**: warm off-white on dark, dark brown on paper. Muted is for labels, times and secondary prose.
- **Line / Line-strong / Line-control**: hairline, emphasised rule and form-control border. All are hue-tinted, never pure grey.

### Tertiary
- **Warn Amber**: notes, "at risk", backup-due markers and out-of-month context. Used as a 4px pen dot or a dashed underline, not as a fill.
- **Danger Rose**: destructive actions and errors only.

### Named Rules
**The One Accent Rule.** A screen has one accent hue. It marks what is alive or actionable and stays under roughly a tenth of the pixels. Routine colours (`--ac`) are content: they may appear on task marks and progress bars, never on navigation or buttons.

**The Ink-Not-Glow Rule.** State is shown with a marker: a 3px ink bar under a date, a solid fraction bar, a dashed rule, a stamped numeral. No glows, no colour gradients for emphasis.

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

Vertical rhythm uses a 4px scale (4/8/12/16/24/32/48/64). The mobile tab bar is fixed at the bottom, 52px tall plus the safe-area inset, and reserves `--nav-h` of page padding. Breakpoints: **700px** (bottom tabs, bottom-sheet dialog, one-column forms) and **980px** (week grid and stats hero collapse).

## Elevation & Depth

Depth is tonal, not illuminated. The sheet, panels and popovers are opaque palette colours; separation comes from 1px hue-tinted rules and one step of surface lightness. The app sheet alone carries a wide, soft shadow so it reads as paper on a table. Everything that leaves the page plane — day dialog, command palette, confirm dialog, toasts, month-year popover, mobile tab bar — shares the same single shadow token.

Background images are user-supplied and render as a fixed layer on the desk at their dim setting (default 26%, adjustable 0–60%). The sheet stays opaque; raising the dim is the only answer to legibility, never blur.

### Shadow Vocabulary
- **Floating** (`0 24px 64px oklch(0.04 0.012 255 / .55)`, retuned per palette): the app sheet, dialogs, popovers, toasts and the mobile tab bar. Nothing else.

### Named Rules
**The Flat-By-Default Rule.** Rows, sections, tables and inputs are flat at rest. If a surface has a shadow, it is because it floats above the page.

**The Opaque-Sheet Rule.** No backdrop blur, no translucent panels, no glass. A photograph behind the app is seen only in the margin and through the dim setting.

## Shapes

Corner language is that of cut paper and rubber stamps. Radii are deliberately small and functional: 2px for stamps, swatches, checkboxes and heatmap cells; 4px for buttons, inputs and segmented controls; 6px for popovers; 10px for dialogs and the mobile sheet. There are no pills: a token is a stamp, not a capsule.

Borders are 1px hairlines, with 1.5px on the task checkbox and 2px on the selected tab rule and the focus-visible outline. The left edge of a task uses a 4px square mark in its routine colour. Dashed rules mean provisional or excused data — rest days, upcoming heatmap cells, at-risk streaks; solid rules mean recorded data.

## Components

### Buttons
- **Shape:** 4px radius, 40px minimum height (44px on mobile), 16px horizontal padding.
- **Primary:** the palette accent with near-black (or near-white on Paper) text, 600 weight; used once per view at most.
- **Secondary:** a raised surface step with a 1px strong-line border; hover steps up one surface.
- **Danger:** rose text and border on a transparent surface.
- **Focus:** a 2px accent outline with 2px offset, never a shadow ring.

### Chips / Stamps
- **Style:** 2px radius, 1px strong-line border, mono uppercase label at 11px, 0.06em tracking, on a raised surface. They read as rubber stamps, not badges.
- **State:** warning stamps take the amber border and text ("backup due", "editing"); neutral stamps carry counts and dates.

### Sheets / Sections
- **Corner Style:** 2px on the app sheet; sections are not rounded.
- **Background:** the opaque page colour for the sheet, panel colour for popovers and dialogs.
- **Border:** 1px hairline; section boundaries are top rules, not boxes.
- **Internal Padding:** 16px mobile, 24–32px desktop, aligned to the 4px scale.

### Inputs / Fields
- **Style:** 40px tall, 4px radius, control-line border, page-coloured fill, 16px body text.
- **Focus:** accent border plus the shared 2px accent outline at 2px offset. No browser default ring.
- **Error / Disabled:** disabled controls drop to 45% opacity; errors use rose text and border, never a coloured fill.

### Navigation
- **Desktop:** a horizontal tab strip under the header, each tab numbered `01`–`06` in mono beside its label. The selected tab gets a 2px accent rule that grows from the left; no background change.
- **Mobile:** a fixed bottom bar with icon over an 11px label, a top hairline and the same accent rule moving to the top edge. Each tab is at least 52px tall.

### Month Cell (signature)
A ruled cell, not a card: stamped date numeral, up to two task lines with a 4px routine mark, and a 3px ink fraction along the bottom edge showing completed share. Today carries a 2px accent top rule and an accent stamp behind the numeral; rest days carry a dashed bottom rule and the word "rest"; out-of-month cells recede to 38% opacity; a note is a 4px amber pen dot.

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
- **Do** keep the sheet opaque and let the background image live in the margin.
- **Do** respect `prefers-reduced-motion` and keep focus outlines at 2px accent.

### Don't:
- **Don't** add drop shadows to rows, sections or tables; shadows are only for floating layers.
- **Don't** introduce a second accent hue for decoration.
- **Don't** add backdrop blur, glass panels, radial glows, grain or vignettes.
- **Don't** use pill radii for buttons, chips or cards; corners stay at 2–10px.
- **Don't** shrink touch targets below 44px on mobile.
- **Don't** rely on colour alone for state; pair it with a dash, mark, icon or text.
