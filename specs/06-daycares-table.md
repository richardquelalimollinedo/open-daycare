# SPEC 06 — Primera tabla `daycares` y migración Supabase

> **Status:** Implemented
> **Depends on:** Ninguna
> **Date:** 2026-12-08
> **Objective:** Crear la tabla raíz `public.daycares` mediante una migración Supabase versionada, con seed inicial, y aplicarla al proyecto remoto `fjyejqwgcysxurbvxvsc`.

## Scope

**In:**

- Inicializar la estructura de Supabase en el repo (`supabase/config.toml` vía `npx supabase init`) si no existe, para hacer reproducible el patrón de migraciones.
- Crear la migración SQL `supabase/migrations/<timestamp>_create_daycares.sql` (timestamp UTC, formato `YYYYMMDDHHMMSS`) que define `public.daycares`.
- Definir la tabla con la convención del proyecto: `id uuid` PK (`gen_random_uuid()`), `name text not null`, `created_at timestamptz not null default now()`, `updated_at timestamptz not null default now()`.
- Incluir función `public.set_updated_at()` y trigger `BEFORE UPDATE` sobre `public.daycares` para mantener `updated_at`.
- Activar RLS en `public.daycares` sin policies (deny-by-default).
- Incluir seed idempotente: 1 fila `id = '00000000-0000-0000-0000-000000000001'`, `name = 'Guardería Sala Soles'`, `ON CONFLICT (id) DO NOTHING`.
- Aplicar la migración al proyecto remoto Supabase `fjyejqwgcysxurbvxvsc` usando el CLI (`npx supabase`) y las credenciales del `.env` del repo.
- Verificar que la tabla, el trigger y la fila seed existen en el remoto.

**Out of scope (for future specs):**

- Tablas que referencian `daycares` (`rooms`, `users`) y el resto del esquema (`children`, `posts`, etc.).
- ENUMs (`user_role`, `user_status`, etc.).
- Policies RLS de negocio (lectura/escritura por rol) y autenticación.
- Instalación/configuración de `@supabase/supabase-js` o `@supabase/ssr` en la app Next.js.
- Seed de datos adicionales más allá de la guardería de ejemplo.
- CI/CD para migraciones automáticas.
- Corrección del typo `SUPBASE_DB_PASSWORD` en `.env` (se mapea en el momento de aplicar; el rename del archivo `.env` queda fuera porque contiene secretos y no lo toca esta spec).

## Data model

Tabla nueva `public.daycares` (entidad raíz):

```sql
create table public.daycares (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
```

Objetos asociados (misma migración):

- `public.set_updated_at()` — función `trigger`, `SECURITY INVOKER`, lenguaje `plpgsql`, asigna `NEW.updated_at = now()` y retorna `NEW`.
- Trigger `set_daycares_updated_at` — `BEFORE UPDATE ON public.daycares FOR EACH ROW EXECUTE FUNCTION public.set_updated_at()`.
- RLS: `alter table public.daycares enable row level security;` (sin policies).
- Seed: `insert into public.daycares (id, name) values ('00000000-0000-0000-0000-000000000001', 'Guardería Sala Soles') on conflict (id) do nothing;`.

Esta feature no modifica estructuras existentes (no hay tablas previas en el repo).

## Implementation plan

1. Verificar precondiciones: confirmar que `supabase/migrations/` no contenga una migración de `daycares` duplicada y que `.env` exista (no leer/mostrar su contenido). Si `supabase/config.toml` no existe, ejecutar `npx supabase init` para crear la estructura base (`supabase/config.toml` y carpeta `supabase/migrations/`). No ejecutar `supabase start`.
2. Crear `supabase/migrations/<timestamp>_create_daycares.sql` con: creación de `public.set_updated_at()` (`create or replace function`), creación de `public.daycares`, trigger `set_daycares_updated_at`, `enable row level security` sobre `public.daycares` y el `INSERT` idempotente del seed. Mantener el SQL en inglés y en minúsculas para palabras clave/identificadores.
3. Verificar la migración localmente de forma estática: revisar que el SQL sea idempotente donde aplica (función `or replace`, seed `on conflict do nothing`) y que no incluya DDL fuera de `public.daycares` / `public.set_updated_at()`. Ejecutar `npm run build` para confirmar que el repo sigue compilando (la migración no toca código de app).
4. Vincular y aplicar al remoto: enlazar el proyecto con `npx supabase link --project-ref fjyejqwgcysxurbvxvsc` (usando las credenciales del `.env`; mapear `SUPBASE_DB_PASSWORD` → `SUPABASE_DB_PASSWORD` en el entorno del comando si el CLI no la reconoce por el typo, sin editar el archivo `.env`). Luego aplicar con `npx supabase db push` (o el comando equivalente que confirme aplicar solo migraciones pendientes al remoto enlazado).
5. Verificar en remoto: confirmar con Supabase MCP (read-only) / consulta que `public.daycares` existe con las 4 columnas y tipos esperados, que RLS está habilitado, que el trigger `set_daycares_updated_at` existe, y que la fila `00000000-0000-0000-0000-000000000001` / `Guardería Sala Soles` está presente. Registrar la evidencia (salida del comando y resultado de verificación) en la conversación/PR, no en archivos de secretos.

