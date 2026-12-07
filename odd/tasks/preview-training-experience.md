# Preview training experience
Branch: `codex/preview-training-experience`. Delivery: ask-on-risk; local only. Runner: `npm test`, `npm run typecheck`, `npm run build`.
Engram mirror: pending (the memory store rejected the resolved project key).

## Specs
S1. Each new template day has an empty `Activación` block; its exercises are indications only, without individual result or exercise counts.
S2. An open exercise card permits weight, reps, an RPE slider with automatic RIR, rest timer, and actions to save a set, a representative set, or complete without values; saving a set preserves the open card.
S3. A finalized day displays a clear final state instead of the finalize button, while remaining readable.
S4. Performance is grouped by day, exercise, and sets.
S5. Student and coach progress differ: student sees adherence, workout calendar, and only defensible metrics from recorded values; coach sees comparative adherence and useful per-student mesocycle logs.
S6. All changes remain local on the feature branch. Preview is the intended target, not production; no push, PR, or deployment without separate remote authorization.

## Tasks
- [ ] T1 (S1, inline): activation creation and non-recording semantics in `738f0a2`. Unit tests passed; PostgreSQL integration pending.
- [x] T2 (S2-S3, inline): exercise and day interaction in `738f0a2`. Independent verifier found and rechecked a corrected set-edit blocker.
- [x] T3 (S4-S5, inline): role-specific progress and grouped logs in `738f0a2`; follow-up record-identity fix pending commit. Unit tests passed.
- [ ] T4 (S6, inline): full checks passed locally; Preview publication and live PostgreSQL/browser checks pending separate authorization/access.

## Log
L1 (2026-12-07): `Continuar el trabajo autorizado en FerBerteroApp desde la rama local ya creada codex/preview-training-experience ... La intención es ver los cambios en Preview, NO producción. No hacer push, PR ni despliegue sin confirmar destino/operación/credencial de acceso remoto con el usuario.`
L2 (2026-12-07): User authorized `gpt-6-luna` as the substitute explorer model. Mapping completed read-only; worktree clean.
L3 (2026-12-07): `npm test` 14 pass, 1 database integration skip; `npm run typecheck`, `npm run build`, and `git diff --check` passed. Independent verifier confirmed the set-edit correction. No remote operation performed. `gentle-ai review mode status` unavailable due repository-identity access denied. Engram mirror rejected canonical `ferberteroapp` project key.
L4 (2026-12-07): Outside sandbox, review mode was on. Four-lens review for `738f0a2` was approved and acknowledged; its non-blocking warning found record identities were assignment-week-specific. A follow-up fix groups records by normalized exercise name and work type within the mesocycle. RED reproduced duplicate records, then GREEN; full checks: 15 tests passed, 1 database integration skipped, typecheck/build passed. No push or deployment.
