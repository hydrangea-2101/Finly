# Finly Design System (MASTER)

*Editorial Fintech Minimalism — inspired by Mercury & Monarch Money, refined with `ui-ux-pro-max`.*

## 1. Visual Direction
- **Theme:** Light Editorial Fintech Minimalism (calm, high-trust, restrained color usage)
- **Typography:** `Inter` (Vietnamese-ready) + `tabular-nums` for all currency, percentage, and date figures.

## 2. Color Tokens
| Token | Value | Usage |
|---|---|---|
| `--color-bg` | `#F7F8FA` | Soft off-white canvas |
| `--color-surface` | `#FFFFFF` | Cards, sidebar, inputs |
| `--color-surface-subtle` | `#F1F3F6` | Pill tracks, subtle hover surfaces |
| `--color-border` | `#EAECEF` | Ultra-fine 1px structural borders |
| `--color-text` | `#111827` | Primary text & KPI figures |
| `--color-text-muted` | `#6B7280` | Secondary labels & hints |
| `--color-accent` | `#111827` | Primary CTA button (editorial black) |
| `--color-income` | `#059669` | Income, positive balance, safe budget |
| `--color-expense` | `#E11D48` | Expense, destructive actions, over-budget |
| `--color-warning` | `#D97706` | Approaching budget threshold (>= 75%) |

## 3. Accessibility & UX Guardrails (WCAG 2.2)
- Decorative icons next to visible text use `aria-hidden="true"`.
- Keyboard focus uses high-contrast `focus-visible:ring-2 focus-visible:ring-slate-900`.
- Active navigation uses `aria-current="page"`; segmented toggles use `aria-pressed`.
- Budget state always pairs color with explicit text badge (`An toàn` / `Sắp chạm ngưỡng` / `Vượt hạn mức`).
- Mobile sticky bottom navigation respects `scroll-padding-bottom` and `prefers-reduced-motion`.