## Acceptance criteria

- [x] Existe `supabase/config.toml` y la carpeta `supabase/migrations/` en el repo.
- [x] Existe exactamente una migración nueva `supabase/migrations/*_create_daycares.sql` cuyo contenido crea `public.daycares` (y no crea otras tablas de dominio).
- [x] La tabla `public.daycares` define `id uuid primary key default gen_random_uuid()`, `name text not null`, `created_at timestamptz not null default now()`, `updated_at timestamptz not null default now()`.
- [x] La migración crea `public.set_updated_at()` y el trigger `set_daycares_updated_at` (`BEFORE UPDATE ON public.daycares`).
- [x] La migración ejecuta `alter table public.daycares enable row level security;` y no crea policies para `daycares`.
- [x] La migración inserta la fila seed con `id = '00000000-0000-0000-0000-000000000001'` y `name = 'Guardería Sala Soles'` usando `ON CONFLICT (id) DO NOTHING`.
- [x] `npm run build` pasa sin errores después de agregar la migración.
- [x] La migración está aplicada en el proyecto remoto `fjyejqwgcysxurbvxvsc` (verificado con `npx supabase` y/o MCP read-only).
- [x] La verificación remota confirma: tabla `public.daycares` existente, RLS habilitado, trigger presente y seed presente.
- [x] No se modificaron `app/`, `components/`, `referencias/`, `package.json` ni archivos `.env*`; no se commitearon secretos.

## Decisions

- **Sí:** solo `daycares` en esta spec. Es la entidad raíz y minimiza riesgo; `rooms`/`users` dependen de ella y van en specs siguientes.
- **Sí:** patrón Supabase CLI (`supabase/migrations/<timestamp>_*.sql`). SQL puro, versionado en git, compatible con `supabase db push`/workflow estándar.
- **Sí:** incluir `supabase init` / `config.toml` si falta. Hace reproducible el patrón desde cero; no se levanta el stack local.
- **Sí:** seguir convención global del doc (`created_at` + `updated_at`), aunque la sección 1 del doc omite `updated_at`. Se mantiene consistencia de esquema.
- **Sí:** `public.set_updated_at()` + trigger `BEFORE UPDATE`. Evita que `updated_at` quede estático; función reusable por tablas futuras.
- **Sí:** RLS habilitado sin policies (deny-by-default). Evita exposición accidental; las policies se definirán cuando exista auth/roles.
- **Sí:** seed idempotente con UUID fijo `00000000-0000-0000-0000-000000000001` y `ON CONFLICT (id) DO NOTHING`. Permite referenciar la guardería en specs/seeds posteriores sin duplicar filas.
- **Sí:** aplicar al remoto `fjyejqwgcysxurbvxvsc` (opción 4B). El usuario lo pidió explícitamente.
- **Sí:** usar `.env` para credenciales al aplicar; mapear `SUPBASE_DB_PASSWORD` → `SUPABASE_DB_PASSWORD` en el comando si hace falta, sin editar `.env`.
- **No:** no incluir `rooms`/`users`/enums/policies. Extiende el alcance y mezcla decisiones de auth/negocio.
- **No:** no instalar cliente Supabase en la app. Esta spec es solo de esquema/migración.
- **No:** no usar MCP para DDL. El MCP está en `read_only=true`; el DDL se aplica por CLI.
- **No:** no corregir el typo del `.env` en esta spec. Es un archivo sensible y el cambio no forma parte del esquema.

## Risks

| Risk | Mitigation |
| --- | --- |
| El CLI de Supabase no está instalado globalmente / versión inconsistente. | Usar `npx supabase` (pinneado por npx) y registrar la versión usada en la evidencia. |
| `.env` tiene `SUPBASE_DB_PASSWORD` (typo) y el CLI espera `SUPABASE_DB_PASSWORD`. | Mapear la variable en el entorno del comando de link/push sin modificar el archivo `.env` ni exponer el valor. |
| `supabase link`/`db push` requiere autenticación interactiva o credenciales no disponibles. | Detener y reportar el bloqueo; no guardar tokens/PATs en el repo. La spec queda aplicada solo hasta el paso fallido. |
| La migración ya aplicada entra en conflicto si se re-ejecuta. | SQL idempotente donde aplica (`create or replace function`, `on conflict do nothing`); `supabase db push` aplica solo migraciones pendientes. |
| `gen_random_uuid()` no disponible (Postgres viejo). | Supabase usa Postgres con `pgcrypto`/función nativa disponible; verificar con la verificación remota. |
| RLS sin policies bloquea acceso desde anon/authenticated. | Es intencional (deny-by-default). Se documenta y se resolverá en spec de policies/auth. |
| Aplicar al remoto afecta un proyecto compartido. | Proyecto explícito `fjyejqwgcysxurbvxvsc`; migración acotada a una tabla nueva + seed idempotente; verificar antes/después. |

