# SPEC 05 — Modal «Nueva publicación» con selección múltiple de niños

> **Status:** Aprobado
> **Depends on:** SPEC 01, SPEC 02
> **Date:** 2026-11-30
> **Objective:** Mostrar el contenido de `referencias/pantallas/crear-publicacion.dc.html` en un modal superpuesto, abierto desde el CTA «Nueva publicación» del sidebar y desde el composer del feed, con selección múltiple de los 8 niños de `app/kids/data.ts` y un botón «Toda la sala» que limpia la selección, sin crear publicaciones ni rutas nuevas.

## Scope

**In:**

- Crear `components/new-post-modal.tsx` (`"use client"`) con un contexto (`NewPostModalProvider`, `useNewPostModal`) que renderiza **un único** `<dialog>` nativo abierto con `showModal()` y expone `isOpen` y `openNewPostModal`.
- Montar `<NewPostModalProvider>` en `app/layout.tsx` envolviendo `{children}`, para que el modal esté disponible en cualquier ruta donde exista un disparador.
- Reproducir dentro del diálogo la tarjeta de `crear-publicacion.dc.html`: cabecera `Cancelar` / `Nueva publicación` / `Publicar`, cuerpo con `PARA`, `TIPO`, `DESCRIPCIÓN` y `FOTOS`, card `max-width: 580px`, fondo `#FBF4EC`, borde `#ECE0D0`, radio `24px` y sombra `0 20px 50px -24px rgba(63,54,46,.35)`.
- Pills de `PARA`: una por cada niño de `app/kids/data.ts` (8 en total) usando su inicial y colores de avatar, con el nombre de pila (`name.split(" ")[0]`) para conservar el tamaño de la referencia, más la pill `Toda la sala`. Son `<button type="button" aria-pressed>`, no checkboxes.
- Selección múltiple: al abrir no hay ningún niño seleccionado; cada clic marca o desmarca sin límite; el estilo seleccionado es el de Mateo en la referencia (borde y fondo `#3F362E`, texto blanco).
- `Toda la sala` actúa solo como acción de limpieza: vacía `selectedKidIds` y nunca adopta el estilo activo ni cambia a un modo de audiencia.
- Al abrir el modal se reinician la selección de niños y la descripción a su valor inicial; al cerrar y reabrir no se conserva estado.
- `TIPO`: los 7 chips de la referencia (`Comida`, `Siesta`, `Actividad`, `Logro`, `Ánimo`, `Foto`, `Anuncio`) con sus colores exactos y sin estado ni cambio visual al hacer clic.
- `DESCRIPCIÓN`: `<textarea>` controlado, editable, con el texto inicial literal de la referencia y el placeholder `Contá cómo le fue hoy…`.
- `FOTOS`: las dos cajas de 96x96 de la referencia (miniatura gris y recuadro dashed `Agregar`), inertes y sin carga de archivos.
- Convertir el CTA `Nueva publicación` de `components/sidebar.tsx` de `<a href="#">` a `<button type="button">` conservando sus clases y estilos, conectado a `openNewPostModal()`; en el drawer móvil, cerrar el drawer y abrir el modal en el mismo clic.
- Crear `components/post-composer.tsx` (`"use client"`) con la tarjeta `Compartí un momento…` y reemplazar en `app/page.tsx` el `<a href="#">` actual por `<PostComposer />`, conservando clases, geometría y colores; la tarjeta pasa a `<button type="button">` y abre el modal.
- Cierre por `Cancelar`, `Publicar`, clic en el backdrop y tecla Escape; sin botón X, como la referencia. Al cerrar, la URL no cambia y el foco vuelve al disparador.
- Backdrop `rgba(63,54,46,.45)`, bloqueo del scroll del `document.body` mientras el diálogo está abierto y restauración al cerrar.
- En móvil: ancho `calc(100vw - 48px)`, `max-height: calc(100dvh - 80px)` con scroll interno y sin overflow horizontal.
- Los enlaces `Editar` de los posts siguen con `href="#"`; no abren el modal ni precargan datos.
- Verificar con `npm run build`, `npx eslint app components`, `npx tsc --noEmit` y capturas en `.playwright-mcp/spec-05/` a 1440x900 y 390x844, con el modal abierto y cerrado.

**Out of scope (for future specs):**

