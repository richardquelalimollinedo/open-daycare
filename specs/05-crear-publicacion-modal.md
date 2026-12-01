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

- [ ] `npm run build` compila sin errores.
- [ ] `npx eslint app components` y `npx tsc --noEmit` pasan, con el warning preexistente `@next/next/no-page-custom-font` como única excepción.
- [ ] Hacer clic en «Nueva publicación» del sidebar abre el diálogo en `/`, `/kids` y `/kids/mateo-fernandez`; hacer clic en «Compartí un momento…» lo abre en `/`.
- [ ] Con el modal abierto, `dialog.open === true` y `dialog.matches(':modal')`; el fondo no es interactuable.
- [ ] La cabecera muestra `Cancelar`, `Nueva publicación` y `Publicar`, sin botón X, con los colores y tamaños de la referencia.
- [ ] La tarjeta mide como máximo 580px, tiene fondo `#FBF4EC`, borde `1px #ECE0D0`, radio 24px y la sombra de la referencia.
- [ ] `PARA` muestra 8 pills (Mateo, Sofía, Benjamín, Valentina, Tomás, Emma, Lucas y Olivia) más `Toda la sala`, con inicial y colores de avatar de `app/kids/data.ts`.
- [ ] Al abrir el modal no hay ningún niño seleccionado y `Toda la sala` está neutra.
- [ ] Se pueden marcar varios niños a la vez; cada pill seleccionada usa borde y fondo `#3F362E` con texto blanco; volver a pulsarla la desmarca.
- [ ] Pulsar `Toda la sala` deja `selectedKidIds` vacío y desmarca todos los niños; la pill permanece neutra y no adquiere estilo activo.
- [ ] Cerrar y volver a abrir reinicia la selección a vacía y la descripción a `INITIAL_DESCRIPTION`.
- [ ] `TIPO` muestra los 7 chips con los colores exactos de la referencia y hacer clic en ellos no cambia ningún estado.
- [ ] `DESCRIPCIÓN` es un textarea editable con el texto inicial de la referencia y el placeholder `Contá cómo le fue hoy…`.
- [ ] `FOTOS` muestra la miniatura gris y el recuadro dashed `Agregar` de 96x96; no se abre ningún selector de archivos.
- [ ] `Cancelar`, `Publicar`, clic en el backdrop y Escape cierran el modal; la URL no cambia y el foco vuelve al disparador.
- [ ] Con el modal abierto el `body` no scrollea; al cerrar se restaura su `overflow` original.
- [ ] A 390x844 la tarjeta mide 342px (24px laterales), scrollea internamente si no entra y no genera overflow horizontal.
- [ ] El composer del feed y el CTA del sidebar conservan sus métricas, colores y tipografías actuales al pasar de `<a>` a `<button>`; solo se agrega `cursor: pointer`.
- [ ] `app/page.tsx` sigue siendo un server component y no se agregan rutas nuevas; `/kids/sofia-mendez` sigue devolviendo 404.
- [ ] No hay cambios en `app/kids/data.ts`, `app/globals.css`, `next.config.ts`, `package.json` ni `referencias/`.
- [ ] Los identificadores nuevos están en inglés y todo el texto visible en español.
- [ ] Existen capturas en `.playwright-mcp/spec-05/` para 1440x900 y 390x844 con el modal abierto y cerrado.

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
