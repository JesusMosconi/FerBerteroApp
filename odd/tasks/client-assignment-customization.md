# Client assignment customization
Branch: codex/preview-client-admin-visual. Baseline rollback commit: 893b830. Delivery: ask-on-risk; tests: npm test, npm run typecheck, npm run build.

## Specs
- S1: “Objetivo tiene que esconderse atras de un boton, al igual que elegir plantilla. Una vez creado, eso se esconde y solo se debe visualizar: Alumno seleccionado con el nombre nombre de objetivo y rutina elegida, pero no todos los campos editables. Sino agregar el mismo boton de editar que estamos utilizando.” The routine edit control opens the existing client-specific copy, not template replacement (user chose “La segunda opcion”).
- S2: “Al administrador, cuando esta gestionando una plantilla de cliente, le debe salir ahi mismo antes de abrir la card, que tiene cada ejercicio. Por ejemplo: las series, las repes, si se le asigno una tecnica la tecnica, y que mantenga el diseño como tiene la visual el cliente.”
- S3: “Me gustaria ademas, que se puedan agregar ejercicios de la biblioteca de ejercicios, a cada cliente que utiliza una plantilla generica, esto no deberia modificar la plantilla original. Sino la rutina del cliente, que se basa en una rutina ya creada.”
- S4: “Estoy pensando que si se modifica los dias de 1 semana, haya forma de que las otras 4 semanas se copien si asi lo desea el admin, como podria ser?” Implement opt-in copy to explicitly selected destination weeks, with confirmation and no replacement of days with training records.

## Tasks
- T1 S1-S2 inline implemented: compact summary and client-style exercise previews; typecheck/build pass; visual review pending.
- T2 S3 inline implemented: catalog-to-assignment copy and checks; database integration pending.
- T3 S4 inline implemented: selected-week day copy, atomic guards and checks; database integration pending. Risk: item 1 (replaces existing assignment-day records), item 4 (day locks coordinate writes).

## Log
- L1: User request in this conversation: selected student summary, coach exercise previews, catalog exercise additions to client copy, and optional copying a day to other weeks. User selected the second option for routine editing and authorized work. User asked to commit prior changes first.
- L2: Previous work committed as 893b830; pre-existing next-env.d.ts remains uncommitted. No remote operation authorized.
- L3: Implemented coach summary/previews, catalog addition to assignment copy, and selected-week copying with confirmation, transaction, completion guard, partner-ID remapping, and day locks. Typecheck, 23 unit tests, and build passed; four DB integration tests skipped without a safe test database. Independent read-only verifier found a concurrency issue; one correction added day locks and the limited recheck found it resolved in code. No production database operation.
