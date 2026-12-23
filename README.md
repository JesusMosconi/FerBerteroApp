# FerBerteroApp · demo privada

Demo mobile-first de entrenador y alumnos con Next.js App Router, TypeScript, Tailwind CSS y PostgreSQL. El PDF «FB - MUSCULACIÓN HEAVY» se usó solo como referencia para la estructura de cinco días y sus ejercicios. Las identidades del seed son ficticias.

## Requisitos

- Node.js 20.9 o superior y npm.
- PostgreSQL 15 o superior. Usá una base de datos de prueba, aislada de datos reales.

## Preparación

En esta máquina, `.env.local` puede apuntar a Neon en lugar de la instancia PostgreSQL local. Verificá qué base elegiste antes de ejecutar migraciones o el seed. Si usás la instancia local anterior, después de reiniciar Windows iniciá primero la base con:

```powershell
& 'C:\Program Files\PostgreSQL\18\bin\pg_ctl.exe' -D '.local\pg-data' -o '-h 127.0.0.1 -p 55432' -l '.local\pg.log' start
npm run dev
```

Los archivos `.local/` y `.env.local` están excluidos de Git. La siguiente preparación manual sirve para instalar la demo en otro equipo o crear una base nueva:

1. Creá un usuario y una base de datos PostgreSQL para la demo. Por ejemplo, desde `psql` con una cuenta administradora:

   ```sql
   CREATE USER fer_demo WITH PASSWORD 'replace_with_a_private_password';
   CREATE DATABASE fer_demo OWNER fer_demo;
   ```

2. Copiá `.env.example` a `.env.local` y cambiá `DATABASE_URL` por la conexión real. No publiques este archivo.
3. En la raíz del proyecto ejecutá:

   ```bash
   npm install
   npm run db:migrate
   npm run db:seed
   npm run dev
   ```

4. Creá la cuenta inicial del entrenador con `FER_BOOTSTRAP_USERNAME` y `FER_BOOTSTRAP_PASSWORD` definidos en el entorno, y ejecutá `npm run auth:bootstrap`. La contraseña debe tener al menos 12 caracteres. No la guardes en el repositorio.
5. Abrí `http://localhost:3000` e ingresá como entrenador. Desde **Clientes** creá cuentas con contraseñas temporales; cada cliente deberá cambiarlas en su primer acceso.

El seed es idempotente y no modifica copias ya asignadas. `npm run db:migrate` aplica, en orden, las migraciones SQL de `migrations/`, incluida `002_exercise_catalog.sql`. Para migraciones en Neon, usá una conexión directa, no la URL del pooler; mantené esa conexión fuera de Git.

## Biblioteca y plantillas

En **Vista Fer**, abrí **Ejercicios** para crear fichas con nombre, tipo de trabajo, descripción, instrucciones, enlace de YouTube y descanso predeterminado en segundos. Después abrí **Plantillas** para crear una rutina, agregar días, bloques y ejercicios de la biblioteca, y ajustar series, descanso o indicaciones. Una ficha modificada no cambia los ejercicios ya copiados en plantillas; una plantilla modificada solo afecta a las asignaciones nuevas. Las asignaciones existentes se pueden personalizar por alumno desde el panel de Fer. El alumno puede abrir el detalle del ejercicio para ver la portada del video e iniciar, pausar o reiniciar un temporizador de descanso opcional, medido por tiempo real transcurrido aunque se retrasen las actualizaciones de pantalla.
Una plantilla nueva se puede asignar cuando contiene al menos un ejercicio.

## Programa de 15 semanas

El programa contiene tres mesociclos consecutivos de cinco semanas. Las semanas 5, 10 y 15 son de descarga; la 15 también cierra con una evaluación. El contenido de cada fase y la orientación semanal provienen del macrociclo entregado por Fer. Son explicaciones para el cliente y una guía para el entrenador: **no cambian automáticamente** ejercicios, series, cargas ni técnicas.

