# Perp Roaming redesign plan

## Product direction

Reframe the existing perpetual futures scanner and paper-trading terminal as a calm, high-signal precision cockpit. Preserve all current Binance data loading, unlimited-pair scanning, strategy evaluation, paper execution, charting, manual analysis, backtesting, settings, sound feedback, and modal flows. Redesign the presentation layer so the user can move from market context to a selected pair to execution without fighting a wall of neon instrumentation.

## Design

Three directions considered:

- **Precision Glass Cockpit** — deep ink, translucent surfaces, mint signal state, amber attention state, red only for protection and loss. Probability: 0.06.
- **Editorial Market Journal** — warm paper, serif numerals, slower reading rhythm. Probability: 0.04.
- **Neon Exchange Terminal** — saturated cyan, arcade motion, dense data blocks. Probability: 0.03.

Chosen: **Precision Glass Cockpit**.

- **Design movement:** Apple-style fluid interface translated to a professional trading research cockpit.
- **Core principles:** direct manipulation, progressive disclosure, spatial consistency, restraint.
- **Color philosophy:** ink creates focus; mint indicates active/verified/positive state; amber marks strategy and attention; rose is reserved for risk, protection, and loss.
- **Layout paradigm:** sticky glass command bar, one context hero, selected-market stage, execution desk, then the broad scanner as a lower-level surface.
- **Signature elements:** live scan pulse, large quiet market readouts, glass surfaces with thin light-catching edges, and clear directional chips.
- **Interaction philosophy:** instant press feedback, touch-safe hit areas, visible current state, no input lock during modal or chart transitions.
- **Animation:** animate transform and opacity; prefer spring-like easing; keep scanning motion subtle; disable non-essential movement for reduced-motion users.
- **Typography:** system UI for primary reading; compact monospace only for prices, timestamps, symbols, and telemetry.
- **Brand essence:** a composed research and simulation cockpit for traders who want to understand a move before acting. Personality: exact, calm, responsive.
- **Brand voice:** direct and specific. Example lines: “Find the signal before the noise.” “Simulation first. Every fill explained.”
- **Wordmark:** `perp / roaming` with a small mint radar dot.
- **Signature brand color:** `#B9F6D0` mint signal.

## Implementation structure

- `app/page.tsx`: preserve the scanner and engine orchestration; replace the page shell with context metrics and a clearer staged layout.
- `components/Header.tsx`: rebuild as a glass command bar with wordmark, market count, timeframe rail, equity, sound, and configuration actions.
- `components/OrderBlocksChart.tsx`, `components/PaperTradingDesk.tsx`, and `components/SignalRadarTable.tsx`: retain behavior and calculations while adopting the new surfaces and interaction language.
- `app/globals.css`: establish tokens, glass materials, type rhythm, focus states, press feedback, reduced-motion/transparency/contrast handling, and restrained animation utilities.
- `public/manus-routes.json`: declare the single-page app route for preview tooling.

## Runtime assumptions

Keep the existing React + TypeScript + Tailwind + Vite stack and all existing API/data dependencies. No new backend services are required. No trading behavior or paper-account semantics are changed.
