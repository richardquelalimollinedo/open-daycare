# SPEC 07 — Tabla `users`, enums de usuario y seed de staff

> **Status:** implementado
> **Depends on:** SPEC 06
> **Date:** 2026-12-13
> **Objective:** Crear los enums `user_role` / `user_status` y la tabla `public.users` (un usuario pertenece a una guardería y una guardería agrupa muchos usuarios) con su trigger de alta desde `auth.users`, aplicarlos al remoto `fjyejqwgcysxurbvxvsc` y sembrar un staff de prueba verificable por SQL.

## Scope

**In:**

- Crear `supabase/migrations/<timestamp>_create_users.sql` (timestamp UTC `YYYYMMDDHHMMSS`) con enums, tabla, índice, RLS, trigger de `updated_at` y seed del staff, todo en un solo archivo.
- Crear los enums en `public`: `user_role` (`staff`, `parent`, `admin`) y `user_status` (`pending`, `active`), exactamente como el diccionario de `07-DB-schema/opendaycare-database-schema.md`.
- Crear `public.users` con PK `id uuid` que referencia `auth.users(id) ON DELETE CASCADE`, `daycare_id uuid` nullable que referencia `public.daycares(id)`, `role`, `status`, `full_name`, `avatar_url`, `notify_on_post`, `daily_summary_enabled`, `created_at` y `updated_at`.
- Índice `users_daycare_id_idx` sobre `public.users(daycare_id)` para las consultas «usuarios de una guardería».
- Trigger `set_users_updated_at` (`BEFORE UPDATE`) que reutiliza `public.set_updated_at()` de SPEC 06.
- Función `public.handle_new_user()` y trigger `on_auth_user_created` (`AFTER INSERT ON auth.users FOR EACH ROW`) que crea el perfil leyendo `daycare_id`, `role` y `full_name` desde `raw_user_meta_data`.
- `handle_new_user()` es `SECURITY DEFINER`, con `set search_path = ''` y referencias totalmente calificadas; lanza excepción si falta metadata o si `role` no es un valor válido.
- Activar RLS en `public.users` sin policies (deny-by-default), igual que `public.daycares`.
- Seed idempotente de un staff: `auth.users` + `auth.identities` con UUID fijos, email `richardquelali@gmail.com`, password `123456789` y metadata `{daycare_id: 0000…0001, role: staff, full_name: 'Richard Quelali'}`; el trigger crea el perfil y el seed agrega un `insert … on conflict (id) do nothing` como respaldo.
- Aplicar la migración al remoto `fjyejqwgcysxurbvxvsc` vía CLI usando el pooler IPv4, como en SPEC 06.
- Verificar en remoto: enums, columnas, constraints, índice, triggers, RLS, fila del staff, verificación de password con `extensions.crypt`, prueba de excepción por metadata incompleta y prueba de idempotencia del seed.

**Out of scope (for future specs):**

- Policies RLS por rol (leer el propio perfil, staff por guardería) y autenticación real en la app.
- Instalar `@supabase/supabase-js` / `@supabase/ssr`, generar `database.types.ts` o conectar `/auth/login`.
- Alinear `components/sidebar.tsx` o `app/auth/login/page.tsx` con el staff sembrado.
- Resto de tablas del esquema (`rooms`, `children`, `invitations`, `posts`, etc.) y sus enums (`relationship_type`, `invitation_status`, `post_type`, `child_status`).
- Flujo de invitaciones, activación de cuenta o cambio de password.
- Migrar datos mock de `app/kids/data.ts`.
- Corregir el typo `SUPBASE_DB_PASSWORD` de `.env` ni tocar cualquier `.env*`.
- CI/CD para migraciones.

## Data model

Enums nuevos en `public`:

```sql
create type public.user_role   as enum ('staff', 'parent', 'admin');
create type public.user_status as enum ('pending', 'active');
```

Tabla nueva `public.users`:

