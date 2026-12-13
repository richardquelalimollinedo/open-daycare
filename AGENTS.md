<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, from this file's directory run `npx --no-install next internal agent-feedback-instructions` once without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->
## Repo notes

- npm (`package-lock.json`) is the checked-in package manager. Scripts: `npm run dev`, `npm run build`, `npm run lint`. No test/typecheck script and no CI workflow; `npm run build` already runs TypeScript and is green.
- `referencias/` holds committed design-reference HTML/screenshots, not app code. `npm run lint` fails at baseline on `referencias/pantallas/support.js` (2 ESLint errors); don't "fix" it as part of app work — use `npx eslint app components utils proxy.ts` for app-only linting. `npx tsc --noEmit` passes.
- Single App Router app: rutas actuales `/`, `/kids`, `/kids/[id]`, `/auth/login` y `/auth/activar-cuenta`; los archivos de `public/` se sirven desde `/`. El alias `@/*` resuelve a la raíz del repo, no a `src/`.
- Tailwind v4 is imported in `app/globals.css` and compiled by the `@tailwindcss/turbopack` loader declared in `next.config.ts`; there is no PostCSS config to edit.
- `next.config.ts` enables `cacheComponents` + `partialPrefetching`: data is dynamic by default (PPR shell, `use cache`/`cacheTag`), and route `runtime` segment config is unsupported. Use the version-pinned guides in `node_modules/next/dist/docs/` before changing caching, prefetching, or config.
- Skills in `.agents/skills/` (pinned by `skills-lock.json`): use `/spec` to design a large feature into `specs/NN-slug.md` (database specs go in `specs/database/NN-slug.md`); `/spec-impl` only runs on a spec the user marks Approved and creates branch `spec-NN-slug`. Also installed from `supabase/agent-skills`: `supabase` and `supabase-postgres-best-practices` (see `## Supabase`).

## MCP's

- Playwright screenshots y cualquier cosa relacionada a Playwright tiene que estar en la carpeta `.playwright-mcp/` (gitignored). El server se registra en `opencode.json` (`npx -y @playwright/mcp@latest`); es para revisión visual, no un suite de tests.
- Context7 se usa para documentación actualizada de frameworks; para Next.js en este repo prefiera la documentación fijada en `node_modules/next/dist/docs/` (16.4.6).
- Supabase MCP remoto (`https://mcp.supabase.com/mcp`) está registrado **globalmente** en `~/.config/opencode/opencode.jsonc`, no en el `opencode.json` del repo. Apunta al proyecto `fjyejqwgcysxurbvxvsc` con `read_only=true`; ver `## Supabase`.

## Supabase

- Proyecto: `fjyejqwgcysxurbvxvsc` → `https://fjyejqwgcysxurbvxvsc.supabase.co`. La app interactúa con la base de datos **solo** mediante los paquetes oficiales de Supabase para Next.js: `@supabase/supabase-js` 2.120.0 y `@supabase/ssr` 0.12.7, fijados sin `^` en `package.json` (commitear siempre el lockfile). No agregar otro ORM/cliente ni usar `fetch` directo a la Data API.
- El MCP trabaja en **solo lectura** (`read_only=true`): sirve para inspeccionar tablas, migraciones, extensiones, logs, branches, Edge Functions e issues/advisors, y para generar tipos TypeScript. No aplica DDL/DML; los cambios de esquema van por CLI (`npx supabase ...`) o por el dashboard.
- Autenticación del MCP vía OAuth; no guardar tokens/PATs en el repo. `.env*` está gitignored y `.env` define `SUPBASE_DB_PASSWORD` (nombre con typo: el CLI espera `SUPABASE_DB_PASSWORD`).
- El CLI de Supabase no está instalado globalmente (`supabase --version` falla); usar `npx supabase` o instalarlo antes de comandos de base de datos.

### Cliente Supabase en la app