- Crear, guardar, editar o publicar posts reales; agregar el modal al feed o mutar contadores, likes o comentarios.
- Persistencia, backend, APIs, base de datos o estado global; la selección y la descripción viven solo en memoria mientras el modal está montado.
- Validación de campos, obligatoriedad de destinatario o descripción, mensajes de error y estado deshabilitado de `Publicar`.
- Selección de tipo funcional, carga/eliminación de fotos, drag & drop o previsualización de archivos.
- Prellenar el modal con un post existente desde `Editar`.
- Ruta propia `/crear-publicacion` o página independiente.
- Cambios en `app/kids/data.ts`, `app/globals.css`, `next.config.ts`, `package.json`, `proxy.ts` ni `referencias/`.
- Dependencias npm nuevas (Radix, Headless UI, `focus-trap`, etc.).
- Rediseño del sidebar, del feed o de la tarjeta del composer más allá de pasar de `<a>` a `<button>`.

## Data model

No se agregan archivos de datos ni tipos persistidos. El modal reutiliza `Kid` y `kids` de `app/kids/data.ts` sin modificarlos.

Nuevo contexto y estado local del componente:

```ts
type NewPostModalContextValue = {
  isOpen: boolean;
  openNewPostModal: () => void;
};

// Estado dentro de NewPostModalProvider
const [isOpen, setIsOpen] = useState(false);
const [selectedKidIds, setSelectedKidIds] = useState<string[]>([]);
const [description, setDescription] = useState(INITIAL_DESCRIPTION);
```

Constantes locales:

- `INITIAL_DESCRIPTION = "Pintamos con témperas esta mañana. Mateo eligió el azul para todo y se concentró un montón."`
- Tipos y colores de la referencia: `Comida` (`#9A7B1E` / blanco), `Siesta` (`#E7DCF6` / `#7B5FC0`), `Actividad` (`#2E89A6` / blanco), `Logro` (`#CFEBD8` / `#3E9B6C`), `Ánimo` (`#F9D2DE` / `#C56486`), `Foto` (`#FBD8CC` / `#D9684A`) y `Anuncio` (`#CCD8F4` / `#4E72C8`).

La selección se guarda como arreglo de `kid.id`; el orden visual es siempre el de `kids`, no el orden de clic.

## Implementation plan

1. Crear `components/new-post-modal.tsx` con `"use client"`, el contexto, el `<dialog>` vacío con resets de estilos UA y los efectos de `showModal()` / `close()` / scroll lock; montar `NewPostModalProvider` en `app/layout.tsx`. Comprobar con `npm run build` que `layout.tsx` sigue siendo server component y que ninguna ruta cambia visualmente.
2. Completar la tarjeta del diálogo con cabecera, labels, textarea, chips de tipo y cajas de fotos, copiando los valores exactos de `crear-publicacion.dc.html`; comprobar apertura y cierre con `Cancelar`, `Publicar`, backdrop y Escape.
3. Agregar las pills de `PARA` iterando `kids` y la pill `Toda la sala`; implementar `toggleKid` (marca/desmarca) y `clearSelection` (vacía `selectedKidIds`); reiniciar selección y descripción en `openNewPostModal`. Comprobar que se marcan varios niños y que `Toda la sala` limpia todos.
4. Crear `components/post-composer.tsx` con la tarjeta actual convertida en `<button type="button">` que llama a `openNewPostModal()`, y reemplazar en `app/page.tsx` el `<a>` del composer por `<PostComposer />`. Comprobar que el feed no cambia a 1440x900 y que el clic abre el modal.
5. Reemplazar en `components/sidebar.tsx` el CTA `Nueva publicación` por un `<button type="button">` con las mismas clases; en el drawer ejecutar `onNavigate?.()` y `openNewPostModal()`. Comprobar el modal desde `/`, `/kids`, `/kids/mateo-fernandez` y desde el drawer a 390x844.
6. Ajustar `max-width`, `max-height`, backdrop, foco y overflow tras comparar capturas; ejecutar `npm run build`, `npx eslint app components` y `npx tsc --noEmit`, y guardar las capturas en `.playwright-mcp/spec-05/`.

## Acceptance criteria

