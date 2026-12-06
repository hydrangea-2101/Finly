# Finly Design System (MASTER)

*Generated and refined with `ui-ux-pro-max` skill.*

## 1. Visual Direction
- **Theme:** Dark Premium Fintech (Obsidian Dark + Subtle Glassmorphism)
- **Density:** 7/10 (Standard Dashboard)
- **Typography:** `Inter` (Modern Dark Cinema system, full Vietnamese support) + `tabular-nums` for all currency, percentage, and date figures.

## 2. Color Tokens
| Token | Value | Usage |
|---|---|---|
| `--color-bg` | `#0B0D10` | Main page canvas |
| `--color-sidebar` | `#11141A` | Desktop sidebar & mobile sticky bars |
| `--color-surface` | `#14171D` | Primary cards |
| `--color-surface-elevated` | `#1A1E26` | Inputs, nested pills, hover surfaces |
| `--color-border` | `rgba(255, 255, 255, 0.08)` | Subtle hairline borders |
| `--color-text` | `#F8FAFC` | Primary text & KPI figures |
| `--color-text-muted` | `#94A3B8` | Secondary labels & hints |
| `--color-accent` | `#F97316` | Brand accent, active nav, primary CTA |
| `--color-income` | `#10B981` | Income, positive balance, safe budget |
| `--color-expense` | `#F43F5E` | Expense, destructive actions, over-budget alert |

## 3. Accessibility & UX Guardrails (WCAG 2.2)
- All decorative SVG icons next to visible labels carry `aria-hidden="true"`.
- Keyboard focus uses high-contrast `focus-visible:ring-2` (never stripped without replacement).
- Active navigation uses `aria-current="page"`; segmented toggles use `aria-pressed`.
- Status never relies on color alone (budget status displays explicit text badge: `An toàn` / `Sắp chạm ngưỡng` / `Vượt hạn mức`).
- Mobile sticky bottom navigation respects `scroll-padding-bottom` so focused controls are never obscured.
- Global `@media (prefers-reduced-motion: reduce)` disables non-essential transitions.
