# Coach and client UX refresh
Branch: codex/15-week-program. Delivery: ask-on-risk; forecast >400 authored lines. Runner: `npm test`, `npm run typecheck`, `npm run build`.
Scope: local implementation and verification only; no production, data changes, push, or deployment.

## Specs
S1. "Ejercicios todavia tienen el boton \"Quitar de este bloque\", reemplazar por boton con icono para eliminar, igual que el resto" and "El icono del boton de eliminar ya no sera una cruz sino un tacho de basura". Keep archive semantics in the exercise library.
S2. "Que no se pueda scrollear mientras esta el panel abierto, y asegurate que la \"X\" del menu hamburguesa no desaparezca. Cuando abro el panel y scrolleo hacia abajo desaparece".
S3. "En personalizar rutina\" no quiero que los ejercicios esten en negro, si que tenga el mismo concepto que lo que ve el Cliente, pero no en negro por que se ve raro".
S4. "La seccion de crear/Editar plantillas debe tener el mismo diseño y concepto que \"Personalizar rutina\"".
S5. "No me gusta el diseño de la imagen de referencia, tiene demasiada informacion compacta que tampoco quiero visualizar. Me gustaria que aparezca en chico (como el objetivo abajo) el numero de mesosiclo y numero de semana. Ademas un boton con el icono de editar que me permita modificar objetivo, mesociclo, semana y plantilla, cada uno con una confirmacion. El de la plantilla en la confirmacion tiene que remarcar en alerta que se perderian los cambios personalizados. Podria utilizarse el botoon que ya se encuentra ahi, pero posicionado arriba al lado del nombre, y que no me dirija hacia la plantilla ya que no quiero eso".
S6. "Avanzar a la semana siguiente la confirmara el CLIENTE y no el Administrador." Preserve the existing 1–15 week range and stale-week protection.
S7. "Cambiar esas flechitas horribles por un diseño mas prolijo(imagen2)".
S8. "Biblioteca de ejercicios(imagen 3): Separar en secciones por el tipo de trabajo".
S9. "Cambiar esa fuente horrible (imagen4) de letra finita, o ponerla en negrita o mejorarla.".
S10. "El modal sacale ese borde naranja horrible y podrias seguir el modelo de FinanzasApp. Incluso te diria que compares las fuentes de letras de ambos proyectos y evaluemos cambiarlos". Approved direction: trial Plus Jakarta Sans, keep Fer identity and native dialog, adapt spacing and mobile presentation rather than copy custom dialog.
S11. Approved scope clarification: no production, existing data changes, or deployment; verify locally first. No implicit push.
S12. "Los botones de cambios que agregamos tienen que tener el diseño personalizado de la pagina que veniamos utilizando. No el default." Use the established in-app confirmation visual rather than browser-native confirmation.
S13. "No quiero que haya un boton de \"Cambiar semana\" \"Cambiar mesociclo\" \"Cambiar plantilla\" Si ya tengo un menu desplegable donde selecciono. Solo utilizaremos el desplegable, y cuando se elija una opcion debe aparecer el mensaje de confirmacion. Esto quiero que se repita en todos lados del programa donde suceda." Cancel leaves the previous selection unchanged.
S14. "Dentro de personalizar rutina, en plantilla solo me aparece \"Plantilla de prueba\" Y no las otras plantillas como opcion para cambiar". Clarification: "Igualmente quiero que aparezca la plantilla en uso y las disponibles. Si la plantilla no tiene ejercicios entonces que no aparezca."
S15. "Te pedi que \"Plantillas\" y \"Personalizar rutina\" tengan el mismo diseño y concepto, y como te muestro en las imagenes eso no se cumple. Te pido que te encargues de que tengan el mismo diseño". Shared visual card language, not artificial week controls on templates.
S16. "En \"personalizar rutina\" Tenemos la opcion de elegir una plantilla, y ademas agregar ejercicios aparte, tambien deberia estar la opcion de eliminar ejercicios que no queramos usar de ciertas plantillas, sin modificarlas. Solamente se modifica la rutina personal del cliente". Preserve recorded training and template source.
S17. "Quiero que lo que hace el boton \"Editar programa\" lo haga el boton con icono de lapiz que aparece al lado del nombre del cliente. Ademas quiero que ese lapiz se encuentre del lado derecho de la card. Y que el texto \"editar programa\" desaparezca".

