# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

One person managing their own weekly routine: students and self-directed workers who plan study, training and projects around recurring weekly blocks. They use it daily, often on a phone between activities, sometimes offline.

## Product Purpose

Gigachad Agenda is a local-first routine calendar: recurring weekly routines, per-day tasks and notes, a focus timer, streaks and stats. It exists so one person can keep an honest record of what they planned and what they did without an account, a server or a subscription. Success means the numbers on screen match the user's week, and the data survives every reload, deploy and device loss (via backups).

## Positioning

The routine is the unit, not the event: a weekly schedule generates every day automatically, history is kept per session, and all of it stays in the browser — offline, private, exportable as a plain JSON file. No sync account, no cloud.

## Operating Context

Used at home or on the go. Installable PWA, offline after the first load, data in localStorage, optional custom backgrounds in Cache Storage, backups downloaded or shared as JSON. Deploys as a static site on Vercel.

## Capabilities and Constraints

- Month and week views, routines, per-day tasks and notes, task states (open / done / excused), rest periods, streaks, stats, focus timer, command palette, four palettes, custom backgrounds, backup import/export and share-target import.
- Data compatibility is a hard constraint: storage keys, backup format `version: 1`, background cache and share-target keep working across deploys (README v20 → v22 contract).
- Everything is local: no runtime network calls, CSP locked to same-origin.
- Offline-first: the service worker precaches hashed assets; updates surface a reload toast.
- Svelte 5 + Vite SPA on static hosting.
- Keyboard-complete operation, ARIA roles, reduced-motion support, 44px touch targets on mobile.

## Brand Commitments

- Name: Gigachad Agenda. Tone: direct, dry, friendly; no corporate filler.
- Privacy is part of the promise: data never leaves the browser unless the user exports it.

## Evidence on Hand

- README.md documents behavior and the v20 → v22 compatibility contract.
- No marketing site, testimonials or customer data exist; do not fabricate them.

## Product Principles

1. The user's data outranks any feature: never destroy history, always leave a way back.
2. Numbers must be honest: streaks and stats reflect exactly what was scheduled and done.
3. Local-first is non-negotiable: offline, no account, exportable at any time.
4. Dense but calm: one screen answers "what is today" without a tutorial.
5. Fast to operate daily: keyboard, palette and one-tap actions over configuration.

## Accessibility & Inclusion

Keyboard-complete operation, visible focus, reduced-motion and reduced-transparency support, touch targets ≥44px on mobile.
