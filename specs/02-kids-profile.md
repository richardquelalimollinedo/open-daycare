# SPEC 02 — Listado de niños y perfil estático en `/kids`

> **Status:** Implementado
> **Depends on:** SPEC 01
> **Date:** 2026-11-29
> **Objective:** Replicar visualmente `referencias/pantallas/ninos.dc.html` en `/kids` y `referencias/pantallas/perfil-nino.dc.html` en `/kids/[id]` con datos estáticos, búsqueda local y sin backend.

## Scope

**In:**

- Crear `app/kids/data.ts` con los 8 niños del listado y el perfil de Mateo como datos tipados.
- Crear `app/kids/page.tsx` (servidor) con el shell de la pantalla: sidebar, encabezado «GESTIÓN / Niños», botón «Agregar niño» inerte y contenedor principal de 880px.
- Crear `app/kids/kids-list.tsx` (cliente) con el input «Buscar niño…», el grid de 2 columnas, las 8 tarjetas y el estado vacío «Sin resultados».
- Crear `app/kids/[id]/page.tsx` (servidor) con `generateStaticParams` para un único slug, validación del id con `notFound()` y el markup exacto del perfil de la referencia.
- Todas las tarjetas enlazan a `/kids/mateo-fernandez`. Cualquier otro id devuelve 404.
- Hacer que el sidebar tenga navegación real: Feed → `/`, Niños → `/kids`, con el item activo calculado con `usePathname()`; Niños también queda activo en `/kids/[id]`. Avisos, Mi cuenta, marca, CTA y logout permanecen con `href="#"`.
- Mover los títulos a metadata por página: `/` mantiene «OpenDayCare · Feed», `/kids` usa «OpenDayCare · Niños» y el detalle «OpenDayCare · Mateo Fernández». El layout queda con un título genérico.
- Traducir los estilos inline a clases de Tailwind con valores arbitrarios exactos, sin cambiar breakpoints: el drawer de `sm` de SPEC 01 se hereda, pero el grid y los paddings se mantienen como en la referencia.
- Verificar con `npm run build`, `npx eslint app components`, `npx tsc --noEmit` y capturas de Playwright en `.playwright-mcp/spec-02/`.

**Out of scope (for future specs):**

- Base de datos, APIs, backend, persistencia o estado global.
- Fichas propias para los otros 7 niños: solo existe Mateo.
- Crear o editar niños, resumen del día, vincular padres, avisos, cuenta, login ni logout reales.
- Adaptación móvil nueva: no se cambia el grid de 2 columnas ni el padding de 40px.
- Cambios en `app/globals.css`, `next.config.ts`, `package.json` ni `referencias/`.
- Dependencias npm nuevas.

## Data model

```ts
export type KidBadge = {
  label: "MANÍ" | "VINCULAR" | "LACTOSA";
  bg: string;
  color: string;
};

export type Kid = {
  id: string;
  name: string;
  initials: string;
  avatarBg: string;
  avatarColor: string;
  detail: string;
  badge?: KidBadge;
};

export type LinkedParent = {
  initials: string;
  name: string;
  detail: string;
  badgeLabel: "ACTIVA" | "PENDIENTE";
  badgeBg: string;
  badgeColor: string;
};

export type KidProfile = {
  name: string;
  initials: string;
  age: number;
  avatarBg: string;
  avatarColor: string;
  birthDate: string;
  room: string;
  entryDate: string;
  allergiesNote: string;
  parents: LinkedParent[];
};

export const profileSlug = "mateo-fernandez";
export const kids: Kid[] = [ /* 8 registros */ ];
export const kidProfile: KidProfile = { /* datos de Mateo */ };
```

Contenido fijo del listado: Mateo Fernández (3 años, 2 padres, MANÍ), Sofía Méndez (2 años, 1 padre, chevron), Benjamín Ruiz (3 años, 2 padres, chevron), Valentina Soto (2 años, sin padres, VINCULAR), Tomás Díaz (3 años, 1 padre, LACTOSA), Emma Castro (2 años, 1 padre, chevron), Lucas Romero (3 años, 1 padre, chevron) y Olivia Vega (2 años, 1 padre, chevron).

Perfil de Mateo: `3 años · Sala Soles`, `Alergia al maní. Evitar frutos secos. Lleva inhalador en la mochila.`, `12 mar 2022`, `Soles`, `feb 2025`; padres Lucía Fernández (`Mamá · activa`, ACTIVA) y Diego Fernández (`Papá · invitación enviada`, PENDIENTE).

## Implementation plan

