# SPEC 04 — Modal «Vincular padre» en el perfil del niño

> **Status:** Aprobado
> **Depends on:** SPEC 02
> **Date:** 2026-11-30
> **Objective:** Abrir `vincular-padre.dc.html` como modal superpuesto al hacer clic en «Vincular otro padre» de `/kids/mateo-fernandez`, sin crear rutas nuevas ni mutar datos.

## Scope

**In:**

- Crear `app/kids/[id]/link-parent-modal.tsx` (`"use client"`) con el botón disparador y un `<dialog>` nativo abierto con `showModal()`.
- Reemplazar en `app/kids/[id]/page.tsx` el `<a href="#">` de «Vincular otro padre» (líneas 195-213) por ese componente, conservando exactamente el markup y las clases actuales del disparador.
- Reproducir dentro del diálogo la tarjeta de `vincular-padre.dc.html`: cabecera «Vincular padre» + «a Mateo Fernández» y botón X; banner informativo azul; campos NOMBRE DEL PADRE/MADRE y EMAIL; pills de parentesco; recuadro «CÓDIGO DE INVITACIÓN» con `7K4P9`; CTA «Enviar invitación».
- `kidName` llega como prop desde `kidProfile.name`; el subtítulo se arma en el componente, no se duplica el nombre.
- Formulario estático: inputs sin `value` ni `onChange`, con los placeholders `Ej. Diego Fernández` y `correo@ejemplo.com`; sin `required`, sin validación ni envío.
- Pills decorativas: «Mamá» con el estilo activo de la referencia (`#CCD8F4` / borde `#9FB8EC` / texto `#4E72C8`), «Papá» y «Tutor/a» neutras. `type="button"`, sin estado.
- Cierre por X, clic en el backdrop, tecla Escape y «Enviar invitación».
- Backdrop con `rgba(63,54,46,.45)`; tarjeta centrada con `max-width: 480px`, `#FBF4EC`, borde `#ECE0D0`, radio `24px` y la sombra de la referencia.
- Bloqueo del scroll del documento mientras el diálogo está abierto y restauración del foco al disparador al cerrar (comportamiento nativo de `<dialog>`).
- En móvil: padding lateral de `24px`, `max-height` con scroll interno de la tarjeta y sin overflow horizontal.
- Metadata, rutas y datos existentes sin cambios; `data.ts` no se modifica.
- Verificar con `npm run build`, `npx eslint app components`, `npx tsc --noEmit` y capturas en `.playwright-mcp/spec-04/` a 1440x900 y 390x844 (abierto y cerrado).

**Out of scope (for future specs):**

- Ruta propia `/kids/[id]/vincular-padre` o página independiente.
- Estado controlado, validación, mensajes de error, generación real del código ni envío de correo.
- Agregar un padre PENDIENTE a «PADRES VINCULADOS» o cualquier persistencia/backend.
- Cambios en `app/kids/data.ts`, `app/globals.css`, `app/layout.tsx`, `next.config.ts`, `package.json`, `proxy.ts` ni `referencias/`.
- Dependencias npm nuevas (Radix, Headless UI, `focus-trap`, etc.).
- Rediseño del perfil o del disparador más allá de pasar de `<a>` a `<button>`.

## Data model

No introduce estructuras nuevas. El componente recibe:

```ts
type LinkParentModalProps = { kidName: string };
```

Constantes locales al componente: `INVITATION_CODE = "7K4P9"` y la lista de parentescos (`Mamá`, `Papá`, `Tutor/a`). El contenido visible se escribe literalmente en JSX, igual que en SPEC 02 y 03.

## Implementation plan

1. Crear `app/kids/[id]/link-parent-modal.tsx` con `"use client"`, un `<button>` que replica el markup del disparador actual, un `<dialog>` siempre montado y la lógica `showModal()` / `close()` con refs y `useState`. Comprobar que abre y cierra antes de maquetar el contenido.
2. Completar la tarjeta interna con cabecera, banner, campos, pills, código y CTA usando valores arbitrarios exactos; comparar textos, colores, paddings, radios y sombra contra `vincular-padre.dc.html`.
3. Pasar `kidName={kidProfile.name}` desde `app/kids/[id]/page.tsx` y verificar el subtítulo «a Mateo Fernández».
4. Estilizar `backdrop:bg-[rgba(63,54,46,0.45)]`, resetear estilos UA del `<dialog>` (`p-0`, `border-0`, `bg-transparent`), bloquear el scroll del `body` y agregar `max-h`/`overflow-y-auto` para 390x844.
5. Ejecutar build, eslint y typecheck; capturar 1440x900 y 390x844 con el modal abierto y cerrado en `.playwright-mcp/spec-04/` y documentar la evidencia.

## Acceptance criteria