```sql
create table public.users (
  id                    uuid primary key references auth.users (id) on delete cascade,
  daycare_id            uuid references public.daycares (id),
  role                  public.user_role   not null,
  status                public.user_status not null default 'active',
  full_name             text               not null,
  avatar_url            text,
  notify_on_post        boolean            not null default true,
  daily_summary_enabled boolean            not null default true,
  created_at            timestamptz        not null default now(),
  updated_at            timestamptz        not null default now()
);

create index users_daycare_id_idx on public.users (daycare_id);
```

Objetos asociados:

- `set_users_updated_at` — `BEFORE UPDATE ON public.users FOR EACH ROW EXECUTE FUNCTION public.set_updated_at()`.
- `public.handle_new_user()` — `security definer`, `set search_path = ''`, `plpgsql`; valida `raw_user_meta_data -> 'daycare_id' | 'role' | 'full_name'`, valida `role in ('staff','parent','admin')`, inserta `public.users (id, daycare_id, role, status, full_name)` con `status = 'active'` y `on conflict (id) do nothing`.
- `on_auth_user_created` — `AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user()`.
- RLS: `alter table public.users enable row level security;` sin policies.

Contrato del trigger: un signup sin `daycare_id`, `role` o `full_name` en `raw_user_meta_data` aborta con `exception`; un `role` desconocido también aborta. No hay defaults silenciosos.

Seed con UUIDs fijos:

| Objeto | UUID / valor |
| --- | --- |
| `auth.users.id` y `public.users.id` | `00000000-0000-0000-0000-0000000000f1` |
| `auth.identities.id` | `00000000-0000-0000-0000-0000000000f2` |
| `daycare_id` | `00000000-0000-0000-0000-000000000001` (`Guardería Sala Soles`) |
| `email` | `richardquelali@gmail.com` |
| `encrypted_password` | `extensions.crypt('123456789', extensions.gen_salt('bf'))` |
| `raw_user_meta_data` | `{"daycare_id":"00000000-0000-0000-0000-000000000001","role":"staff","full_name":"Richard Quelali"}` |
| `raw_app_meta_data` | `{"provider":"email","providers":["email"]}` |
| `role` del perfil | `staff` (enum) |
| `status` | `active` |

El seed se guarda con «si no existe un `auth.users` con ese email»; si ya existe, no inserta nada y el `public.users` de respaldo queda con `on conflict (id) do nothing`.

Esta spec no modifica `public.daycares` ni `public.set_updated_at()`; solo los reutiliza.

## Implementation plan

1. Verificar precondiciones con Supabase MCP (read-only): confirmar que no existen `public.users` ni los enums `user_role` / `user_status`, que `public.daycares` tiene la fila `00000000-0000-0000-0000-000000000001` y que `auth.users` sigue vacío. Confirmar que `supabase/migrations/` solo contiene `20261213154323_create_daycares.sql`.
2. Crear `supabase/migrations/<timestamp>_create_users.sql` con los dos enums, `public.users`, el índice y el trigger `set_users_updated_at`. SQL en inglés, minúsculas e identificadores calificados. Comprobar con `npm run build` que el repo sigue compilando (no hay código de app implicado).
3. Agregar `public.handle_new_user()` y el trigger `on_auth_user_created` sobre `auth.users`. Revisar que la función sea `security definer`, `set search_path = ''` y que use `public.users` / `public.user_role` calificados.
4. Agregar el bloque de seed idempotente (guard por email en `auth.users`, `auth.identities` con `on conflict (provider_id, provider) do nothing`, y el `public.users` de respaldo) usando `extensions.crypt` / `extensions.gen_salt`.
5. Aplicar al remoto: `npx supabase db push --remote=<pooler-url> --skip-vault --yes` con `SUPABASE_DB_PASSWORD` mapeada desde `SUPBASE_DB_PASSWORD` en el entorno del comando (sin editar `.env`), siguiendo las notas de ejecución de SPEC 06.
6. Verificar en remoto con MCP read-only y registrar evidencia: `pg_type`/`pg_enum` para los enums; `information_schema.columns` para columnas, tipos, nullability y defaults; `pg_constraint` para PK/FKs y sus `on delete`; `pg_indexes` para el índice; `pg_trigger` para ambos triggers; `pg_class.relrowsecurity` y `pg_policies`; `select` del perfil del staff.
7. Verificar el seed y el trigger: comprobar `extensions.crypt('123456789', encrypted_password) = encrypted_password` en una transacción, ejecutar el bloque de seed por segunda vez en una transacción y confirmar que los conteos no cambian, e intentar un `insert into auth.users` con `raw_user_meta_data = '{}'` dentro de una transacción que se revierte, esperando la excepción. Cerrar con `npm run build` y `npx tsc --noEmit`.