1. Crear `app/kids/data.ts` con los tipos, los 8 niños y el perfil de Mateo. Comprobar `npx tsc --noEmit`.
2. Crear `app/kids/page.tsx` con el shell de `/kids` y su metadata; comprobar que la ruta carga sin template inicial.
3. Crear `app/kids/kids-list.tsx` como componente cliente, montarlo en la página y comprobar que el filtro por nombre funciona y que las 8 tarjetas enlazan a `/kids/mateo-fernandez`.
4. Crear `app/kids/[id]/page.tsx` con `generateStaticParams` para `mateo-fernandez`, `params` tipado con `PageProps<"/kids/[id]">`, `notFound()` para otros ids y el markup de perfil. Comprobar que el build prerenderiza esa ruta y que otro slug da 404.
5. Actualizar `components/sidebar.tsx` con `usePathname()` para los enlaces y el estado activo; comprobar los tres estados en `/`, `/kids` y el detalle.
6. Ajustar metadata en `app/layout.tsx` y `app/page.tsx`, comparar capturas de `/kids` y `/kids/mateo-fernandez` contra sus referencias y ejecutar las verificaciones finales.

## Acceptance criteria

- [x] `npm run build` compila sin errores.
- [x] `npx eslint app components` y `npx tsc --noEmit` pasan.
- [x] `/kids` renderiza a 1440x900 con el mismo fondo, tipografías, espaciados y textos que `ninos.dc.html`.
- [x] `/kids/mateo-fernandez` renderiza a 1440x900 con los mismos estilos y textos que `perfil-nino.dc.html`.
- [x] Las 8 tarjetas están presentes con sus colores de avatar, edades, cantidad de padres y badges `MANÍ`, `VINCULAR` y `LACTOSA`.
- [x] Escribir «Sof» en el buscador deja únicamente a Sofía Méndez; escribir texto sin coincidencias muestra «Sin resultados».
- [x] Hacer clic en cualquier tarjeta navega a `/kids/mateo-fernandez`.
- [x] `/kids/sofia-mendez` y cualquier otro id devuelven 404.
- [x] El sidebar muestra Niños activo en `/kids` y en `/kids/mateo-fernandez`, y Feed activo en `/`.
- [x] En `/` y en las rutas nuevas, «Volver a Niños» lleva a `/kids`.
- [x] Los títulos de las tres rutas son los definidos en la sección Scope.
- [x] El grid sigue siendo de 2 columnas y el padding de 40px a 390x844, sin breakpoints nuevos.
- [x] El drawer hamburguesa de SPEC 01 sigue funcionando en las dos rutas nuevas.
- [x] «Agregar niño», «Editar», «Resumen del día», «Vincular otro padre» y los items inertes del sidebar usan `href="#"`.
- [x] Todos los identificadores nuevos están en inglés y todo el texto visible en español.

## Decisions

- **Sí:** un único módulo tipado en `app/kids/data.ts`. El usuario eligió una sola fuente de datos, pero también que todo viviera dentro de `app/kids/`: se descarta `lib/kids.ts` y se coloca el módulo junto a las rutas.
- **Sí:** todas las tarjetas enlazan a `/kids/mateo-fernandez` y solo ese slug existe. Coincide con la decisión del usuario de que todas abran la ficha de Mateo.
- **Sí:** `notFound()` para ids desconocidos en lugar de `dynamicParams = false`. La documentación fijada de Next.js 16.4.6 indica que `dynamicParams` no está disponible con `cacheComponents`, habilitado en este repo.
- **Sí:** búsqueda local con `useState` en un componente cliente. No requiere backend y el usuario la eligió funcional.
- **Sí:** navegación real y activa en el sidebar. Sin ella, `/kids` no sería alcanzable desde la interfaz.
- **Sí:** metadata por página. El título «OpenDayCare · Feed» del layout dejaría mal nombradas las rutas nuevas.
- **No:** fichas con datos propios para los otros 7 niños. El usuario eligió explícitamente reutilizar la ficha de Mateo.
- **No:** adaptación responsive nueva. El usuario eligió mantener la referencia literal; el único comportamiento móvil es el drawer heredado de SPEC 01.
- **No:** crear rutas para las pantallas referenciadas por los botones. Cada una pertenece a su propia spec.
- **No:** `next/font/google`, paleta semántica ni cambios en globals.css. Se mantiene el enfoque visual de SPEC 01.

## Risks

| Risk | Mitigation |
| --- | --- |
| Con `cacheComponents`, un id no generado podría renderizarse bajo demanda. | Validar el id en la página con `notFound()` y verificar el 404 con Playwright. |
| El grid de 2 columnas y el padding de 40px quedan estrechos a 390px. | Decisión aceptada del usuario: priorizar fidelidad a la referencia; verificar que no haya overflow horizontal. |
| La comparación DOM con la referencia differirá en los `href`. | Comparar solo rectángulos, texto, tipografía, colores, paddings, márgenes, bordes, radios y sombras; documentar los `href` como diferencias intencionales. |
| Google Fonts requiere red durante la revisión visual. | Reutilizar los `<link>` exactos de SPEC 01 y esperar `document.fonts.ready` antes de capturar. |

## What is **not** in this spec

- Base de datos, backend ni persistencia.
- Fichas propias para los 7 niños restantes.
- Pantallas de agregar/editar niños, resumen del día, vincular padres, avisos, cuenta ni login.
- Breakpoints nuevos ni cambios en estilos globales.
- Dependencias nuevas ni modificaciones en `referencias/`.

