# Architecture decision records

Each entry says what was decided, why, what it costs, and where to see it in the code.

## ADR-1: Numbers are computed by code; the AI only explains them

- **Context:** a smog assistant that invents percentages or emission savings would mislead families.
- **Decision:** the impact engine (`shared/impact/`) computes every figure. The model receives verified facts (`server/ai/facts.ts`) and a number firewall (`server/ai/numberFirewall.ts`) rejects any quoted figure with a unit that is not in them.
- **Cost:** the model cannot add helpful statistics of its own, and a plan that fails the check is retried on the next model.
- **Alternative rejected:** trusting the prompt alone. A test showed a 5% matching tolerance let invented figures pass, so matching is now by rounding only.

## ADR-2: One schema set for browser, server and AI output

- **Decision:** `shared/schemas.ts` (Zod) defines profiles, plans and responses. Types are inferred from it; the form, the API and the model's JSON are all validated with the same rules.
- **Why:** three layers cannot disagree about what a valid profile is. Anything the model returns that does not match is rejected.
- **Cost:** `shared/` must stay free of browser and server code, which `shared/layers.test.ts` enforces.

## ADR-3: Strategy registries for impact calculations

- **Decision:** each action (for example `purifier-bedroom`, `community-carpool`) is one entry in `HOUSEHOLD_STRATEGIES` or `COMMUNITY_STRATEGIES`.
- **Why:** adding an action means adding an entry and a test, without changing `computeImpacts`.
- **Detail:** alternatives share an `exclusiveGroup` so only the largest counts in totals; qualitative impacts carry no number.

## ADR-4: Every factor is labelled published or assumption

- **Decision:** `shared/impact/factors.ts` records each factor's value, unit, source and kind. The interface prints the label next to every number in "Show the maths".
- **Why:** only the EPA AQI breakpoints are published figures; breathing rates, infiltration, device effectiveness and emission factors are assumptions. Saying so is more honest than precision that is not earned.

## ADR-5: Advisor failover, then an offline advisor

- **Decision:** Gemini is tried across a chain of models with a per-call timeout and a total time budget (`server/ai/failover.ts`). A rejected key stops the chain at once. If everything fails, `RuleBasedService` answers.
- **Why:** model names are retired without notice; a failed model call must never leave a family without guidance.
- **Cost:** two advisors to maintain, both under test for both audiences.

## ADR-6: Interfaces and decorators for outside dependencies

- **Decision:** `AiService` and `AirQualityProvider` are interfaces. `CachedAirQualityProvider` and `CachedAiService` wrap them. `createApp(deps)` receives its dependencies, and `loadConfig` is the only place that chooses implementations.
- **Why:** tests run with fakes and no network; caching is added without changing the services it wraps.

## ADR-7: One Node service hosts the API and the site

- **Decision:** Express serves the API and the built React client (`server/staticHosting.ts`).
- **Why:** one URL, no CORS set-up, one free instance on Render. Hashed assets are cached for a year and the page is always re-checked.
- **Cost:** the API and the site scale together; the in-memory rate limiter is per process (see SECURITY.md).

## ADR-8: Open-Meteo for air data

- **Decision:** Open-Meteo geocoding and air quality; no key needed.
- **Why:** free, global, hourly forecast, and a PIN code or coordinates both work. Replies are validated with Zod and coordinates are rounded before use.
- **Cost:** a single upstream. A manual AQI field lets a person continue when it is down.

## ADR-9: Device location is optional and rounded

- **Decision:** the browser position is rounded to two decimals (about 1 km) before use, requested at low accuracy, and never stored.
- **Why:** useful tailoring without collecting a precise location.

## ADR-10: Quality gates run together

- **Decision:** `npm run verify` runs typecheck, ESLint (including `jsdoc/require-jsdoc` on exports, `jsx-a11y` and complexity limits), Prettier, tests with a 100% coverage gate, the contrast check and the build. CI also runs browser tests, CodeQL, dependency review and secret scanning.
- **Why:** a rule that is not enforced drifts. Thresholds sit in `vitest.config.ts` and `eslint.config.js`.

## ADR-11: Pin jsdom 26 and Zod 4

- **Context:** jsdom 31 needs a newer Node than the Node 20 used in CI, and Zod 3 has an advisory.
- **Decision:** jsdom `^26` (Node 20 compatible) and Zod `^4`.
- **Cost:** `.prefault({})` replaces `.default({})` for object defaults under Zod 4.
