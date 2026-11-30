# Exercise catalog and reusable template editor
Branch: feat/exercise-catalog-templates. Delivery: ask-on-risk; test runner: npm test, npm run typecheck, npm run build.
Objective: Let Fer create exercises by work type and compose reusable five-day templates without changing existing assignments.

## Specs
- S1. "Fer pudiera crear sus plantillas reutilizables" — Fer can create and edit templates organized by weekday, ordered blocks, and exercises.
- S2. "tambien deberia poder crear los ejercicios. Con sus respectivos Nombre, categoria, descripcion e instrucciones" — Fer can create and edit catalog exercises with those fields.
- S3. "Lo separaria por tipo de trabajo" — Category means work type, not muscle group. Assumption for the initial controlled list: movilidad, activación, fuerza, resistencia, estabilidad, and acondicionamiento; revise with Fer after feedback.
- S4. Previously established rule: "Fer puede reutilizar una plantilla para varios alumnos. Cada asignación crea una copia editable. Personalizar la rutina de un alumno no cambia la plantilla ni las rutinas de los demás." Existing and new assignments remain independent snapshots.
- S5. Previously established rule: "Los cambios en una plantilla se aplican a las asignaciones nuevas. Fer puede modificar las asignaciones existentes de forma individual." Existing assignments are not silently rewritten.

## Tasks
- T1 [S2-S3] inline, implemented and verified, commit pending — Add an additive catalog migration and server-side catalog validation and persistence. Risk: item 1, stored schema.
- T2 [S1-S3] inline, implemented and verified, commit pending — Add mobile-first catalog and template editor, with days, blocks, and exercise prescriptions.
- T3 [S4-S5] inline, implemented and verified, commit pending — Carry catalog instructions into assignment snapshots and verify existing/new copy behavior. Risk: item 1, stored format.

## Log
- L1 (2026-11-30): "Muy bien, y si quisiera que Fer pudiera crear sus plantillas reutilizables, como lo harias?\nQue pienso yo, ademas de poder crear sus propias plantillas, tambien deberia poder crear los ejercicios. Con sus respectivos Nombre, categoria, descripcion e instrucciones. Que opinas?"
- L2 (2026-11-30): "Lo separaria por tipo de trabajo. Como realizarias esto?"
- L3 (2026-11-30): "Listo. Procede"
- L4: Existing schema stores exercise names inside templates and assignments; no catalog exists. Master was clean; created feat/exercise-catalog-templates branch. Engram mirror pending because project store previously rejected ferberteroapp as unknown.
- L5: Added migration 002, validated against an isolated seeded PostgreSQL cluster, and applied transactionally to Neon after a private JSON backup under .local/. Neon counts before and after: 1 template, 1 assignment, 55 template exercises, 55 assignment exercises; six work types added.
- L6: RED observed for assigning an empty draft template. Added server rejection and UI filtering; isolated integration test passed 5/5. Independent read-only verifier rechecked the blocker and found it resolved.
- L7: At 360 px, created catalog exercise, template, day, block, and exercise in the browser; no horizontal overflow. Typecheck and production build passed. No desktop visual pass or two-device test in this feature. Engram mirror still pending; commit strategy decision pending.