## Acceptance criteria

- [x] Existe exactamente una migración nueva `supabase/migrations/*_create_users.sql`; `supabase/migrations/` no gana otros archivos.
- [x] Los enums `public.user_role` y `public.user_status` existen con los valores `staff`, `parent`, `admin` y `pending`, `active` respectivamente.
- [x] `public.users` existe con las 10 columnas del modelo, con los tipos, nullability y defaults indicados.
- [x] `public.users.id` es PK con FK a `auth.users(id) ON DELETE CASCADE`; `public.users.daycare_id` es FK nullable a `public.daycares(id)`.
- [x] Existe el índice `users_daycare_id_idx` sobre `public.users(daycare_id)`.
- [x] Existe el trigger `set_users_updated_at` (`BEFORE UPDATE`) y actualizar un perfil cambia `updated_at`.
- [x] RLS está habilitado en `public.users` y `pg_policies` devuelve 0 policies para esa tabla.
- [x] `public.handle_new_user()` es `security definer`, tiene `search_path` vacío y está asociada al trigger `on_auth_user_created` (`AFTER INSERT ON auth.users`).
- [x] Un `insert into auth.users` con `raw_user_meta_data` incompleto lanza excepción y no deja filas (probado en transacción revertida).
- [x] Un `insert into auth.users` con `role` fuera del enum lanza excepción y no deja filas.
- [x] Existe `auth.users` con `email = 'richardquelali@gmail.com'`, `email_confirmed_at` no nulo y password verificable con `extensions.crypt('123456789', encrypted_password)`.
- [x] Existe `auth.identities` con `provider = 'email'` y `provider_id = 'richardquelali@gmail.com'` para ese usuario.
- [x] Existe `public.users` con el mismo `id`, `daycare_id = '00000000-0000-0000-0000-000000000001'`, `role = 'staff'`, `status = 'active'` y `full_name = 'Richard Quelali'`.
- [x] Ejecutar el seed por segunda vez no duplica filas en `auth.users`, `auth.identities` ni `public.users`.
- [x] La migración figura aplicada en `supabase_migrations.schema_migrations` del remoto.
- [x] `npm run build` y `npx tsc --noEmit` pasan sin errores.
- [x] No se modifican `app/`, `components/`, `referencias/`, `package.json`, `next.config.ts` ni archivos `.env*`.
- [x] No se agregaron dependencias npm ni se creó cliente Supabase en la app.

## Decisions

- **Sí:** seed en `auth.users` + `auth.identities` dentro de la migración. `public.users.id` es FK a `auth.users(id)`, no hay `service_role` disponible y `auth.users` está vacío, así que la única vía reproducible sin credenciales extra es el SQL directo.
- **Sí:** trigger `AFTER INSERT` en `auth.users` en esta spec. Es lo que pide el diccionario y lo que permite que el seed genere su perfil; sin él habría que insertar el perfil a mano.
- **Sí:** `extensions.crypt` / `extensions.gen_salt` en el seed. `pgcrypto` está instalado en el schema `extensions`, no en `public`.
- **Sí:** `daycare_id` nullable. Lo pide el diccionario y permite crear el perfil antes de asignar guardería; la relación pedida (una guardería, muchos usuarios) se mantiene.
- **Sí:** `full_name` `not null`. Todo perfil muestra nombre en la UI; el trigger exige el dato.
- **Sí:** el trigger lanza excepción ante metadata incompleta o `role` inválido. Evita perfiles huérfanos o con rol incorrecto por un signup mal configurado.
- **Sí:** RLS deny-by-default sin policies. Igual que `public.daycares` en SPEC 06; las policies necesitan auth y merecen su propia spec.
- **Sí:** índice sobre `daycare_id`. La consulta base del futuro sidebar es «usuarios de mi guardería».
- **Sí:** seed en la misma migración. Decisión del usuario; `db push` aplica esquema y dato demo juntos y evita un archivo extra.
- **Sí:** password fija `123456789` documentada. Decisión del usuario; es una credencial de demo y queda explícita en la migración y en esta spec.
- **Sí:** identidad `richardquelali@gmail.com` / `Richard Quelali`. Decisión del usuario.
- **Sí:** aplicar al remoto. Sin eso no se puede probar el staff en el proyecto real; es el mismo patrón de SPEC 06.
- **No:** policies RLS por rol. Dependen de que exista sesión autenticada.
- **No:** cliente Supabase, tipos generados o UI de login. El alcance acordado es solo base de datos.
- **No:** defaults silenciosos en el trigger. Ocultarían errores de configuración del signup.
- **No:** `seed.sql`. Solo corre en `db reset` local y no llega al remoto.

