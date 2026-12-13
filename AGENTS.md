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
- `referencias/` holds committed design-reference HTML/screenshots, not app code. `npm run lint` fails at baseline on `referencias/pantallas/support.js` (2 ESLint errors); don't "fix" it as part of app work — use `npx eslint app` for app-only linting. `npx tsc --noEmit` passes.
- Single App Router app: `app/layout.tsx` and `app/page.tsx` are the only routes; files in `public/` are served from `/`. The `@/*` alias resolves to the repo root, not `src/`.
- Tailwind v4 is imported in `app/globals.css` and compiled by the `@tailwindcss/turbopack` loader declared in `next.config.ts`; there is no PostCSS config to edit.
- `next.config.ts` enables `cacheComponents` + `partialPrefetching`: data is dynamic by default (PPR shell, `use cache`/`cacheTag`), and route `runtime` segment config is unsupported. Use the version-pinned guides in `node_modules/next/dist/docs/` before changing caching, prefetching, or config.
- Skills in `.agents/skills/` (pinned by `skills-lock.json`): use `/spec` to design a large feature into `specs/NN-slug.md` (database specs go in `specs/database/NN-slug.md`); `/spec-impl` only runs on a spec the user marks Approved and creates branch `spec-NN-slug`. Also installed from `supabase/agent-skills`: `supabase` and `supabase-postgres-best-practices` (see `## Supabase`).

## MCP's

- Playwright screenshots y cualquier cosa relacionada a Playwright tiene que estar en la carpeta `.playwright-mcp/` (gitignored). El server se registra en `opencode.json` (`npx -y @playwright/mcp@latest`); es para revisión visual, no un suite de tests.
- Context7 se usa para documentación actualizada de frameworks; para Next.js en este repo prefiera la documentación fijada en `node_modules/next/dist/docs/` (16.4.6).
- Supabase MCP remoto (`https://mcp.supabase.com/mcp`) está registrado **globalmente** en `~/.config/opencode/opencode.jsonc`, no en el `opencode.json` del repo. Apunta al proyecto `fjyejqwgcysxurbvxvsc` con `read_only=true`; ver `## Supabase`.

## Supabase

- Proyecto: `fjyejqwgcysxurbvxvsc` → `https://fjyejqwgcysxurbvxvsc.supabase.co`. El cliente aún no está instalado (`@supabase/supabase-js` y `@supabase/ssr` no figuran en `package.json`); si se agrega, fijar la versión y commitear el lockfile.
- El MCP trabaja en **solo lectura** (`read_only=true`): sirve para inspeccionar tablas, migraciones, extensiones, logs, branches, Edge Functions e issues/advisors, y para generar tipos TypeScript. No aplica DDL/DML; los cambios de esquema van por CLI (`npx supabase ...`) o por el dashboard.
- Autenticación del MCP vía OAuth; no guardar tokens/PATs en el repo. `.env*` está gitignored y `.env` define `SUPBASE_DB_PASSWORD` (nombre con typo: el CLI espera `SUPABASE_DB_PASSWORD`).
- El CLI de Supabase no está instalado globalmente (`supabase --version` falla); usar `npx supabase` o instalarlo antes de comandos de base de datos.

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