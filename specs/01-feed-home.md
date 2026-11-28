# SPEC 01 — Home feed visual idéntico a la referencia

> **Status:** Aprobado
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

- [ ] `npm run build` termina sin errores.
- [ ] `npx eslint app` no reporta errores.
- [ ] A 1440x900, la captura en `.playwright-mcp/` muestra el mismo fondo, tipografías, espaciados, colores y textos que `referencias/pantallas/feed.dc.html`.
- [ ] El sidebar mide 248px, tiene fondo `#FFFDF9`, borde derecho `#ECE0D0`, `position: sticky`, `top: 0` y `height: 100vh`.
- [ ] El área principal tiene `max-width: 760px`, padding `34px 40px 80px` y scroll propio con `height: 100vh`.
- [ ] Fredoka (400/500/600/700) y Nunito (400/500/600/700/800 e itálica 400) se solicitan desde los `<link>` exactos de la referencia.
- [ ] Aparecen los tres posts con sus badges `LOGRO`, `ACTIVIDAD` y `ANUNCIO`, y contadores `3/1`, `5/2` y `8/0`.
- [ ] El bloque de foto del segundo post conserva el borde dashed, fondo `#F4ECE1`, altura 200px y el texto `Foto · pintando con témperas`.
- [ ] El fondo es `#F6ECDF` y la fuente del body es Nunito incluso si el sistema está en modo oscuro.
- [ ] Todos los `<a>` tienen `href="#"` y ninguno navega a otra ruta ni devuelve 404.
- [ ] A 390x844 el sidebar no ocupa el layout, existe un botón hamburguesa y al pulsarlo se abre un drawer con el mismo contenido y estilos.
- [ ] Todos los identificadores nuevos (componentes, variables, funciones, tipos y archivos) están en inglés y siguen las reglas de código limpio de `AGENTS.md`.
- [ ] Todo el texto renderizado sigue en español y coincide con la referencia; no hay cadenas visibles en inglés.
- [ ] No existen rutas nuevas, dependencias nuevas ni cambios en `referencias/`.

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