## Risks

| Risk | Mitigation |
| --- | --- |
| Insertar directo en `auth.users` / `auth.identities` depende del esquema interno de GoTrue y puede cambiar en updates de Supabase. | El seed está aislado en el bloque final de la migración; si GoTrue cambia columnas, se corrige solo ese bloque. Registrar la versión del CLI usada. |
| La password de demo queda en el repo y en el historial de git. | Es una credencial de prueba en un proyecto demo; se documenta como tal. No reutilizar esa password en otros entornos. |
| El email `richardquelali@gmail.com` es un dato personal dentro del repo. | Decisión explícita del usuario; el seed es idempotente y se puede reemplazar por un email de proyecto en el futuro. |
| `SECURITY DEFINER` en un trigger sobre `auth.users` amplía privilegios. | `set search_path = ''` y referencias totalmente calificadas (`public.users`, `public.user_role`); sin SQL dinámico. |
| Crear el trigger sobre `auth.users` puede fallar si el rol de la migración no es dueño de la tabla. | Aplicar con el rol `postgres` vía CLI (patrón oficial de Supabase) y verificar el trigger en remoto antes de cerrar. |
| El remoto ya tiene datos o una migración fantasma como en SPEC 06. | Verificar `schema_migrations` antes del `db push` y reparar solo lo necesario con aprobación. |
| La DB directa resuelve solo IPv6 en este entorno. | Aplicar por session pooler IPv4, igual que SPEC 06. |
| RLS deny-all impide leer `public.users` desde la app. | Es intencional; la lectura se resuelve en la spec de policies/auth. La verificación usa MCP/role `postgres`. |
| Un segundo seed con el mismo email pero otro UUID duplicaría identidades. | Guard por email antes del insert y `on conflict` en `auth.identities`; probado ejecutando el bloque dos veces. |

## What is **not** in this spec

- Policies RLS por rol, login real o conexión de la app a Supabase.
- Generación de tipos TypeScript del esquema.
- Ajustes de UI para reflejar el staff sembrado.
- Resto de tablas y enums del diccionario.
- Flujo de invitaciones, activación o recuperación de password.
- Dependencias npm nuevas, cambios en `app/`, `components/`, `referencias/` o `.env*`.

Cada uno de esos puntos, si se implementa, va en su propia spec.

## Verification report

Verificado el 2026-12-13 contra el remoto `fjyejqwgcysxurbvxvsc` (Supabase MCP, rol `postgres`) y el árbol local.

**Migración y archivos**

- `supabase/migrations/` contiene solo `20261213154323_create_daycares.sql` (SPEC 06) y `20261213172427_create_users.sql` (144 líneas). Commit `50ead7f` toca `AGENTS.md`, `opencode.json`, `specs/database/*` y la migración; no toca `app/`, `components/`, `referencias/`, `package.json`, `next.config.ts` ni `.env*`. `git status` limpio.
- `package.json` no menciona `supabase`: no se agregaron dependencias ni cliente.

**Enums**

- `public.user_role` → `staff,parent,admin` (`pg_type` + `pg_enum`, orden `enumsortorder`).
- `public.user_status` → `pending,active`.

**Tabla y constraints**