- [x] `npm run build` compila sin errores.
- [x] `npx eslint app components` y `npx tsc --noEmit` pasan, con el warning preexistente `@next/next/no-page-custom-font` como única excepción.
- [x] Hacer clic en «Nueva publicación» del sidebar abre el diálogo en `/`, `/kids` y `/kids/mateo-fernandez`; hacer clic en «Compartí un momento…» lo abre en `/`.
- [x] Con el modal abierto, `dialog.open === true` y `dialog.matches(':modal')`; el fondo no es interactuable.
- [x] La cabecera muestra `Cancelar`, `Nueva publicación` y `Publicar`, sin botón X, con los colores y tamaños de la referencia.
- [x] La tarjeta mide como máximo 580px, tiene fondo `#FBF4EC`, borde `1px #ECE0D0`, radio 24px y la sombra de la referencia.
- [x] `PARA` muestra 8 pills (Mateo, Sofía, Benjamín, Valentina, Tomás, Emma, Lucas y Olivia) más `Toda la sala`, con inicial y colores de avatar de `app/kids/data.ts`.
- [x] Al abrir el modal no hay ningún niño seleccionado y `Toda la sala` está neutra.
- [x] Se pueden marcar varios niños a la vez; cada pill seleccionada usa borde y fondo `#3F362E` con texto blanco; volver a pulsarla la desmarca.
- [x] Pulsar `Toda la sala` deja `selectedKidIds` vacío y desmarca todos los niños; la pill permanece neutra y no adquiere estilo activo.
- [x] Cerrar y volver a abrir reinicia la selección a vacía y la descripción a `INITIAL_DESCRIPTION`.
- [x] `TIPO` muestra los 7 chips con los colores exactos de la referencia y hacer clic en ellos no cambia ningún estado.
- [x] `DESCRIPCIÓN` es un textarea editable con el texto inicial de la referencia y el placeholder `Contá cómo le fue hoy…`.
- [x] `FOTOS` muestra la miniatura gris y el recuadro dashed `Agregar` de 96x96; no se abre ningún selector de archivos.
- [x] `Cancelar`, `Publicar`, clic en el backdrop y Escape cierran el modal; la URL no cambia y el foco vuelve al disparador.
- [x] Con el modal abierto el `body` no scrollea; al cerrar se restaura su `overflow` original.
- [x] A 390x844 la tarjeta mide 342px (24px laterales), scrollea internamente si no entra y no genera overflow horizontal.
- [x] El composer del feed y el CTA del sidebar conservan sus métricas, colores y tipografías actuales al pasar de `<a>` a `<button>`; solo se agrega `cursor: pointer`.
- [x] `app/page.tsx` sigue siendo un server component y no se agregan rutas nuevas; `/kids/sofia-mendez` sigue devolviendo 404.
- [x] No hay cambios en `app/kids/data.ts`, `app/globals.css`, `next.config.ts`, `package.json` ni `referencias/`.
- [x] Los identificadores nuevos están en inglés y todo el texto visible en español.
- [x] Existen capturas en `.playwright-mcp/spec-05/` para 1440x900 y 390x844 con el modal abierto y cerrado.

## Decisions

- **Sí:** un único `<dialog>` nativo con `showModal()` y contexto en `components/new-post-modal.tsx`. Da foco atrapado, fondo inerte, `::backdrop` y Escape sin dependencias, y evita duplicar el formulario en cada disparador.
- **Sí:** montar el provider en `app/layout.tsx`. El CTA del sidebar existe en varias rutas y necesita el mismo estado que el composer; las pantallas de `/auth` solo reciben un diálogo cerrado, sin efecto visual.
- **Sí:** los 8 niños de `app/kids/data.ts`. El usuario eligió reutilizar los datos reales en lugar de las 3 pills de la referencia; no se modifica `data.ts`.
- **Sí:** mostrar solo el nombre de pila. La referencia usa «Mateo», «Sofía», «Benjamín»; el nombre completo haría las pills más anchas y alteraría el ritmo visual.
- **Sí:** `Toda la sala` solo limpia y nunca queda activa: es una acción de deselección, no un modo de audiencia.
- **Sí:** selección múltiple con `aria-pressed`, sin límite y sin checkbox oculto. Son botones porque no hay formulario que enviar.
- **Sí:** estado inicial sin selección y reinicio en cada apertura. También se reinicia la descripción a su valor literal para que el modal sea una vista previa determinista.
- **Sí:** descripción precargada con el texto de la referencia. El objetivo es replicar la pantalla; el campo sigue editable y no se guarda.
- **Sí:** `TIPO` decorativo y `FOTOS` inertes. El usuario eligió «solo UI»; tipo seleccionable o upload pertenecen a otra spec.
- **Sí:** cierres `Cancelar`, `Publicar`, backdrop y Escape, sin X. La referencia no tiene X y el usuario descartó agregarla.
- **Sí:** el composer y el CTA del sidebar pasan a `<button>`. Ahora ejecutan una acción en vez de navegar; se conservan las clases y se agrega `cursor-pointer`.
- **Sí:** backdrop `rgba(63,54,46,.45)`, el mismo de SPEC 04. La referencia es una página, no un modal; el tono cálido deriva de `#3F362E`.
- **Sí:** bloqueo del scroll del `body` mientras el diálogo está abierto. `<dialog>` no lo hace por sí solo.
- **No:** crear la ruta `/crear-publicacion`. El usuario pidió explícitamente una ventana modal.
- **No:** publicar, persistir, validar o precargar desde `Editar`. Cada punto merece su propia spec.
- **No:** abrir el modal desde los enlaces `Editar`. No hay datos de post que precargar y el usuario lo dejó fuera.