Al crear un cliente, Fer selecciona su objetivo, mesociclo y semana de ingreso. Los clientes existentes se pueden incorporar desde su ficha; la rutina que ya tenían queda asociada a la etapa elegida. Fer avanza una semana con una acción explícita en esa ficha, nunca por el paso del tiempo. Al comenzar otro mesociclo, asigna manualmente la rutina concreta de esa etapa; las copias anteriores y sus registros se conservan. La adherencia de una asignación excluye las semanas anteriores al ingreso del cliente.

Las pautas semanales específicas del documento están disponibles para bajar de peso, definir/tonificar y resistencia. Los demás objetivos del catálogo conservan la explicación general del programa hasta que Fer defina pautas específicas.

Al asignar una plantilla, su rutina base se copia para cinco semanas. Fer puede personalizar cada semana de un alumno sin cambiar las otras semanas ni los registros de días ya completados. La vista de Fer y la del alumno permiten elegir semana y día por separado. El alumno elige la fecha realizada, puede marcar un ejercicio sin valores, guardar una serie representativa o cargar series individuales con peso, repeticiones y RPE; el RIR se calcula como 10 − RPE. Finalizar el día conserva los ejercicios no registrados como pendientes y bloquea cambios a ese registro. La fecha realizada y el momento de carga se guardan por separado.

**Progreso** está disponible para el alumno y, por cliente, para Fer. Los días cerrados se comparan con los planificados en la asignación actual. Las sesiones sin detalle se muestran como dato desconocido de ejercicios, no como cero ejercicios realizados. El rendimiento solo presenta valores efectivamente cargados, indicando si pertenecen a series individuales o a una serie representativa; no mezcla ambas modalidades en promedios. Cambiar de modalidad de un ejercicio antes de cerrar el día reemplaza sus valores anteriores.

Los tipos de trabajo iniciales son Movilidad, Activación, Fuerza, Resistencia, Estabilidad y Acondicionamiento. Los ejercicios de la plantilla precargada permanecen en ella, pero no se importan automáticamente a la biblioteca.

## Dos dispositivos

Por seguridad, `npm run dev` escucha solo en el equipo local. Para una prueba acotada en la misma red privada, detené ese servidor y ejecutá `npm run dev:lan`; luego abrí `http://IP_LOCAL_DEL_EQUIPO:3000` en ambos dispositivos. Ambos deben conectarse a **la misma instancia de Next.js**, cuya `DATABASE_URL` apunta a una única base PostgreSQL. No expongas una instancia de desarrollo a Internet; antes de usar datos reales revisá el despliegue, la recuperación de cuentas y el monitoreo de accesos.

## Verificación

```bash
npm test
npm run typecheck
npm run build
```

Para correr también la prueba de integración contra una base **desechable** ya migrada y con seed, establecé `FER_DB_TEST_URL` con su URL y ejecutá `npm test`. La prueba crea y elimina datos de prueba; nunca la apuntes a la base que usás para la demo.

Para comprobar persistencia, asigná la plantilla a ambos alumnos, cambiá el lunes de uno y verificá que el otro no cambió. Desde la vista alumno, registrá una serie representativa o una serie individual, dejá otro ejercicio pendiente y cerrá el día; en Seguimiento de Fer debe aparecer el conteo parcial. El día planificado es `weekday` (lunes=1…viernes=5); la fecha elegida se guarda en `completions.performed_on`, el momento de carga en `recorded_at` y el cierre en `finalized_at`.

## Organización y decisión de datos

`src/modules` separa alumnos, rutinas, asignaciones y seguimiento. Los componentes de `src/app` presentan datos; los servicios de servidor validan y modifican PostgreSQL. Se eligió `pg` (node-postgres) con SQL parametrizado y una migración SQL explícita: para esta demo pequeña, la copia transaccional de una plantilla queda visible y auditable sin agregar un ORM ni generación de esquema. Cada asignación guarda su propia jerarquía de días, bloques y ejercicios, de modo que editarla no altera la plantilla ni otras asignaciones.