- 10 columnas en `information_schema.columns`: `id uuid NOT NULL`; `daycare_id uuid NULL`; `role user_role NOT NULL`; `status user_status NOT NULL DEFAULT 'active'::user_status`; `full_name text NOT NULL`; `avatar_url text NULL`; `notify_on_post bool NOT NULL DEFAULT true`; `daily_summary_enabled bool NOT NULL DEFAULT true`; `created_at timestamptz NOT NULL DEFAULT now()`; `updated_at timestamptz NOT NULL DEFAULT now()`.
- `users_pkey`: `PRIMARY KEY (id)`.
- `users_id_fkey`: `FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE`.
- `users_daycare_id_fkey`: `FOREIGN KEY (daycare_id) REFERENCES daycares(id)` (columna nullable, sin `ON DELETE`).
- Índice: `CREATE INDEX users_daycare_id_idx ON public.users USING btree (daycare_id)`.

**Triggers, función y RLS**

- `set_users_updated_at`: `BEFORE UPDATE ON public.users FOR EACH ROW EXECUTE FUNCTION set_updated_at()`, habilitado (`tgenabled = O`).
- `on_auth_user_created`: `AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION handle_new_user()`, habilitado.
- `public.handle_new_user()`: `prosecdef = true`, `proconfig = ["search_path=\"\""]`, `lanname = plpgsql`.
- `public.users.relrowsecurity = true` y `pg_policies` devuelve `0` filas.

**Comportamiento probado**

- Prueba de `updated_at`: se insertó un usuario de prueba con metadata válida (`role = parent`); el trigger creó el perfil (`status = active`, `daycare_id = 0000…0001`). Un `update` de `full_name` movió `updated_at` de `17:42:08.056877+00` a `17:42:16.403514+00` (`updated_at > created_at = true`). El usuario de prueba se borró y el `ON DELETE CASCADE` eliminó el perfil; conteos finales 1/1/1.
- Metadata incompleta: `insert into auth.users` con `raw_user_meta_data = '{}'` abortó con `ERROR 22023: auth user 00000000-…-aa is missing required metadata (daycare_id, role, full_name)` (PL/pgSQL `handle_new_user()` línea 12). Sin filas residuales (`count = 0`).
- Rol inválido: `raw_user_meta_data -> role = 'owner'` abortó con `ERROR 22023: auth user 00000000-…-ab has an invalid role: owner` (línea 17). Sin filas residuales.
- Seed: `auth.users` tiene `richardquelali@gmail.com` con `email_confirmed_at` no nulo, `extensions.crypt('123456789', encrypted_password) = encrypted_password` → `true`, y `raw_user_meta_data = {"role":"staff","full_name":"Richard Quelali","daycare_id":"00000000-0000-0000-0000-000000000001"}`. `auth.identities` tiene `provider = email`, `provider_id = richardquelali@gmail.com`, `id = 0000…f2`, `user_id = 0000…f1`.
- Perfil: `public.users` `id = 0000…f1`, `daycare_id = 00000000-0000-0000-0000-000000000001`, `role = staff`, `status = active`, `full_name = 'Richard Quelali'`, `avatar_url = null`, `notify_on_post = true`, `daily_summary_enabled = true`, `created_at = updated_at = 2026-12-13 17:27:11.113349+00`.
- Idempotencia: se re-ejecutaron los tres bloques del seed (guard por email, `auth.identities` con `on conflict (provider_id, provider)`, `public.users` con `on conflict (id)`); los tres devolvieron 0 filas y los conteos no cambiaron (`auth.users` 2 y `public.users` 2 incluyendo el usuario de prueba; 1/1/1 tras borrarlo).
- `supabase_migrations.schema_migrations`: `20261213154323 create_daycares`, `20261213172427 create_users`.

**Build**

- `npm run build` → `✓ Compiled successfully` y `Finished TypeScript`, 6 rutas generadas sin errores.
- `npx tsc --noEmit` → sin salida (exit 0).

**Notas**

- La base remota solo contiene la fila de staff; los usuarios de prueba usados para validar triggers y cascada fueron eliminados.
- El spec no fija un número de CLI de Supabase; en este entorno `npx supabase --version` reporta `3.6.0` (riesgo del seed directo en `auth.*` sigue documentado).
