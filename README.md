# DebtEase

DebtEase is a lightweight, client-side web app to plan and compare credit‑card payoff strategies. It simulates payment plans, visualizes balance curves, and helps you estimate the monthly budget needed to hit payoff targets.

## Features
- Simulate two strategies: minimum‑payments only (Scenario A) and targeted extra payments (Scenario B).
- Interactive chart of total balance over time.
- Preview and full ledger of simulated monthly payments and allocations per card.
- Auto‑budget estimator to compute the monthly budget required to reach a payoff goal.
- Sample data loader and a simple card management UI.

## Tech stack
- React (Vite)
- Tailwind CSS for styling (glassmorphism + gradients)
- Recharts for the balance chart
- lucide‑react for icons

## Getting started

Prerequisites

- Node.js 18+ and npm (or a compatible package manager)

Install dependencies

```bash
npm install
```

Run the dev server

```bash
npm run dev
```

Build for production

```bash
npm run build
```

Preview production build

```bash
npm run preview
```

Open the app in your browser at `http://localhost:5173` (Vite default).

## Usage

- Add your credit cards using the form in **Credit Cards**.
- Set a monthly budget under **Your Budget** and optionally choose a payoff goal (months).
- Toggle between Scenario A and Scenario B to compare payoff time and interest saved.
- Use **Load Sample** to populate example cards and experiment quickly.

## Notable files
- Application entry: [src/main.jsx](src/main.jsx)
- Core UI + simulation: [src/App.jsx](src/App.jsx)
- Styling: [src/index.css](src/index.css) and [src/App.css](src/App.css)

## Developer notes
- Simulation logic lives in `simulate()` and `requiredBudgetForPayoffMonths()` inside `src/App.jsx`.
- The UI uses Tailwind utility classes and some custom glassmorphism helpers; update `src/App.css` when adding new design tokens.
- There are no automated tests included—add unit tests for the simulation functions if you plan to extend payoff logic.

## Contributing

Open an issue or submit a pull request. Keep changes focused and include easy-to-follow testing steps for visual changes.

## License

This project is provided as-is. Add a license file if you plan to publish or share the code publicly.

---

If you'd like, I can also add a short CONTRIBUTING guide, or update the README with screenshots and a quick demo GIF.
# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
