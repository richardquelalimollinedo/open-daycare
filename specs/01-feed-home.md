# SPEC 01 — Home feed visual idéntico a la referencia

> **Status:** Implementado
> **Depends on:** Ninguna
> **Date:** 2026-11-28
> **Objective:** Replicar visualmente en `/` la pantalla `referencias/pantallas/feed.dc.html` usando clases de Tailwind, contenido estático y sin autenticación ni base de datos.

## Scope

**In:**

- Reemplazar el template inicial de `app/page.tsx` por el feed: sidebar de 248px, encabezado «Buenas, Caro», composer, separador «PUBLICADO HOY» y los tres posts de la referencia.
- Traducir los estilos inline de la referencia a clases de Tailwind con valores arbitrarios exactos (hex y px).
- Cargar Fredoka y Nunito en `app/layout.tsx` mediante los mismos `<link>` de Google Fonts de la referencia.
- Actualizar `metadata` a `OpenDayCare · Feed` con una descripción acorde.
- Reescribir la base de `app/globals.css` para que coincida con la referencia: `box-sizing: border-box`, body Nunito sobre `#F6ECDF`, color `#3F362E`, antialiasing, reset de `<a>` y scrollbar; eliminar el modo oscuro automático y la fuente Arial.
- Convertir el sidebar en un drawer con botón hamburguesa por debajo de 640px (`sm`), conservando sus estilos y contenido.
- Dejar todos los enlaces como `href="#"` para que no naveguen ni produzcan 404.
- Nombrar componentes, variables, funciones, tipos y archivos en inglés, siguiendo las reglas de código limpio de `AGENTS.md`; todo el texto visible se mantiene en español, idéntico al de la referencia.
- Verificar con `npm run build`, `npx eslint app` y capturas de Playwright a 1440x900 y 390x844 guardadas en `.playwright-mcp/`.

**Out of scope (for future specs):**

- Autenticación, login, sesión o cierre de sesión real.
- Base de datos, APIs, persistencia o estado global.
- Creación, edición, likes y comentarios funcionales.
- Rutas nuevas distintas de `/` (niños, avisos, cuenta, detalle, foto, login).
- Cambios en `referencias/` ni en archivos del design tool (`support.js`, `<x-dc>`, `<helmet>`).
- Breakpoints adicionales: entre 640px y escritorio el sidebar sigue fijo como en la referencia.
- Dependencias npm nuevas o cambios en `package.json`.

## Data model

Esta especificación no introduce estructuras de datos nuevas. El contenido se escribe literalmente en JSX, sin arrays ni constantes compartidas. Los textos visibles son los de la referencia, en español; cualquier identificador que se añada al código es inglés.

Contenido fijo tomado de la referencia:

- Encabezado: `GUARDERÍA · SALA SOLES`, `Buenas, Caro`, `12 niños · martes 17 jun`.
- Composer: avatar `C`, placeholder `Compartí un momento…`.
- Post 1: Mateo, `14:20 · publicado por vos`, badge `LOGRO`, `Para: familia de Mateo`, texto del orinal, 3 likes, 1 comentario, `Editar`.
- Post 2: Mateo, `09:40 · publicado por vos`, badge `ACTIVIDAD`, texto de témperas, bloque de foto «Foto · pintando con témperas», 5 likes, 2 comentarios, `Editar`.
- Post 3: `Anuncio general`, `07:50 · publicado por vos`, badge `ANUNCIO`, `Para: toda la sala`, texto del parque, 8 likes, 0 comentarios, `Editar`.
- Sidebar: marca `OpenDayCare` / `Sala Soles`, CTA `Nueva publicación`, nav `Feed`, `Niños`, `Avisos`, `Mi cuenta`, perfil `Caro Giménez` / `Maestra · Soles`.

## Implementation plan