## What is **not** in this spec

- Crear `rooms`, `users`, `children`, `posts` o cualquier otra tabla del esquema.
- Definir enums, policies RLS, funciones de auth o triggers de `auth.users`.
- Instalar SDKs de Supabase ni conectar la app Next.js a la base de datos.
- Automatizar migraciones en CI.
- Modificar o limpiar el archivo `.env`.

Cada uno de esos puntos, si se implementa, va en su propia spec.

## Verification report

**Date:** 2026-12-13
**Spec state:** Implemented

### Tooling

- Supabase CLI: `3.6.0` (vía `npx supabase`).
- Next.js: `16.4.6` (`npm run build`).
- Verificación remota: Supabase MCP (read-only) + CLI contra `fjyejqwgcysxurbvxvsc`.

### Checks

| # | Criterio | Evidencia | Resultado |
| --- | --- | --- | --- |
| 1 | `supabase/config.toml` + `supabase/migrations/` | `Test-Path supabase/config.toml` → `True`; `Test-Path supabase/migrations` → `True`. CLI v3 genera `config.jsonc`; se convirtió con `npx supabase config convert --to toml` y se eliminó el `.bak`. | ✅ |
| 2 | Exactamente una migración `*_create_daycares.sql`, sin otras tablas de dominio | `supabase/migrations/` contiene 1 archivo: `20261213154323_create_daycares.sql`. `create table` aparece 1 sola vez. | ✅ |
| 3 | Columnas y defaults de `public.daycares` | `information_schema.columns`: `id uuid NOT NULL default gen_random_uuid()` (PK), `name text NOT NULL`, `created_at timestamptz NOT NULL default now()`, `updated_at timestamptz NOT NULL default now()`. | ✅ |
| 4 | `public.set_updated_at()` + trigger `set_daycares_updated_at` | `pg_proc`: `security_definer = false`, `proconfig = search_path=""`. Trigger: `CREATE TRIGGER set_daycares_updated_at BEFORE UPDATE ON public.daycares FOR EACH ROW EXECUTE FUNCTION set_updated_at()`. | ✅ |
| 5 | RLS habilitado y sin policies | `pg_class.relrowsecurity = true`; `pg_policies` para `daycares` → `0`. | ✅ |
| 6 | Seed idempotente | `select ... from public.daycares` → 1 fila `00000000-0000-0000-0000-000000000001` / `Guardería Sala Soles`; migración usa `on conflict (id) do nothing`. | ✅ |
| 7 | `npm run build` | `✓ Compiled successfully in 35.4s`; `Finished TypeScript in 19.5s`; 9/9 static pages generadas. | ✅ |
| 8 | Migración aplicada al remoto | `db push --remote=<pooler-url> --skip-vault --yes`: `Applying migration 20261213154323_create_daycares.sql...` + `Finished supabase db push.` `supabase_migrations.schema_migrations` solo tiene `20261213154323` / `create_daycares`. | ✅ |
| 9 | Verificación remota (tabla, RLS, trigger, seed) | MCP `list_tables`: `public.daycares`, `rls_enabled: true`, `rows: 1`, PK `id`; queries de `pg_class`/`pg_trigger`/`select` confirman trigger y seed. `get_issues(type=security, severity=critical)` → `[]`. | ✅ |
| 10 | Sin cambios fuera de alcance ni secretos | `git status` solo agrega `supabase/` (más `specs/06-daycares-table.md` de esta spec y `opencode.json` preexistente). `app/`, `components/`, `referencias/`, `package.json` sin cambios. `.env` está gitignored y el valor de la password solo aparece ahí. | ✅ |

### Notas de ejecución

- La DB directa (`db.<ref>.supabase.co`) resuelve solo IPv6 y la red del entorno no soporta IPv6. Se aplicó vía session pooler IPv4: `aws-0-us-east-2.pooler.supabase.com:5432` con usuario `postgres.<ref>` y la password mapeada desde `SUPBASE_DB_PASSWORD` en el entorno del comando (sin editar `.env` ni escribir secretos en el repo).
- No había access token de Management API, por lo que no se ejecutó `supabase link`; el target se pasó explícitamente con `--remote=<db-url>`.
- El remoto tenía una migración fantasma registrada (`20261209005107_create_demo_items`) cuya tabla no existía en `public`. Con aprobación del usuario se marcó como `reverted` (`supabase migration repair --status reverted ... --remote=<db-url>`) y luego se aplicó `daycares`.
- Se agregó `set search_path = ''` a `public.set_updated_at()` (hardening recomendado por los advisors; no altera el comportamiento pedido).
