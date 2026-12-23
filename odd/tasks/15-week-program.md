# 15-week client program
Branch: `codex/15-week-program`. Delivery: local work-unit commits; no push or deployment. Runner: `npm test`, `npm run typecheck`, `npm run build`.

## Specs
- S1: Three consecutive five-week mesocycles form one 15-week program; weeks 5, 10, and 15 are deloads, and week 15 includes final evaluation. Use Fer's PDF for explanatory content, not automatic exercise prescription.
- S2: On client creation Fer chooses current mesocycle, week, and goal; existing clients can be positioned too.
- S3: Fer advances a client's program week manually. Calendar time alone never advances it.
- S4: The client sees their mesocycle, current week, training focus, and relevant weekly guidance. Fer sees the same program context.
- S5: Weeks before onboarding do not count as missed training in adherence. Preserve existing records and unrelated local changes.

## Tasks
- T1 (S1-S5): inline, verified in `88f9765` — program position and stage-bound routine assignments; tested on isolated PostgreSQL.
- T2 (S2-S4): inline, implemented in `88f9765` and corrected in `891c5a3` — coach and client interfaces and actions.
- T3 (S1-S5): inline, verified in `88f9765` and `891c5a3` — focused tests, full suite, typecheck, build, migration and targeted isolated PostgreSQL flow passed.

## Log
- L1: User requested implementation of the 15-week program, client stage/week selection, and views for Fer and client. User confirmed Fer manually advances weeks and that future-stage concrete exercise routines are assigned manually. User required local master to match origin/master before starting; verified 0 ahead/0 behind after fetch and fast-forward of local master. Existing next-env.d.ts worktree change must be preserved.
- L2: Client position uses an entry week and a manually advanced current week. Routine assignments are scoped to their mesocycle; first onboarding of an existing client rebinds their latest existing assignment atomically. Weeks preceding entry are excluded from adherence. Existing account-creation input without program fields remains valid for compatibility.
- L3: `tests/program.test.ts` passed (4/4); `npm test` passed (27 passed, 4 skipped because no isolated database); `npm run typecheck` and `npm run build` passed before the final routine-lock and copy updates. Independent read-only verification found a misplaced lock, which was corrected; typecheck and suite passed again. PostgreSQL migration and SQL behavior remain unverified because no isolated test database was available, and no remote database was contacted.
- L4: Native high-risk review of `88f9765` found a retry bug in manual advancement. Correction `891c5a3` adds an expected-week compare-and-set guard and a regression test. Final checks: 5 focused tests passed, 28 unit tests passed, 4 database integrations skipped, typecheck and build passed. The native review approved and its acknowledgement burned authority. Database execution remains pending before deployment; no push, PR, merge, migration, or deployment was performed.
- L5: An isolated disposable local PostgreSQL 18 cluster was initialized under the system temp directory and removed after verification. All migrations through `009_weekend_days.sql` applied; seed and the full suite passed (32/32, no skips). A targeted runtime flow verified a prior routine survives onboarding at global week 8 as mesocycle 2, pre-entry days are excluded from both student and coach adherence, a retry cannot advance twice, transition to mesocycle 3 requires a new assignment, the same template can be assigned there, old completions remain, and new-client goal/week creation persists. No Neon or persistent local database was touched.