## Tasks
- [ ] T1 (S1-S4,S7-S10) delegated visual unit: committed as `7aba0f9` (medium / under_budget); 29 tests passed, 4 integration skips, typecheck/build passed; mobile visual inspection pending.
- [ ] T2 (S5-S6) delegated program unit: committed as `e3cd72d` (high risk / review declined for this candidate); independent verifier's two S5 blockers corrected and source-rechecked; DB integration not run.
- [ ] T3 (S1-S11) inline integration and verification: typecheck, 29 tests (4 skips) and build pass; mobile/DB checks pending; native review declined for this candidate after its continuation failed.
- [ ] T4 (S12-S14,S17) inline program controls: implemented custom confirmation on selection, active plus available nonempty templates, pencil-only editor; typecheck/build passed; browser visual check pending; commit pending.
- [ ] T5 (S15) delegated visual parity: shared RoutineExerciseSummary used in template and coach personalized cards; typecheck/build passed; browser visual check pending; commit pending.
- [ ] T6 (S16) inline personalized exercise removal: implemented ownership/current-assignment, unstarted-day and pair safeguards, source template unchanged; 3 focused tests passed; database integration pending; commit pending.
- [ ] T7 (S12-S17) inline seam and risk verification: 32 tests passed, 4 integration skips, typecheck/build/diff check passed; independent verifier cleared S13 correction at source level; browser and DB verification pending; commit pending.

## Log
L1 (user request, verbatim):
Detalles que voy encontrando:

1. Ejercicios todavia tienen el boton "Quitar de este bloque", reemplazar por boton con icono para eliminar, igual que el resto
2. El icono del boton de eliminar ya no sera una cruz sino un tacho de basura
3. Que no se pueda scrollear mientras esta el panel abierto, y asegurate que la "X" del menu hamburguesa no desaparezca. Cuando abro el panel y scrolleo hacia abajo desaparece
4. "En personalizar rutina" no quiero que los ejercicios esten en negro, si que tenga el mismo concepto que lo que ve el Cliente, pero no en negro por que se ve raro
5. La seccion de crear/Editar plantillas debe tener el mismo diseño y concepto que "Personalizar rutina"
6. No me gusta el diseño de la imagen de referencia, tiene demasiada informacion compacta que tampoco quiero visualizar. Me gustaria que aparezca en chico (como el objetivo abajo) el numero de mesosiclo y numero de semana. Ademas un boton con el icono de editar que me permita modificar objetivo, mesociclo, semana y plantilla, cada uno con una confirmacion. El de la plantilla en la confirmacion tiene que remarcar en alerta que se perderian los cambios personalizados. Podria utilizarse el botoon que ya se encuentra ahi, pero posicionado arriba al lado del nombre, y que no me dirija hacia la plantilla ya que no quiero eso
7. Avanzar a la semana siguiente la confirmara el CLIENTE y no el Administrador.
8. Cambiar esas flechitas horribles por un diseño mas prolijo(imagen2)
9. Biblioteca de ejercicios(imagen 3): Separar en secciones por el tipo de trabajo
10. Cambiar esa fuente horrible (imagen4) de letra finita, o ponerla en negrita o mejorarla.
11. &#x20;El modal sacale ese borde naranja horrible y podrias seguir el modelo de FinanzasApp. Incluso te diria que compares las fuentes de letras de ambos proyectos y evaluemos cambiarlos

