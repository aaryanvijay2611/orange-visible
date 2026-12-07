# ORANGE

ORANGE is a mobile-first college platform with two jobs: (1) official, verified distribution of college information, and (2) a hangout space for students (projects, creative work, campus life, fun/memes). Access is restricted to users with a verified college email address.

## Getting Started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and fill in your environment values:

   ```bash
   cp .env.example .env.local
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

- `npm run dev` — Start the Next.js development server.
- `npm run build` — Build the production bundle.
- `npm run start` — Start the production server after building.
- `npm run lint` — Run ESLint across the project.
- `npm run typecheck` — Run TypeScript type checking (`tsc --noEmit`).

## Project Documentation

- [SPEC.md](./SPEC.md) — Product and technical specification (roles, permissions, MVP features, out-of-scope rules, data model, design tokens, and conventions).
- [AGENTS.md](./AGENTS.md) — Mandatory operating rules for engineers and coding agents.
- [work_done.md](./work_done.md) — Living project log, file map, database/env/dependency registries, decisions, and chronological task history.