1. En `app/layout.tsx`, quitar `Geist`/`Geist_Mono`, agregar los dos `<link>` de preconnect y el `<link>` de Google Fonts con la query exacta de la referencia, y cambiar `metadata` a `OpenDayCare · Feed`. Comprobar que `npm run build` sigue pasando.
2. En `app/globals.css`, mantener `@import "tailwindcss"` y reemplazar el contenido posterior por los estilos base literales de la referencia, colocados después del import para ganar sobre Tailwind preflight. Comprobar que el body renderiza sobre `#F6ECDF` con Nunito.
3. En `app/page.tsx`, construir el shell con el sidebar de escritorio y el `<main>` con `max-width: 760px`, usando clases Tailwind arbitrarias para cada color, medida, radio y sombra de la referencia. Comprobar que la ruta `/` carga sin el template inicial.
4. Completar `app/page.tsx` con el encabezado, el composer, el separador y los tres posts con sus badges, textos, contadores y avatar. Comprobar que los tres posts son visibles al hacer scroll dentro del `<main>`.
5. Extraer el sidebar a `components/sidebar.tsx` como componente cliente con `useState` para el drawer: en `sm` hacia abajo se oculta y un botón hamburguesa lo abre en overlay; en escritorio el markup y los estilos quedan idénticos al paso 3. Comprobar que `/` sigue renderizando el mismo sidebar en 1440px.
6. Ajustar los últimos valores arbitrarios y el orden de capas de CSS tras comparar la captura de 1440x900 con la referencia, y capturar también 390x844 para validar el drawer.

## Acceptance criteria

- [x] `npm run build` termina sin errores.
- [x] `npx eslint app` no reporta errores.
- [x] A 1440x900, la captura en `.playwright-mcp/` muestra el mismo fondo, tipografías, espaciados, colores y textos que `referencias/pantallas/feed.dc.html`.
- [x] El sidebar mide 248px, tiene fondo `#FFFDF9`, borde derecho `#ECE0D0`, `position: sticky`, `top: 0` y `height: 100vh`.
- [x] El área principal tiene `max-width: 760px`, padding `34px 40px 80px` y scroll propio con `height: 100vh`.
- [x] Fredoka (400/500/600/700) y Nunito (400/500/600/700/800 e itálica 400) se solicitan desde los `<link>` exactos de la referencia.
- [x] Aparecen los tres posts con sus badges `LOGRO`, `ACTIVIDAD` y `ANUNCIO`, y contadores `3/1`, `5/2` y `8/0`.
- [x] El bloque de foto del segundo post conserva el borde dashed, fondo `#F4ECE1`, altura 200px y el texto `Foto · pintando con témperas`.
- [x] El fondo es `#F6ECDF` y la fuente del body es Nunito incluso si el sistema está en modo oscuro.
- [x] Todos los `<a>` tienen `href="#"` y ninguno navega a otra ruta ni devuelve 404.
- [x] A 390x844 el sidebar no ocupa el layout, existe un botón hamburguesa y al pulsarlo se abre un drawer con el mismo contenido y estilos.
- [x] Todos los identificadores nuevos (componentes, variables, funciones, tipos y archivos) están en inglés y siguen las reglas de código limpio de `AGENTS.md`.
- [x] Todo el texto renderizado sigue en español y coincide con la referencia; no hay cadenas visibles en inglés.
- [x] No existen rutas nuevas, dependencias nuevas ni cambios en `referencias/`.

### Verification evidence (2026-11-28)