Cada uno de esos puntos, si se implementa, va en su propia spec.

## Verification report

**Fecha:** 2026-11-29  
**Rama:** `spec-02-kids-profile`  
**Estado del spec:** no modificado (`Aprobado`).

### Comandos

| Comando | Resultado |
| --- | --- |
| `npm run build` | OK. Compila con Turbopack; `○ /kids/mateo-fernandez` prerenderizado y `◐ /kids/[id]` como Partial Prerender. Tras la corrección del 404 también aparece `ƒ Proxy (Middleware)`. |
| `npx eslint app components` | 0 errores; 1 warning preexistente en `app/layout.tsx` (`@next/next/no-page-custom-font`). |
| `npx eslint proxy.ts app components` | 0 errores; el mismo warning preexistente. |
| `npx tsc --noEmit` | OK. |

### Evidencia visual (1440x900)

Servidor de producción en `http://localhost:3101` y servidor estático temporal en `http://localhost:3200` sirviendo `referencias/pantallas`. Se esperó `document.fonts.ready` antes de cada captura.

- `/kids` vs `ninos.dc.html`: 72/72 nodos, 31/31 textos, 0 diferencias de geometría, fuentes, colores, paddings, márgenes, bordes, radios y sombras. Capturas: `.playwright-mcp/spec-02/final-reference-kids-1440x900.png` y `.playwright-mcp/spec-02/final-kids-1440x900.png`. Volcados: `final-kids-reference.json`, `final-kids-app.json`, `final-kids-text-reference.json`, `final-kids-text-app.json`.
- `/kids/mateo-fernandez` vs `perfil-nino.dc.html`: 56/56 nodos, 22/22 textos, 0 diferencias. Capturas: `.playwright-mcp/spec-02/final-reference-profile-1440x900.png` y `.playwright-mcp/spec-02/final-profile-1440x900.png`. Volcados: `final-profile-reference.json`, `final-profile-app.json`, `final-profile-text-reference.json`, `final-profile-text-app.json`.
- Los `href` son una diferencia intencional respecto a las referencias, según el apartado Risks.

### Evidencia funcional

- 8 tarjetas con los textos, edades, padres y badges `MANÍ`, `VINCULAR` y `LACTOSA`; todas con `href="/kids/mateo-fernandez"`. Volcado: `.playwright-mcp/spec-02/final-verify-kids-cards.json`.
- «Sof» → única tarjeta «Sofía Méndez 2 años · 1 padre vinculado»; «zzz» → 0 tarjetas y «Sin resultados».
- Clic en tarjeta → `/kids/mateo-fernandez`.
- Estados HTTP en producción: `/kids/mateo-fernandez` 200; `/kids/sofia-mendez` 404; `/kids/otro-id` 404. La respuesta 404 muestra `robots=noindex` y el UI not-found del framework.
- Sidebar: Feed activo en `/`; Niños activo en `/kids` y en `/kids/mateo-fernandez`. Avisos y Mi cuenta siguen con `href="#"`.
- Títulos: `OpenDayCare · Feed`, `OpenDayCare · Niños` y `OpenDayCare · Mateo Fernández`.
- «Volver a Niños» → `/kids` en la ruta de detalle (es el único lugar donde existe ese enlace).
- A 390x844: grid de 2 columnas, padding de 40px, 8 tarjetas y sin overflow horizontal. Drawer hamburguesa abre en `/kids` y en el detalle, con Niños activo. Capturas: `final-kids-390x844.png`, `final-kids-390x844-drawer.png`, `final-profile-390x844.png` y `final-profile-390x844-drawer.png`.
- Enlaces inertes: «Agregar niño», «Editar», «Resumen del día» y «Vincular otro padre» usan `href="#"`.

### Corrección aplicada durante la verificación

- `app/kids/[id]/page.tsx`: se añadió `export const instant = false` y se movió `await params` + `notFound()` al nivel superior de la página, eliminando el `<Suspense>`. Con `cacheComponents` + `partialPrefetching`, el `<Suspense>` original hacía que un id desconocido streameara el not-found con status 200. La guía fijada permite `instant = false` para bloquear la validación de navegación instantánea y el build sigue prerenderizando el slug real.
- `proxy.ts` (nuevo): comprueba `/kids/[id]` antes del render y reescribe los ids distintos de `profileSlug` a `/_not-found` con status 404. Esto es necesario porque, según `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/loading.md`, con Cache Components una comprobación en tiempo de petición dentro de la página ocurre después del shell y conserva el status 200 en producción. `notFound()` permanece en la página para el UI y la decisión del spec se mantiene; el Proxy solo garantiza el código HTTP.
- El texto por defecto del 404 (`404 This page could not be found.`) proviene del framework, no del código de la app; personalizarlo queda fuera del alcance de este spec.

No se hicieron commits durante esta verificación.
