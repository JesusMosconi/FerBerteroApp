# Client UX and weekly close
Branch: codex/15-week-program. Delivery: ask-on-risk. Runner: npm test, npm run typecheck, npm run build.
Scope: local code and verification only; no remote migration, push, or deployment.

## Specs
S1. Client desktop navigation moves left with icons and smoothly revealed labels; mobile keeps the hamburger. Remove duplicate home navigation links.
S2. Always show a rest timer per exercise, defaulting to 90 seconds when no rest is configured; idle black, active white. User correction: "El timer debe ir donde ya iba antes cuando lo cargaba Fer, entre los botones de guardar series. Ademas, cuando el dia ya fue finalizado no debe aparecer". Activation has no series actions, so the timer is not rendered there.
S3. Confirm "Finalizar día"; shrink the planned-day banner; hide template names from every client view while retaining them for admin.
S4. Prevent mobile RPE/RIR overflow with .5 values. Keep only one exercise card open at a time for client and admin.
S5. Audit missing pending-button and route-loading states and add only applicable ones.
S6. The client may advance with unfinished days. Confirmation identifies them and the weekly close records them as not done, not as completed sessions. Advancing and recording are atomic. User correction: "Todavia no visualizo donde se encuentra para finalizar la semana". Place a prominent weekly-close action next to week selection and explain when no program position exists.

## Tasks
T1 [S1-S4] inline, implemented; visual browser check pending, commit 3a84246 — client and admin UI.
T2 [S5] inline, implemented; visual browser check pending, commit 3a84246 — loading-state audit.
T3 [S6] inline, implemented; Preview PostgreSQL SQL integration check passed, commit 3a84246 — weekly closure schema, service, action, history and tests. Risk: item 1 (persisted data).

## Log
L1: User requested nine visual changes for the client, then added client-confirmed weekly advancement that permits unfinished days while recording them. User authorized local implementation with "Listo. Trabaja". No remote operation was authorized.
L2: Existing weekly advance is client-authorized but only increments current_week; there is no persisted skipped-day record. Existing next-env.d.ts modification and .codex-attachments/ are unrelated and must remain untouched.
L3: Implemented client-side and coach card/UI changes, pending indicators, and a weekly closure snapshot bound to the exact assignment. An independent verifier found and rechecked two corrected blockers: late completion after weekly close, and duplicate history under another assignment. Focused tests, full unit suite (33 pass, 4 skipped), typecheck and build passed. A disposable local PostgreSQL 18 cluster could not start under this environment (`pg_ctl` restricted token error 87/3), so no migration or transaction integration check was run. The temp directory was removed. No remote database or deployment was touched.
L4: User explicitly authorized applying migration 010 and testing on the existing Neon Preview branch only. Confirmed FerBerteroApp project `square-resonance-17799840`, non-default branch `br-snowy-glitter-b6omi0dn` (Preview branch), database `neondb`. Applied both migration tables in one transaction. Two transactional SQL probes validated one completed and one missed day at week 5→6, stale-week update rejection, closed-week guard, and exact assignment history filtering. Both probes rolled back to savepoints; post-check found zero probe students/templates/closures/outcomes. This verified SQL behavior on Preview, not execution of the TypeScript service or the visual UI. Production was untouched.
L5: User reported the weekly-close action was not visible and corrected the timer placement with an image of an activation card. Code review confirmed the old action appeared after the long program overview and only with a program position; the timer was outside the series-action grid and visible on activation/finalized cards. Moved weekly close beside week selection as a full-width action, added a missing-position explanation, returned timer to the series buttons, and removed it from activation and finalized days. These are local-only changes pending checks and remote delivery.
