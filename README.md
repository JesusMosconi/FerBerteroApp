# FerBerteroApp · demo privada

Demo mobile-first de entrenador y alumnos con Next.js App Router, TypeScript, Tailwind CSS y PostgreSQL. El PDF «FB - MUSCULACIÓN HEAVY» se usó solo como referencia para la estructura de cinco días y sus ejercicios. Las identidades del seed son ficticias.

## Requisitos

- Node.js 20.9 o superior y npm.
- PostgreSQL 15 o superior. Usá una base de datos de prueba, aislada de datos reales.

## Preparación

En esta máquina ya quedó preparada una instancia PostgreSQL local de prueba en `.local/pg-data` y su conexión privada en `.env.local`. Mientras el servidor de base esté activo, solo necesitás `npm run dev` y abrir `http://localhost:3000`. Después de reiniciar Windows, iniciá primero la base con:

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

4. Abrí `http://localhost:3000`. Elegí **Vista Fer** o una identidad ficticia. En Fer, asigná la plantilla a cada alumno, editá un ejercicio y consultá Seguimiento. En la vista alumno, cambiá de día y marcá un entrenamiento como completado.

El seed es idempotente y no modifica copias ya asignadas. La migración SQL está en `migrations/001_initial.sql`.

## Dos dispositivos

Por seguridad, `npm run dev` escucha solo en el equipo local. Para una prueba acotada en la misma red privada, detené ese servidor y ejecutá `npm run dev:lan`; luego abrí `http://IP_LOCAL_DEL_EQUIPO:3000` en ambos dispositivos. Ambos deben conectarse a **la misma instancia de Next.js**, cuya `DATABASE_URL` apunta a una única base PostgreSQL. No redirijas el puerto a Internet ni uses una red pública: el selector de identidades es solo un mecanismo de demo, no autenticación. Para producción hacen falta autenticación, autorización y controles de acceso reales.

## Verificación

```bash
npm test
npm run typecheck
npm run build
```

Para comprobar persistencia, asigná la plantilla a ambos alumnos, cambiá el lunes de uno, verificá que el otro no cambió, completá el lunes desde la vista alumno y recargá Seguimiento en Fer. El día planificado es `weekday` (lunes=1…viernes=5); la fecha real se guarda en `completions.performed_on` con zona horaria de Buenos Aires.

## Organización y decisión de datos

`src/modules` separa alumnos, rutinas, asignaciones y seguimiento. Los componentes de `src/app` presentan datos; los servicios de servidor validan y modifican PostgreSQL. Se eligió `pg` (node-postgres) con SQL parametrizado y una migración SQL explícita: para esta demo pequeña, la copia transaccional de una plantilla queda visible y auditable sin agregar un ORM ni generación de esquema. Cada asignación guarda su propia jerarquía de días, bloques y ejercicios, de modo que editarla no altera la plantilla ni otras asignaciones.