L2: User accepted the recommendation to adapt FinanzasDiego typography and modal visual principles while keeping FerBerteroApp identity and native dialog, then authorized implementation with "Listo, trabaja".
L3: Baseline `f6956fb` on `codex/15-week-program`; preserve existing modified `next-env.d.ts` and untracked `.codex-attachments/`. No remote operations authorized.
L4: Visual unit switched to Plus Jakarta Sans; build initially failed because `next/font/google` required unavailable Google Fonts access. Used a runtime stylesheet link with Arial fallback as in FinanzasDiego; build then passed.
L5: Independent high-risk review found old progress hidden and a previously used template offered despite a uniqueness constraint. Added previous-assignment selection to both progress pages and limited choices to unused templates in the current mesocycle. Historical records are not deleted. Recheck cleared both reported blockers at source level; DB and mobile-browser proof remain pending.
L6: Visual unit commit `7aba0f9` (`feat(ui): unify coach cards and mobile controls`) was assessed medium / under_budget, pending slice. Build is passing after removing build-time font fetch.
L7: Program unit commit `e3cd72d` (`feat(program): let clients advance and coaches edit plans`) was assessed high risk for client-only authorization. User granted native candidate review; START returned a bound STATUS command that failed with `invalid_request`. User chose to continue without reporting, so the exact candidate-specific decline invocation ran once and returned `action=declined`, `consent=declined_this_candidate`; no review approval is claimed. No GitHub report or remote delivery was made.
L8 (user correction, verbatim):
1. Los botones de cambios que agregamos tienen que tener el diseño personalizado de la pagina que veniamos utilizando. No el default.
2. No quiero que haya un boton de "Cambiar semana" "Cambiar mesociclo" "Cambiar plantilla" Si ya tengo un menu desplegable donde selecciono. Solo utilizaremos el desplegable, y cuando se elija una opcion debe aparecer el mensaje de confirmacion. Esto quiero que se repita en todos lados del programa donde suceda.
3. Dentro de personalizar rutina, en plantilla solo me aparece "Plantilla de prueba" Y no las otras plantillas como opcion para cambiar
4. Te pedi que "Plantillas" y "Personalizar rutina" tengan el mismo diseño y concepto, y como te muestro en las imagenes eso no se cumple. Te pido que te encargues de que tengan el mismo diseño
5. En "personalizar rutina" Tenemos la opcion de elegir una plantilla, y ademas agregar ejercicios aparte, tambien deberia estar la opcion de eliminar ejercicios que no queramos usar de ciertas plantillas, sin modificarlas. Solamente se modifica la rutina personal del cliente
6. Quiero que lo que hace el boton "Editar programa" lo haga el boton con icono de lapiz que aparece al lado del nombre del cliente. Ademas quiero que ese lapiz se encuentre del lado derecho de la card. Y que el texto "editar programa" desaparezca
L9 (user clarification, verbatim): "Perfecto, en el punto 3 tenes razon. Igualmente quiero que aparezca la plantilla en uso y las disponibles. Si la plantilla no tiene ejercicios entonces que no aparezca. Podes trabajar"
L10: Current code lists assignable templates only when they contain exercises, then filters all templates previously used in the current mesocycle. The approved correction shows the active template plus as-yet-available templates, without schema changes or offering unsupported reassignment of a historical template.
L11: Program changes now use in-app confirmation after selecting an option; cancel retains prior value. Initial mesocycle/week selection opens confirmation when both are chosen. The pencil at the right opens controls without an Editar programa summary. Template and personalized cards share RoutineExerciseSummary. Personalized exercise removal locks the active client's day, refuses days with completion records, clears paired technique metadata on the other exercise, and deletes only the assignment copy. No database or remote mutation was performed during implementation.
L12: `tests/assignment-removal.test.ts` observed RED before service implementation, then 3/3 GREEN. Full suite 32 passed, 4 integration tests skipped; typecheck, production build, and diff check passed. Independent verifier's S13 cancel-state blocker was corrected and source-rechecked; UI browser and DB integration remain unverified.