- [x] `npm run build` compila sin errores.
- [x] `npx eslint app components` y `npx tsc --noEmit` pasan, con el warning preexistente `@next/next/no-page-custom-font` como única excepción.
- [x] En `/kids/mateo-fernandez`, «Vincular otro padre» conserva posición, tamaño y colores actuales y abre el modal al hacer clic.
- [x] El contenido del modal coincide con `vincular-padre.dc.html`: cabecera, banner, etiquetas, placeholders, pills, recuadro del código y CTA.
- [x] El subtítulo del modal es «a Mateo Fernández» y proviene de `kidProfile.name`.
- [x] «Mamá» aparece con el estilo activo y «Papá» / «Tutor/a» neutros; hacer clic en ellas no cambia el estado.
- [x] El código `7K4P9`, su `letter-spacing` y el texto «Vence en 7 días» coinciden con la referencia.
- [x] El modal se cierra con la X, con clic en el backdrop, con Escape y con «Enviar invitación».
- [x] Al cerrar, la URL sigue siendo `/kids/mateo-fernandez` y «PADRES VINCULADOS» sigue mostrando solo a Lucía y Diego.
- [x] Con el modal abierto el fondo no es interactuable, el backdrop es visible y el `body` no scrollea.
- [x] A 390x844 la tarjeta respeta 24px laterales, scrollea internamente si no entra y no genera overflow horizontal.
- [x] Al abrir, el foco entra al diálogo; al cerrar con Escape vuelve al disparador.
- [x] `/kids` y `/kids/mateo-fernandez` siguen funcionando y `/kids/sofia-mendez` sigue devolviendo 404.
- [x] No hay archivos de ruta nuevos ni cambios en `data.ts`, `globals.css`, `layout.tsx`, `next.config.ts`, `package.json` ni `referencias/`.
- [x] Los identificadores nuevos están en inglés y todo el texto visible en español.
- [x] Existen capturas en `.playwright-mcp/spec-04/` para 1440x900 y 390x844 con el modal abierto.

## Decisions

- **Sí:** `<dialog>` nativo con `showModal()`. Da foco atrapado, fondo inerte, `::backdrop` y Escape sin dependencias; un overlay `<div>` obligaría a implementar todo eso a mano.
- **Sí:** componente cliente colocado junto a la ruta (`app/kids/[id]/link-parent-modal.tsx`). La página sigue siendo server component y no se toca `data.ts`.
- **Sí:** el disparador pasa de `<a href="#">` a `<button type="button">` con las mismas clases, porque ahora ejecuta una acción y no navega.
- **Sí:** formulario estático y pills decorativas, como en SPEC 02 y 03. El usuario eligió réplica fiel sin validación.
- **Sí:** cierre por X, backdrop, Escape y CTA. El usuario lo eligió; el Escape lo aporta el diálogo nativo.
- **Sí:** «Mamá» activa por defecto aunque el ejemplo sea Diego. El usuario eligió copiar la referencia literalmente.
- **Sí:** backdrop `rgba(63,54,46,.45)`. No está en la referencia (que es una página, no un modal); se elige un tono cálido derivado de `#3F362E`.
- **Sí:** bloqueo del scroll del `body` mientras está abierto. `<dialog>` no lo hace por sí solo y sin eso el fondo se desplaza.
- **No:** agregar el padre a la lista o persistir la invitación. El usuario eligió que el CTA solo cierre.
- **No:** ruta propia, validación, envío de correo ni dependencias nuevas. Cada una merece su propio spec.

## Risks

| Risk | Mitigation |
| --- | --- |
| Los estilos UA de `<dialog>` (padding, borde, ancho) desplazan la tarjeta. | Resetear con `p-0 border-0 bg-transparent` y fijar `max-w-[480px]`; comparar geometría contra la referencia. |
| La tarjeta de la referencia vive en el flujo de la página, no en un overlay. | Comparar solo el nodo de la tarjeta (textos, paddings, radios, colores, sombra) y documentar el backdrop como diferencia intencional. |
| A 390x844 el contenido no entra en el viewport. | `max-h-[calc(100dvh-80px)]` + `overflow-y-auto` en la tarjeta y padding lateral de 24px. |
| El backdrop puede estilarse distinto según el navegador. | Usar la variante `backdrop:` de Tailwind v4 y verificar en Chromium con Playwright. |
| Escape puede no disparar el cierre si se maneja solo con `keydown`. | Apoyarse en el evento nativo `cancel`/`close` del `<dialog>` y sincronizar el estado de React ahí. |
| Google Fonts requiere red en la revisión visual. | Reutilizar los `<link>` de `app/layout.tsx` y esperar `document.fonts.ready` antes de capturar. |

## What is **not** in this spec

- Ruta o página independiente para vincular padres.
- Validación, envío, generación de códigos, persistencia o backend.
- Mutaciones de la lista de padres vinculados.
- Cambios globales de estilos, configuración, dependencias o referencias.
- Rediseño del perfil del niño.

Cada uno de esos puntos, si se implementa, va en su propia spec.

## Verification report

**Fecha:** 2026-11-30 · **Entorno:** Windows, Next.js 16.4.6 con build de producción (`next start`), Chromium headless vía Playwright 1.66 a 1440x900 y 390x844.

### Comandos

