# Design Brief: Indonesian SAP Accounting System

## Direction

Trust-driven professional accounting platform for Indonesian SMEs — dark, clear, unambiguous financial interface with teal-green primary and warm amber accents for warnings.

## Tone

Minimal, authoritative, professional. Bloomberg Terminal meets modern SaaS — focused on clarity over decoration, supporting long-session financial work with reduced eye strain.

## Differentiation

Teal-accented dark interface with audit trail design language and bilingual (Indonesian/English) labels creates unmistakably financial software aesthetic, not generic dashboard.

## Color Palette

| Token               | OKLCH         | Role                           |
| ------------------- | ------------- | ------------------------------ |
| background          | 0.14 0.015 200 | Deep charcoal foundation       |
| foreground          | 0.92 0.01 200 | Off-white with cool undertone  |
| card                | 0.18 0.02 200 | Elevated surface               |
| primary             | 0.65 0.18 180 | Teal CTAs, active states       |
| accent              | 0.72 0.17 70  | Warm amber alerts & highlights |
| muted               | 0.22 0.01 200 | Disabled, secondary            |
| destructive         | 0.55 0.22 25  | Destructive actions (red)      |

## Typography

- Display: Space Grotesk — geometric, bold, modern heading hierarchy
- Body: DM Sans — open, professional, body and UI labels
- Mono: Geist Mono — transaction codes, amounts, account numbers

## Elevation & Depth

Subtle shadow hierarchy — `.shadow-subtle` for cards, `.shadow-elevated` for modals. Minimal depth preserves focus on content.

## Structural Zones

| Zone       | Background     | Border                    | Notes                          |
| ---------- | -------------- | ------------------------- | ------------------------------ |
| Header     | card (0.18)    | border (0.28 cool 200)    | Navigation, role selector      |
| Sidebar    | sidebar (0.16) | sidebar-border (0.26)     | Chart of accounts, reports     |
| Content    | background     | —                         | Main transaction/report area   |
| Sections   | card (0.18)    | border (0.28 cool 200)    | Alternated for rhythm          |
| Footer     | card (0.18)    | border (0.28 cool 200)    | Audit info, sync status        |

## Spacing & Rhythm

Compact density for information-heavy finance interface — 1rem gaps between sections, 0.75rem micro-spacing inside cards.

## Component Patterns

- Buttons: `bg-primary` with `text-primary-foreground`, rounded `md` (6px)
- Cards: `bg-card` with `border border-border`, `rounded-md`
- Badges: teal for active, amber for warnings, destructive red for errors
- Transaction rows: bordered cards with monospace amounts

## Motion

- Entrance: `.transition-smooth` (0.3s cubic-bezier) on all interactive elements
- Hover: primary buttons lift shadow, borders brighten on focus
- Decorative: none — focus is on financial clarity

## Constraints

- No gradients — pure OKLCH tokens only
- Monospace required for financial amounts, transaction IDs
- Indonesian labels (Neraca, Laba Rugi, Arus Kas, CaLK)
- Dark mode only
- Sidebar always visible on `md+` screens

## Signature Detail

Teal-accented dark interface with audit ribbon on transaction cards signals professional financial software distinct from generic dashboards.
