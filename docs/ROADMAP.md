# Implementation roadmap
Work incrementally. Only complete a phase when tests pass and PROGRESS.md evidence is updated. No prod provisioning/payment/publishing until approved.

| Phase | Deliverable | Acceptance |
|---|---|---|
| 0 | Inspect repo and Figma, confirm open decisions, choose pinned runtime/Expo compatible dependencies; monorepo scaffolding, lockfile, README, .gitignore, .env.example, CI | lint/typecheck/test commands run, no secrets, build basic shell |
| 1 | Supabase migrations, auth/profile/role/categories/areas/RLS + NestJS foundation | local dev DB test, RLS adversarial tests, versioned Swagger, /health |
| 2 | Native UI design tokens/navigation/splash, OAuth Google/Apple and e-mail OTP | fresh+existing login, auth error/resend, first profile, both modes, secure store |
| 3 | Buyer requests, category matching and seller feed, seller offers, compare/decisions | end-to-end two demo users, expiry, no self offer, reject/accept concurrency |
| 4 | Realtime chat, receipts/typing, emoji/native camera/photo picker, safe media | accepted only, no peer leakage, offline/resend, photo preview, push notification |
| 5 | Profiles/settings/blocked/report/reviews/account deletion | actual settings persist, block and report enforce, deletion and audit |
| 6 | Admin + moderation/notification outbox | role access, queues, snapshot, support, audit; retry/idempotency |
| 7 | Staging Render + Supabase, Expo test builds | Android/iOS device E2E, security checks, load/monitoring, privacy |
| 8 | Pilot and release readiness | STORE_COMPLIANCE passed, screenshots, reviewers, owner approval |

First task in Codex: **phase 0**. Read documents, produce concise plan and verify scaffold; then follow phases. Ask owner for unresolved product/cost/access decisions only. Do not invent "done". 
Testing: unit (state/validation/matching); DB RLS (anon, actor, other actor, roles); integration auth/API/storage/push; E2E buyer+seller device flows; accessibility, responsive/theme; load and crash. 

