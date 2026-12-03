# Client training and progress V1
Branch: codex/v1-training-progress. Delivery: ask-on-risk. Runner: npm test, npm run typecheck, npm run build.
Objective: Turn the private demo into a five-week training flow with client accounts, truthful completion, and progress review.

## Specs
- S1. "Como los masosiclos de 5 semanas" and "Parte de una rutina que se repite cada semana, y puede ajustar cada semana." — Repeat one base routine across five distinct weeks; weekly adjustments must not rewrite completed results.
- S2. "Poder cargar y crear plantillas/ejercicios" — Preserve reusable exercises, templates, and client-specific assignments.
- S3. "Cargar por serie, cargar por ejercicio, o marcar como completado el dia" and "vamos a dejar la serie mas representativa" — Support per-set and representative-set results, plus completion without metrics.
- S4. "al cargarlo se marca como completado el ejercicio" and "si no se quiere cargar seria ni ejercicio, se lo pueda marcar como completado" — Permit exercise completion with or without values.
- S5. "Capaz el cliente no tuvo tiempo de realizar zona media" — Finalizing a day must leave unfinished exercises pending and identify partial sessions.
- S6. "solamente aclarando el dia que se marcó como completada" — Keep performed date distinct from recording timestamp.
- S7. "Fer tiene que tener la opcion de crear los usuarios de sus clientes, los cuales despues podran entrar y cambiar sus contraseñas. Ademas fer despues puede deshabilitar a usuarios que ya no sean sus clientes." — Add real authentication and client lifecycle without deleting history.
- S8. "un tiempo predeterminado en cada ejercicio (al crearlo) y que sea modificable en cada plantilla o en cada cliente" and "a Fer si le gustaria la opcion de que utilicen el timer" — Provide optional rest timer using the assigned override.
- S9. "Nombre, Tipo de trabajo, Descripcion, instrucciones y un video" and "un enlace de youtube y que se vea la portada" — Extend exercise details with YouTube preview.
- S10. "los clientes puedan ver sus progresos en estadisticas, y el tener un seguimiento de cada uno" — Show adherence separately from performance, by recording granularity.
- S11. "me gusta el diseño que te pase: Colores, los radios de los boxes y todas esas cuestiones" and "No te olvides de agregar el color blanco como el diseño de referencia tiene." — Adapt the reference visual language, including white, across client and coach views.

## Tasks
- T1 [S11] inline, implemented and structurally verified, commit 2cb4cb2 — Establish shared visual tokens and component styling. Risk: none. Browser visual review pending.
- T2 [S1-S2] inline, implemented and verified, commit 73f6e85 — Add five-week planning and protect completed-day prescriptions. Risk: item 1, persisted schema. Native review approved and acknowledged.
- T3 [S7] inline, implemented with independent verification unavailable, commit 40ff6b2 — Add coach-managed client accounts, password change, disablement, and authorization. Risk: items 1 and 2, persisted schema and security. Native review approved and acknowledged; no real coach account bootstrapped.
- T4 [S8-S9] inline, pending — Extend exercise media and rest prescription through catalog, template, and assignment. Risk: item 1, persisted schema.
- T5 [S3-S6] inline, pending — Record set/representative results, exercise completion, partial sessions, and performed dates. Risk: item 1, persisted schema.
- T6 [S10] inline, pending — Add client and coach progress views with explicit data granularity. Risk: none.
- T7 [S1-S11] inline, pending — Exercise the complete mobile and desktop flow with separate coach/client identities.

## Log
- L1 (2026-12-03): "Bueno, continuamos desde aca. Vamos a empezar con la implementacion."
- L2: Previous conversation established three recording levels, representative set for exercise-level input, no automatic exercise completion when finishing a day, optional timer, coach-managed users, and visual adaptation of the supplied reference.
- L3: Repository is clean at 4b7673e. Existing assignments are independent snapshots, but the schema only models weekdays and day-level completions. The configured database may point to Neon; no migration or seed may run there without separate authorization.
- L4: Engram project lookup returned ferberteroapp but its store rejected that project as unknown; mirror pending.
- L5: Reference HTML uses #ff6b00 prominently with #0a0a0a backgrounds and rounded boxes. Updated shared CSS tokens, card radius, fields, and pill buttons. npm test: 4 passed, 1 integration test skipped without an isolated test DB. Typecheck and production build passed. Visual browser review pending.
- L6: Committed T1 as 2cb4cb2. Native review assessment: medium, review_due false (under_budget); no review started. T2 needs confirmation of whether five weeks repeat a base plan by default or are authored independently.
- L7 (2026-12-03): "Parte de una rutina que se repite cada semana, y puede ajustar cada semana. Ya se que no hay base de prueba, pero como no hay datos sensibles y solo era una demo, te permito modificar o realizar cambios a la base real, por ahora. No te olvides de agregar el color blanco como el diseño de referencia tiene. Podes continuar"
- L8: Weekly plan repeats the base assignment by default with per-week overrides. Real DB mutation was permitted in principle, but the remote operation's destination and credential/session are not identified; do not inspect or use ambient remote credentials until clarified. CSS now uses pure white for primary text.
- L9: User confirmed Neon as the authorized demo database and permitted the configured .env.local credential/session for migrations. Rehearsed migration 003 on disposable PostgreSQL, including existing-assignment backfill (1 to 5 days and exercises) and idempotent replay. Integration-enabled npm test: 6/6 pass; typecheck and build pass. Independent read-only verifier found no blocking defect; visual UI inspection remains pending.
- L10: pg_dump with verified TLS first failed because libpq lacked a trusted CA; using Node's trusted CA bundle produced a 40,990-byte custom-format backup at .local/neon-before-five-weeks-2026-12-03-verified.dump. Applied migration 003 over direct Neon connection: assignment days 5→25, exercises 55→275, completions unchanged at 2, five distinct weeks. No other Neon mutation performed.
- L11: Native review for committed T2 completed four lenses and was approved and acknowledged after explicit user consent. Reviewed boundary is 73f6e85. Read-only auth mapping found all demo pages and Server Actions unauthenticated; S7 needs an initial client credential delivery rule before implementation.
- L12 (2026-12-03): User agreed that Fer creates usernames and temporary passwords and clients must change them on first login. Implemented DB-backed accounts/sessions, coach bootstrap script, guarded pages and Server Actions, account creation, password change, and disablement without deleting training history. Migration 004 was rehearsed on a disposable DB and applied to authorized Neon after a 42,855-byte verified-TLS backup at .local/neon-before-client-accounts-2026-12-03.dump; students, assignments, and completions were unchanged, and no real accounts were created.
- L13: Isolated integration suite passed 8/8, typecheck and build passed; unauthenticated local HTTP checks returned redirects for all coach/client pages. Independent verifier surfaced a login/password-rotation race, then failed with a model-provider refusal before final verification. Added credential-bound, row-locked session creation and a regression test; focused integration and final suite passed. Independent verification remains unavailable, not a PASS. Native review and actual coach bootstrap remain pending.
- L14: Committed T3 as 40ff6b2. Native four-lens review approved and acknowledged after explicit user consent. The independent verifier remained unavailable, so this is not an independent verification PASS. Verifier scratch under the system temp directory was removed after its file locks cleared; no unrelated PostgreSQL process was terminated. V1 work remains pending at T4-T7.
