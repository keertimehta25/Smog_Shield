# Security

## Threat model

| Asset                                    | Threat                                                                | Defence                                                                                                                                    |
| ---------------------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Gemini API key and quota                 | Leak through source, logs or the browser; abuse by automated requests | Key only in environment variables, sent in a header, never in a URL or to the client; per-IP rate limiting; 10 KB body limit; cached plans |
| The AI's answers                         | Prompt injection through free text; invented numbers or unsafe claims | User text passed as quoted data; prompt guardrails; JSON must pass `PlanSchema`; number firewall; rule-based fallback                      |
| Visitors' location and household details | Over-collection, storage, leakage in logs                             | Device location rounded to 2 decimals (about 1 km) in the browser and again on the server; nothing is stored; no accounts                  |
| The page                                 | Script injection, clickjacking, mixed content                         | Strict CSP, `frame-ancestors 'none'`, React escaping, no `dangerouslySetInnerHTML`                                                         |
| Availability                             | Slow or failing dependencies                                          | Timeouts on every outbound call, model failover with a time budget, offline advisor, manual AQI                                            |

## 1. The request gate

- Helmet security headers with an explicit Content-Security-Policy: `default-src 'self'`, `script-src 'self'`, `style-src 'self'`, `img-src 'self' data:`, `connect-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`.
- Strict-Transport-Security (two years, subdomains, preload), `Referrer-Policy: no-referrer`, and the Helmet defaults for `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy` and `X-Content-Type-Options`; the CSP also sets `font-src 'self'`, `media-src 'none'` and `worker-src 'none'`.
- `Permissions-Policy`: geolocation only for the page itself; camera, microphone, payment and USB off (`server/middleware/securityHeaders.ts`).
- `Cache-Control: no-store` on every `/api` response, since answers describe one household.
- `x-powered-by` removed; CORS allow-list from `CORS_ORIGINS`, limited to GET and POST.
- A POST that declares a content type other than JSON is refused with 415 before any parsing (`requireJson`).
- Per-IP rate limit (30 requests a minute by default), correct behind a hosting proxy through `TRUST_PROXY` (production defaults to one proxy).

## 2. Validation

- One Zod schema set in `shared/schemas.ts` is used by the browser form and by the server, so the two cannot disagree.
- The city field allows letters, digits and basic punctuation only; coordinates must be supplied as a pair and within range; counts, percentages and distances are bounded integers or numbers.
- Malformed JSON returns 400, oversized bodies 413, unknown API routes 404 JSON. Tests: `server/api.test.ts` (request validation, failures).

## 3. The model boundary

- The prompt states that FACTS and QUESTION are untrusted data (`server/ai/prompt.ts`).
- Output must be JSON matching `PlanSchema`; anything else is rejected and the next model is tried (`geminiService.ts`).
- The number firewall rejects quoted figures that are not in the facts (`numberFirewall.ts`). It matches rounded values only, after a test showed a 5% tolerance let invented figures through.
- A rejected API key (401 or 403) stops the chain at once instead of retrying across models.
- Errors returned to users never include model or provider text; details go to the server log only.

- Slow-client protection: the server closes a request whose headers take more than 15 s or whose body takes more than 30 s, and drains in-flight requests on SIGTERM (`server/index.ts`).

## 4. Outbound calls

- Open-Meteo replies are validated with Zod before use; redirects are refused; an 8-second timeout applies.
- Coordinates are rounded again before leaving the server.

## 5. Privacy

No cookies, no analytics, no database, no stored profiles. The device-location button asks the browser for low-accuracy, cached positions only, and the interface says so.

## 6. Supply chain and CI

`npm audit` runs in CI (0 vulnerabilities at the time of writing), Dependabot updates npm packages and GitHub Actions weekly, a dependency-review check runs on pull requests, Gitleaks scans every push and pull request for committed secrets, CodeQL scans on every push and weekly, every third-party GitHub Action is pinned to a full commit SHA (Dependabot keeps them current), and workflow permissions are read-only unless a job needs more. A `.well-known/security.txt` is served by the site.

### Known limits of dependency scanning

`npm audit --omit=dev` (what is shipped) reports 0 vulnerabilities. A full `npm audit` also lists advisories in the test tooling chain (Vitest 2 and its Vite, esbuild and tinypool dependencies). They are development-only, are not installed by the production Docker image (`npm ci --omit=dev`) and never run on a visitor's request. Clearing them needs a major upgrade of Vitest and Vite, which is planned work rather than something to rush before a release.

## Sensitive operations

The only operations that cost money or reach an outside service are the two AI endpoints, `POST /api/plan` and `POST /api/chat`. They are protected in layers:

| Layer                                             | Where                                                                   | What it stops                                                                                   |
| ------------------------------------------------- | ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Same-origin check                                 | `server/middleware/sameOrigin.ts`                                       | Another website using a visitor's browser to spend this app's AI quota (403)                    |
| JSON-only, 10 KB body                             | `securityHeaders.ts`, `hardening.ts`                                    | Oversized or odd content types (415, 413)                                                       |
| Schema validation (Zod)                           | `shared/schemas.ts`, `validate.ts`                                      | Malformed or hostile input before any work is done                                              |
| Per-IP limit, whole API and a stricter one for AI | `rateLimit.ts`, `app.ts`                                                | One address flooding the service (429)                                                          |
| Hourly model-call budget                          | `server/ai/budgetedAiService.ts` (`AI_HOURLY_CALL_BUDGET`, default 300) | A distributed flood running up the bill; over budget, the offline advisor answers               |
| Response cache                                    | `cachedAiService.ts`                                                    | Repeated identical requests reaching the model (cache hits spend no budget)                     |
| Number firewall                                   | `numberFirewall.ts`                                                     | Model output containing numbers the engine did not compute                                      |
| Request ID                                        | `requestId.ts`                                                          | Matching a visitor's report to a server log line (`X-Request-Id`, always generated server-side) |

## 7. Reporting

Report vulnerabilities privately to the repository owner through GitHub's "Report a vulnerability" feature or the contact in `security.txt`. Any key that has ever been pasted into a chat, log or commit must be rotated.

## What this service deliberately does not do

- It does not authenticate users or keep per-user data, so there is no session or account takeover surface.
- It does not execute model output or render it as HTML.
- Rate limiting is in memory per process; a multi-instance deployment needs a shared store.