- `npm run build`: compila y prerenderiza `/` sin errores (Next.js 16.4.6).
- `npx eslint app components`: 0 errores. Queda 1 warning `@next/next/no-page-custom-font` en `app/layout.tsx`, esperado porque la spec exige los `<link>` de Google Fonts en el layout.
- `npx tsc --noEmit`: sin errores.
- Comparación DOM app vs. `referencias/pantallas/feed.dc.html` servida en limpio, 1440x900: 123 elementos, 0 diferencias en rectángulos (tolerancia 0.6px), texto, familia/tamaño/peso/line-height, color, fondo, padding, margen, borde, radio y sombra. Captura: `.playwright-mcp/feed-1440x900.png`.
- Sidebar: 248px, `#FFFDF9`, borde `1px #ECE0D0`, `position: sticky`, `top: 0`, 900px (100vh) a 1440x900.
- Main: contenedor interno de 760px con padding `34px 40px 80px`; `main` 100vh con `overflow-y: auto` (scrollHeight 1242 vs clientHeight 900).
- Fuentes: `<link>` idéntico a la referencia; `document.fonts.ready` carga Fredoka 600 y Nunito 400/600/700/800 (la hoja solicita todos los pesos).
- Badges `LOGRO`/`ACTIVIDAD`/`ANUNCIO` y contadores `3/1`, `5/2`, `8/0` presentes. Bloque de foto: `1.5px dashed #DBCDBA`, fondo `#F4ECE1`, alto 200px.
- `prefers-color-scheme: dark`: body sigue en `rgb(246, 236, 223)` y Nunito.
- 15 enlaces, todos con `href="#"`; build solo genera `/` y `/_not-found`.
- 390x844: `aside` en `display: none`, botón hamburguesa de 44px visible, sin overflow horizontal; drawer de 248px con marca, CTA, nav y perfil. Capturas: `.playwright-mcp/feed-390x844.png` y `.playwright-mcp/feed-390x844-drawer.png`.
- Correcciones aplicadas durante la verificación: `line-height: normal` en `body` (Tailwind preflight imponía 1.5 y desplazaba el layout 25px) y badges con `rounded-[999px]` en lugar de `rounded-full` para igualar el valor de la referencia.

## Decisions

- **Sí:** clases de Tailwind con valores arbitrarios (`bg-[#F6ECDF]`, `w-[248px]`, etc.). El usuario eligió Tailwind; los valores literales evitan alterar el diseño al crear una paleta semántica.
- **Sí:** estilos base en `app/globals.css` después de `@import "tailwindcss"`. Tailwind preflight podría sobrescribir `box-sizing`, fuentes o reset de anclas.
- **Sí:** `<link>` de Google Fonts en `layout.tsx`. El usuario eligió los links exactos de la referencia en lugar de `next/font/google`.
- **Sí:** `href="#"` en todos los enlaces. No hay pantallas de destino todavía y se evitan 404.
- **Sí:** posts y perfiles fijos en JSX. No hay base de datos ni estado que alimente el feed.
- **Sí:** metadata `OpenDayCare · Feed`. Se reemplaza el título genérico del template inicial.
- **Sí:** drawer hamburguesa por debajo de 640px, implementado en `components/sidebar.tsx` con estado local. El usuario pidió adaptación móvil sin reference; el escritorio se mantiene intacto.
- **Sí:** identificadores internos en inglés (`isDrawerOpen`, `Sidebar`, `PostBadge`), según la regla nueva de `AGENTS.md`. El código se lee de forma consistente sin tocar las cadenas visibles.
- **No:** traducir al inglés los textos de la interfaz. La referencia está en español y la fidelidad visual es el objetivo de esta spec.
- **No:** adaptación en `md` o `lg`. El usuario eligió el breakpoint `sm`.
- **No:** modo oscuro, dark media query ni fuente Arial. Cambiarían el resultado respecto a la referencia.
- **No:** autenticación, base de datos ni lógica de publicaciones. Pertenecen a specs futuras.

## Risks

| Risk | Mitigation |
| --- | --- |
| Tailwind preflight sobrescribe los estilos base de la referencia. | Colocar los estilos base después de `@import "tailwindcss"` y verificarlos en la captura de 1440x900. |
| La referencia depende de `support.js` y `<x-dc>` para renderizarse. | Comparar solo el contenido visible del feed a 1440x900; no copiar etiquetas del design tool. |
| Google Fonts requiere red durante la revisión visual. | Usar los mismos `<link>` de la referencia y revisar que `document.fonts` cargue antes de capturar. |
| El drawer móvil no tiene diseño de referencia. | Reutilizar literalmente colores, tipografías y elementos del sidebar de escritorio dentro del overlay. |

## What is **not** in this spec

- Login, sesión ni cierre de sesión.
- Base de datos, persistencia ni lectura/escritura de posts.
- Creación o edición real de publicaciones, likes ni comentarios.
- Rutas nuevas además de `/`.
- Cambios en `referencias/` ni en el design tool.
- Breakpoints distintos de `sm` ni modo oscuro.
- Textos visibles en inglés ni identificadores internos en español.

Cada uno de esos puntos, si se implementa, va en su propia spec.
