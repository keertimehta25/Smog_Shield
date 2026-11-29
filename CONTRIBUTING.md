# Contributing

## Set up

```bash
npm install
cp .env.example .env     # a Gemini key is optional; the offline advisor works without one
npm run dev
```

Use Node.js 20 or newer (`.nvmrc` is provided).

## Before you open a pull request

`npm run verify` must pass. It runs typecheck, lint, format check, tests with a 100% coverage gate, the contrast check and the build. Browser tests: `npm run test:e2e`.

## House rules

- Every exported function, class, type and constant has a TSDoc comment (ESLint enforces this). Every source file starts with a one-line description.
- `shared/` imports only from `shared/`; `server/` and `client/` never import each other (`shared/layers.test.ts`).
- Numbers shown to people come from `shared/impact/` and carry a published or assumption label. Do not let the AI state a figure.
- New impact action: add one entry to `HOUSEHOLD_STRATEGIES` or `COMMUNITY_STRATEGIES`, its factors to `factors.ts` with a source, and a test with a hand-checked number.
- New environment variable: parse it in `server/config.ts`, document it in `.env.example` and `DEPLOY.md`, and test it.
- Never commit keys. `.env` is git-ignored; GitHub secret scanning and Gitleaks run on every push.
- Decisions that change the architecture get an entry in `docs/DECISIONS.md`.