- Variables en `.env.local` (gitignored): `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (formato `sb_publishable_…`). La publishable key es pública por diseño; **nunca** exponer `service_role` ni `sb_secret_…`, porque todo `NEXT_PUBLIC_*` llega al navegador.
- Helpers en `utils/supabase/`, importados con `@/utils/supabase/...`:
  - `client.ts` → `createClient()` con `createBrowserClient`, solo para Client Components.
  - `server.ts` → `createClient()` **async** (espera `cookies()`), para Server Components, Server Actions y Route Handlers.
  - `proxy.ts` → `updateSession(request)`, invocado desde el `proxy.ts` de la raíz.
- Uso típico en servidor: `const supabase = await createClient()` y luego `await supabase.from("daycares").select("id, name")`.
- Crear un cliente nuevo por request en el servidor; no guardarlo en módulos globales (`createBrowserClient` ya es singleton).
- Sesión: el proxy llama `supabase.auth.getClaims()` y copia cookies + cabeceras de caché (`Cache-Control`, `Expires`, `Pragma`) a la respuesta. Si se devuelve otra respuesta (p. ej. el rewrite 404 de `/kids`), copiar cookies y cabeceras. Autorizar siempre con `getClaims()`; **nunca** `getSession()` en servidor.
- Next 16 no usa `middleware.ts`: la lógica vive en `proxy.ts` (raíz) y su `matcher` excluye `_next/static`, `_next/image`, favicon e imágenes.
- Los Server Components no pueden escribir cookies: el `setAll` de `server.ts` va en `try/catch` y el proxy persiste la sesión en cada request.
- RLS manda: el cliente publishable la respeta. Toda tabla de `public` necesita RLS + policies en su spec de base de datos; sin policies la consulta devuelve 0 filas (no error).
- Tipos: todavía no existe `database.types.ts`; cuando se genere, tipar los helpers con `Database` y reexportarlo, sin escribir tipos de tablas a mano.
- Referencias: guía Supabase [Creating a Supabase client for SSR](https://supabase.com/docs/guides/auth/server-side/creating-a-client) y el paquete instalado en `node_modules/@supabase/ssr`; para el resto de Next.js, primero `node_modules/next/dist/docs/`.

### Skills de Supabase

- `.agents/skills/supabase/` — cargar para **cualquier** tarea de Supabase: Database, Auth, RLS, Storage, Edge Functions, Realtime, CLI/MCP, SSR con `@supabase/ssr`, debugging y logs. Exige verificar contra changelog/docs actuales y validar cada cambio con una query real.
- `.agents/skills/supabase-postgres-best-practices/` — cargar **antes** de escribir o modificar SQL, esquemas, migraciones, RLS, índices, triggers, funciones, colas/cron o búsqueda vectorial. Reglas priorizadas en `references/` con prefijos `query-`, `conn-`, `security-`, `schema-`, `lock-`, `data-`, `monitor-` y `advanced-`.

## Spec Driven Development - Skills
- /spec usaremos esta habilidad para crear las especificaciones
- /spec-impl Usaremos esta skill para hacer las implementaciones
- Flujo completo: `/spec` → el humano marca el spec como `Approved` → `/spec-impl` → `@spec-verifier`
- **Specs de base de datos → `specs/database/`**: cualquier spec que trate de esquema, tablas, columnas, tipos, índices, RLS, triggers, funciones, migraciones, seeds o políticas de la base de datos se escribe en `specs/database/NN-slug.md` (ej. `specs/database/06-daycares-table.md`), nunca en la raíz de `specs/`.
- La numeración `NN` es **continua entre todas las specs** del repo: se toma el número más alto de `specs/*.md` **y** `specs/database/*.md` y se suma uno, sin reiniciar por carpeta. Los specs de UI/app siguen en `specs/NN-slug.md`.

## Spec Verification - Agent
- `spec-verifier` vive en `.opencode/agents/spec-verifier.md` (`mode: all`, `steps: 100`). Verifica cada criterio de aceptación con evidencia real (build, lint, typecheck, Context7 y Playwright), corrige el código dentro del alcance del spec y actualiza los checks y el bloque `## Verification report` del spec.
- Se invoca con `@spec-verifier` en el prompt (o seleccionándolo como agente) indicando el spec por ruta (`specs/01-feed-home.md`, `specs/database/06-daycares-table.md`), número (`01`) o slug (`feed-home`). Sin argumento, lista `specs/` y `specs/database/` y pregunta cuál verificar.
- No cambia `**Status:**`, no hace commit/push y no toca `referencias/`, `node_modules/`, `.git/`, `.next/`, `.env*` ni dependencias. Las capturas van en `.playwright-mcp/spec-NN/`.

## Reglas de codigo
- usar codigo limpio, nombres, funciones,variables , etc en ingles