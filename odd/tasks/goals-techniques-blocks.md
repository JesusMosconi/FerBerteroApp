# Goals, techniques, and block labels
Branch: `codex/goals-techniques-blocks`. Delivery: local only; no push, deployment, or production database changes. Runner: `npm test`, `npm run typecheck`, `npm run build`.

## Specs
S1. Admin sees five goals (Hipertrofia, Bajar de peso, Definir/Tonificar, Fuerza/Potencia, Resistencia), each with a default definition; Admin selects one per client and may override that client's definition. Client sees the selected goal and effective definition on the home/training page.
S2. Admin has a dedicated **Técnicas** tab displaying the eleven agreed techniques, with short simple explanation, technical definition, and example; Admin can add techniques. An exercise may have at most one technique, including none, on a template or individual assignment. Client sees technique name on the closed card and expandable explanation inside.
S3. Superserie agonista/antagonista and Contrast Training explicitly link two exercises in the same block. The client sees reciprocal partner labels. Pair integrity is maintained when exercises change or are removed.
S4. Client blocks display `BLOQUE A - "Nombre puesto por Admin"`, then B, C in order; exercises display A1, A2, B1, B2, restarting within blocks. Existing activation behavior remains intact.
S5. Verify locally without pushing, deploying, or migrating production.

## Tasks
- T1 (S1): delegated; complete; goal catalog, assignment, client view, tests; commit pending.
- T2 (S2-S3): delegated; complete; technique catalog, template/assignment persistence, pairing, tests; commit pending.
- T3 (S2-S4): inline; complete; client technique cards and block labels, navigation; commit pending.
- T4 (S1-S5): inline; complete with local database, integration tests, typecheck, suite and build; commit pending.

## Log
L1 (2026-12-17): User requested Admin goals and techniques, client block and exercise ordering, goal and technique display; then approved default goals with optional per-client definition, one technique per exercise, dedicated Técnicas tab, shortened cards, and explicit exercise pairing. User authorized implementation and local tests on a local branch, with no push or deployment until local verification.
L2 (2026-12-17): Local PostgreSQL 18 scratch database passed migrations 001-008 and migration reruns. Independent verifier found deferred pairing trigger checked intermediate row state; fixed it to inspect final state. A second integration failure found DELETE triggers conflicting with cascading deletes; removed them and made single-exercise removal explicitly clear its surviving partner transactionally. Targeted recheck passed. Focused goal and technique integration tests passed; legacy catalog integration passed; unit suite passed 20 with 2 database tests skipped in the ordinary environment; typecheck and build passed. No production database, push, or deployment used. Engram mirror pending under higher-priority memory-write restrictions.