| Comando | Resultado |
| --- | --- |
| `npm run build` | ✅ Compila y genera 9 páginas; `/kids/[id]` (PPR) y `/kids/mateo-fernandez` presentes; TypeScript en verde. |
| `npx eslint app components` | ✅ 0 errores y 1 warning preexistente: `@next/next/no-page-custom-font` en `app/layout.tsx:16`. |
| `npx tsc --noEmit` | ✅ Sin errores. |
| `git diff 5586383..HEAD` | ✅ Solo `app/kids/[id]/link-parent-modal.tsx`, `app/kids/[id]/page.tsx` y este spec; sin rutas nuevas ni cambios en `data.ts`, `globals.css`, `layout.tsx`, `next.config.ts`, `package.json` ni `referencias/`. |

### Evidencia funcional (Playwright)

- **Disparador:** comparación A/B contra el `<a class="flex items-center gap-[12px] pt-[8px]">` original: mismas métricas (262x48 dentro de la tarjeta de 300px, icono 40x40, `gap` 12px, `padding-top` 8px, borde 0, fondo transparente, `cursor: pointer`, texto 14.5px/800 `#C5503A`). Solo cambia a `<button type="button">` con resets de estilos UA.
- **Apertura:** `dialog.open === true`, `dialog.matches(':modal')` y foco en «Cerrar» dentro del diálogo. Fondo no interactuable: `document.elementFromPoint(200, 500)` devuelve `DIALOG`; la rueda sobre el backdrop no mueve `window.scrollY` ni `main.scrollTop`.
- **Scroll lock:** `body` con `overflow: hidden` mientras está abierto; se restaura a los 1–2 ms de cerrar por Escape, X o CTA (el `body` queda sin `style`) y se vuelve a bloquear al reabrir.
- **Cierres:** X (`aria-label` «Cerrar»), clic en el backdrop (sobre «Volver a Niños»), Escape y «Enviar invitación» cierran el diálogo sin navegar; la URL sigue en `/kids/mateo-fernandez`. Tras Escape el foco vuelve al disparador.
- **Foco atrapado:** el tabulador recorre «Cerrar» → inputs → «Mamá» → «Papá» → «Tutor/a» → «Enviar invitación» y vuelve a empezar; nunca alcanza enlaces del fondo.
- **Contenido:** título «Vincular padre», subtítulo «a Mateo Fernández» (desde `kidProfile.name`), banner, etiquetas, `placeholder` `Ej. Diego Fernández` / `correo@ejemplo.com`, pills con «Mamá» activa (`#CCD8F4` / `#9FB8EC` / `#4E72C8`), código `7K4P9` (Fredoka 34px, `letter-spacing: 7px`, `#8A7234`) y «Vence en 7 días». Hacer clic en «Papá» no altera estilos ni estado. Inputs vacíos, sin `required`.
- **Estilos vs. referencia:** las 70 comprobaciones de `getComputedStyle` sobre cabecera, banner, labels, inputs, pills, recuadro y CTA coinciden: cabecera 20px 26px con borde `#ECE0D0`, banner `#E3ECFB`/radio 14px/13px 16px, labels 12px/800/0.7px `#94887B`, inputs radio 14px/borde `#EADFD0`/placeholder `#B6A99B`, pills radio 999px/padding 11px, recuadro `#FBF1D6` con borde dashed `#E6D08A`, tarjeta `max-width` 480px `#FBF4EC` radio 24px y sombra `0 20px 50px -24px rgba(63,54,46,.35)`. El CTA conserva `padding: 14px`, radio 14px, gradiente `#F4977E → #EE8164`, 15.5px/800 y su sombra. Backdrop `rgba(63, 54, 46, 0.45)`. (Chromium a DPR 1 reporta `1.5px` como `1px` en `getComputedStyle`; se confirmó con un nodo de prueba con `border: 1.5px`.)
- **Datos intactos:** «PADRES VINCULADOS» sigue con Lucía Fernández (ACTIVA) y Diego Fernández (PENDIENTE); no se agrega nadie. Rutas: `/kids` 200, `/kids/mateo-fernandez` 200, `/kids/sofia-mendez` 404.
- **Móvil 390x844:** diálogo y tarjeta de 342px con 24px a cada lado (`x=24`, `right=24`) y `max-height: 764px`; `scrollWidth === clientWidth === 390` (sin overflow horizontal). A 390x600 el contenido excede la tarjeta (`scrollHeight 695` > `clientHeight 518`), `overflow-y: auto` y `scrollTop` llega a 120 → scroll interno correcto.
- **Alcance:** identificadores nuevos en inglés (`kidName`, `isOpen`, `openModal`, `closeModal`, `INVITATION_CODE`, `RELATIONSHIPS`, `handleDialogClick`) y texto visible en español. `link-parent-modal.tsx` es un componente cliente, no una ruta.

### Capturas

- `.playwright-mcp/spec-04/desktop-1440x900-closed.png`
- `.playwright-mcp/spec-04/desktop-1440x900-open.png`
- `.playwright-mcp/spec-04/mobile-390x844-closed.png`
- `.playwright-mcp/spec-04/mobile-390x844-open.png`

Sin correcciones de código: los criterios se cumplían con la implementación actual (`app/kids/[id]/link-parent-modal.tsx` y el disparador en `app/kids/[id]/page.tsx`).