## Risks

| Risk | Mitigation |
| --- | --- |
| Los estilos UA de `<dialog>` (padding, borde, ancho, `max-height`) desplazan la tarjeta. | Resetear con `m-auto p-0 border-0 bg-transparent`, fijar `max-w-[580px]` y comparar geometría contra la referencia. |
| La tarjeta de 580px con 8 pills y 7 chips es más alta que el viewport. | `max-h-[calc(100dvh-80px)]` + `overflow-y-auto` en la tarjeta y scroll interno verificado a 1440x900 y 390x844. |
| El provider en `layout.tsx` envuelve también `/auth` y agrega un diálogo cerrado. | Verificar que no altera el layout ni el HTML visible; el `<dialog>` cerrado no ocupa espacio ni es interactuable. |
| Dos disparadores (sidebar y composer) comparten un solo estado. | Un solo `<dialog>` en el provider; al abrir se reinicia el estado y el foco vuelve al disparador que lo abrió. |
| Escape o backdrop no cierran si el handler queda mal conectado. | Apoyarse en el evento nativo `close` del `<dialog>` para sincronizar `isOpen` y cerrar con `dialog.close()`. |
| El backdrop puede estilarse distinto según el navegador. | Usar la variante `backdrop:` de Tailwind v4 y verificar en Chromium con Playwright. |
| Google Fonts requiere red durante la revisión visual. | Reutilizar los `<link>` de `app/layout.tsx` y esperar `document.fonts.ready` antes de capturar. |

## What is **not** in this spec

- Crear, guardar o editar publicaciones reales.
- Persistencia, backend o base de datos.
- Validación, envío y estados de error del formulario.
- Tipo seleccionable, carga de fotos o prellenado desde un post.
- Ruta o página independiente para crear publicaciones.
- Cambios en datos, estilos globales, configuración, dependencias o referencias.
- Rediseño del feed, del sidebar o de la tarjeta del composer.

Cada uno de esos puntos, si se implementa, va en su propia spec.

<!-- spec-verifier:report -->

## Verification report

- **Spec:** specs/05-crear-publicacion-modal.md
- **Date:** 2026-12-08
- **Model:** not recorded; `@spec-verifier` could not run (insufficient credits); verification performed in the parent session following `.opencode/agents/spec-verifier.md`

### Commands

| Command | Result | Evidence |
| --- | --- | --- |
| `npm run build` | pass | Next.js 16.4.6 (Turbopack) compiled; TypeScript passed; routes `/`, `/kids`, `/kids/[id]`, `/kids/mateo-fernandez`, `/auth/activar-cuenta`, `/auth/login`, `/_not-found`; no new routes |
| `npx eslint app components` | pass | 0 errors; single pre-existing warning `@next/next/no-page-custom-font` at `app/layout.tsx:17` |
| `npx tsc --noEmit` | pass | no output, exit code 0 |
| Context7 + pinned Next.js docs | pass | Context7 `/vercel/next.js` + `node_modules/next/dist/docs/` (16.4.6): `use-client`, `layout`, Context providers; server `app/layout` + `"use client"` provider wrapping `{children}`; pinned docs win; no cache/routing/prefetch changes |

### Screenshots

| Viewport | App | Reference |
| --- | --- | --- |
| 1440x900 | `.playwright-mcp/spec-05/desktop-1440x900-closed.png`, `.playwright-mcp/spec-05/desktop-1440x900-open.png` | `.playwright-mcp/spec-05/reference-1440x900.png` |
| 390x844 | `.playwright-mcp/spec-05/mobile-390x844-closed.png`, `.playwright-mcp/spec-05/mobile-390x844-open.png` | `referencias/pantallas/crear-publicacion.dc.html` (rendered numeric check) |

### Criteria

| Criterion | Result | Evidence | Fix applied |
| --- | --- | --- | --- |
| `npm run build` compila sin errores. | pass | `npm run build` output; compiled successfully; TypeScript finished | none |
| `npx eslint app components` y `npx tsc --noEmit` pasan, con el warning preexistente `@next/next/no-page-custom-font` como única excepción. | pass | `npx eslint app components`: 0 errors, 1 pre-existing `@next/next/no-page-custom-font`; `npx tsc --noEmit`: exit 0 | none |
| Hacer clic en «Nueva publicación» del sidebar abre el diálogo en `/`, `/kids` y `/kids/mateo-fernandez`; hacer clic en «Compartí un momento…» lo abre en `/`. | pass | Playwright real clicks; `dialog[aria-labelledby="new-post-modal-title"]` `open` + `matches(':modal')`; composer `<button type="button">`; drawer flow on 390x844 | none |
| Con el modal abierto, `dialog.open === true` y `dialog.matches(':modal')`; el fondo no es interactuable. | pass | `open===true`, `matches(':modal')===true`; `document.querySelector('h1').focus()` cannot move focus outside; `:modal` dialog inerts background; single dialog in provider | none |
| La cabecera muestra `Cancelar`, `Nueva publicación` y `Publicar`, sin botón X, con los colores y tamaños de la referencia. | pass | Rendered header has `Cancelar`, `<h2>Nueva publicación</h2>`, `Publicar`, type `button`, no X; `Cancelar` `#94887B` 15px/700; title Fredoka `#3F362E` 18px/600; `Publicar` `#D9583C` 15px/800; padding 20px 26px; border-bottom `1px #ECE0D0`; reference lines 27-30 | none |
| La tarjeta mide como máximo 580px, tiene fondo `#FBF4EC`, borde `1px #ECE0D0`, radio 24px y la sombra de la referencia. | pass | `max-width:580px`; width 580; `rgb(251,244,236)`; `1px solid rgb(236,224,208)`; `border-radius:24px`; `0 20px 50px -24px rgba(63,54,46,.35)`; `::backdrop rgba(63,54,46,.45)`; reference lines 26 + spec | none |
| `PARA` muestra 8 pills (Mateo, Sofía, Benjamín, Valentina, Tomás, Emma, Lucas y Olivia) más `Toda la sala`, con inicial y colores de avatar de `app/kids/data.ts`. | pass | 8 kids + `Toda la sala`; rendered `M/S/B/V/T/E/L/O`; first-name `name.split(" ")[0]`; `kid.initials`, `kid.avatarBg`, `kid.avatarColor`; rendered RGB matches `app/kids/data.ts`; `<button type="button" aria-pressed>`; no checkboxes; `Toda la sala` `aria-pressed={false}` | none |
| Al abrir el modal no hay ningún niño seleccionado y `Toda la sala` está neutra. | pass | Fresh open: `button[aria-pressed="true"]` count 0; kids `false`; `Toda la sala` `aria-pressed="false"`, `#ECE0D0`, `#FFFDF9`, `#6E6359`, not active; `selectedKidIds=[]`; `openNewPostModal` resets | none |
| Se pueden marcar varios niños a la vez; cada pill seleccionada usa borde y fondo `#3F362E` con texto blanco; volver a pulsarla la desmarca. | pass | Real clicks on 3 kids; `aria-pressed="true"` count 3; selected computed `border-color #3F362E`, `background-color #3F362E`, `color #FFFFFF`; re-click removes; no limit; rendered order always `kids` order; `toggleKid` adds/removes ids | none |
| Pulsar `Toda la sala` deja `selectedKidIds` vacío y desmarca todos los niños; la pill permanece neutra y no adquiere estilo activo. | pass | After selecting kids, clicking `Toda la sala`: `button[aria-pressed="true"]` count 0; `selectedKidIds` cleared via `clearSelection`; `aria-pressed="false"`; neutral border/bg/text; no audience mode | none |
| Cerrar y volver a abrir reinicia la selección a vacía y la descripción a `INITIAL_DESCRIPTION`. | pass | Select kids + edit description; close; reopen: selected count 0; `textarea.value === INITIAL_DESCRIPTION`; `INITIAL_DESCRIPTION = "Pintamos con témperas esta mañana. Mateo eligió el azul para todo y se concentró un montón."`; `openNewPostModal` resets both | none |
| `TIPO` muestra los 7 chips con los colores exactos de la referencia y hacer clic en ellos no cambia ningún estado. | pass | `Comida` `#9A7B1E`/white; `Siesta` `#E7DCF6`/`#7B5FC0`; `Actividad` `#2E89A6`/white; `Logro` `#CFEBD8`/`#3E9B6C`; `Ánimo` `#F9D2DE`/`#C56486`; `Foto` `#FBD8CC`/`#D9684A`; `Anuncio` `#CCD8F4`/`#4E72C8`; 13.5px/800; padding 8px 16px; type `button`; no `aria-pressed`; click computed styles + React state unchanged; reference lines 42-48 | none |
| `DESCRIPCIÓN` es un textarea editable con el texto inicial de la referencia y el placeholder `Contá cómo le fue hoy…`. | pass | Controlled `<textarea id="new-post-description">`; `value=description`; `onChange`; `INITIAL_DESCRIPTION` literal from reference; placeholder `Contá cómo le fue hoy…`; editable via real fill; min-height 120; padding 14px 16px; border `1.5px #EADFD0`; radius 14; `resize-y`; `<label htmlFor>DESCRIPCIÓN</label>` | none |
| `FOTOS` muestra la miniatura gris y el recuadro dashed `Agregar` de 96x96; no se abre ningún selector de archivos. | pass | Two 96x96 `rounded-[14px]` boxes; gray `#F4ECE1` thumbnail with `#ECE0D0` border; `#F4ECE1` `#DBCDBA` `1.5px dashed` `Agregar` `#B0A290`, gap 12; inert `<div>`s; no `<input type="file">`; no `onclick`; no `cursor-pointer`; real click on `Agregar`; no `filechooser` event; reference lines 52-56 | none |
| `Cancelar`, `Publicar`, clic en el backdrop y Escape cierran el modal; la URL no cambia y el foco vuelve al disparador. | pass | Real tests for all four; `dialog.close()`; backdrop `event.target === dialogRef.current`; native Escape `cancel` + `close`; `onClose`; `page.url()` unchanged; `triggerRef.focus()`; focus checks for sidebar + composer; mobile drawer `onNavigate` + `restoreFocus` fallback `button[aria-label="Abrir menú"]`; no X | none |
| Con el modal abierto el `body` no scrollea; al cerrar se restaura su `overflow` original. | pass | `document.body.style.overflow` original `""`; while open `hidden`; after `Cancelar`, `Publicar`, backdrop, Escape restored `""`; effect saves `previousOverflow` + restores on `isOpen` cleanup; body `scrollTo` cannot scroll while modal | none |
| A 390x844 la tarjeta mide 342px (24px laterales), scrollea internamente si no entra y no genera overflow horizontal. | pass | `width: calc(100vw - 48px)`; measured `dialog`/card `342`; `x=24`; `right` margin `24`; `max-height: calc(100dvh - 80px)`; measured max `764px`; `scrollHeight > clientHeight`; `card.scrollTop` scrolls; `overflow-y-auto`; `scrollWidth <= clientWidth`; `document.documentElement.scrollWidth <= innerWidth`; `body.scrollWidth <= innerWidth`; `noHorizontalOverflow`; `w-[calc(100vw_-_48px)]`; `max-h-[calc(100dvh_-_80px)]` | none |
| El composer del feed y el CTA del sidebar conservan sus métricas, colores y tipografías actuales al pasar de `<a>` a `<button>`; solo se agrega `cursor: pointer`. | pass | `components/sidebar.tsx` `Nueva publicación` `<button type="button">` same classes + `cursor-pointer`; `onNavigate?.(); openNewPostModal();`; drawer `onNavigate=closeDrawer`; `components/post-composer.tsx` `"use client"` `<button type="button">` same classes + `cursor-pointer text-left`; `app/page.tsx` renders `<PostComposer />`; Playwright cloned `<a href="#">` vs `<button type="button">` probes with same classes; identical rendered padding/border/radius/shadow/color/background/fonts/gap + `cursor-pointer`; no other redesign | none |
| `app/page.tsx` sigue siendo un server component y no se agregan rutas nuevas; `/kids/sofia-mendez` sigue devolviendo 404. | pass | No `"use client"` in `app/page.tsx`; only `<PostComposer />` replacement; `app/layout.tsx` no `"use client"`, `<NewPostModalProvider>{children}</NewPostModalProvider>`; build routes unchanged; HTTP `/kids/sofia-mendez` status 404; HTTP `/crear-publicacion` status 404; `/kids/sofia-mendez` checked | none |
| No hay cambios en `app/kids/data.ts`, `app/globals.css`, `next.config.ts`, `package.json` ni `referencias/`. | pass | `git diff HEAD -- app/kids/data.ts app/globals.css next.config.ts package.json package-lock.json proxy.ts referencias app/kids proxy` empty; `git diff HEAD` shows only this spec; `app/kids/data.ts` untouched; no dependencies added; no `.env*` changes by verifier; no `.gitignore` leftover; generated `.env.template` removed; `opencode.json` restored; harness-added AGENTS/OpenCode changes reverted where identified | none |
| Los identificadores nuevos están en inglés y todo el texto visible en español. | pass | `NewPostModalProvider`, `useNewPostModal`, `openNewPostModal`, `isOpen`, `selectedKidIds`, `description`, `toggleKid`, `clearSelection`, `INITIAL_DESCRIPTION`, `POST_TYPES`, `PostComposer`; visible `Cancelar`, `Nueva publicación`, `Publicar`, `PARA`, `TIPO`, `DESCRIPCIÓN`, `FOTOS`, `Toda la sala`, `Agregar`, type names in Spanish; `Compartí un momento…`; `Contá cómo le fue hoy…`; existing accents preserved; visible wording in spec/reference Spanish; internal `Editar` untouched | none |
| Existen capturas en `.playwright-mcp/spec-05/` para 1440x900 y 390x844 con el modal abierto y cerrado. | pass | `desktop-1440x900-closed.png`, `desktop-1440x900-open.png`, `mobile-390x844-closed.png`, `mobile-390x844-open.png`; freshly opened clean state; `document.fonts.ready`; saved `reference-1440x900.png`; viewport checks; `.playwright-mcp/` gitignored | none |
| `Editar` links siguen con `href="#"`; no abren el modal ni precargan datos. | pass (scope check) | `app/page.tsx` `Editar` `<a href="#">`; `git diff` no change; Playwright `Editar` `href` list `["#","#","#"]`; real click does not open `new-post-modal`; no prefill props | none |
| `FOTOS` + `TIPO` + `PARA` inertness checks. | pass (scope check) | No `onClick`, no form submission, no state for `POST_TYPES`, no file APIs; `FOTOS` inert `<div>`s; `POST_TYPES` renders only; `Toda la sala` only `clearSelection`; `Toda la sala` `aria-pressed={false}`; no checkbox | none |

### Fixes applied

- none in app code; `components/new-post-modal.tsx`, `components/post-composer.tsx`, `components/sidebar.tsx`, `app/page.tsx`, `app/layout.tsx`, `app/kids/data.ts`, `app/globals.css`, `package.json`, `next.config.ts`, `proxy.ts`, `referencias/` required no corrections because current implementation already satisfied the spec.
- `specs/05-crear-publicacion-modal.md`: checked all acceptance checks; added this `## Verification report`.
- Environment cleanup performed: reverted harness-added `.gitignore` `!.env.template`, removed generated `.env.template`, restored `opencode.json`, removed no user files.

### Blocked

- `@spec-verifier` subagent could not run due insufficient credits; verification performed in parent session.
- Model has no image/vision input; PNG screenshots were generated and checked as artifacts, with objective rendered numeric checks (`getBoundingClientRect`, computed styles, scroll geometry, rendered reference numeric extraction) substituted for pixel-level visual review. No acceptance criterion left unverified; no acceptance criterion left blocked.
- Baseline `npm run lint` was not used; required `npx eslint app components` passes except pre-existing `@next/next/no-page-custom-font`; `referencias/pantallas/support.js` baseline lint failures untouched.
