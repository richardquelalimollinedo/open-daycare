# SPEC 03 — Login y activación de cuenta en /auth

> **Status:** Aprobado
> **Depends on:** SPEC 01
> **Date:** 2026-11-29
> **Objective:** Replicar visualmente `login.dc.html` y `activar-cuenta.dc.html` en `/auth/login` y `/auth/activar-cuenta`, sin selector de rol ni autenticación real.

## Scope

**In:**

- Crear `app/auth/login/page.tsx` con el layout de dos columnas (`grid-template-columns: 1.05fr 1fr`) y fondo local `#FBF4EC`.
- Reproducir el panel izquierdo: degradado `155deg`, dos círculos decorativos, marca OpenDayCare, título «El día de cada niño, compartido con su familia.», párrafo de descripción y pie «🌿 Guardería Sala Soles».
- Reproducir el panel derecho: título «Iniciar sesión», subtítulo «Ingresá para ver el día de hoy.», campos EMAIL y CONTRASEÑA, enlace de olvido y CTA. **No incluir** el bloque «INGRESO COMO» ni los botones Personal / Familia.
- Precargar el email con `caro@opendaycare.com` y dejar el password con placeholder `••••••••`, usando `defaultValue` para evitar warnings de React.
- Enlaces de login: «Activá tu cuenta» → `/auth/activar-cuenta`; CTA «Iniciar sesión» → `/`; «¿Olvidaste tu contraseña?» → `href="#"`.
- Crear `app/auth/activar-cuenta/page.tsx` con el icono de marca, «Bienvenida a OpenDayCare», el párrafo de invitación y la tarjeta de invitación con avatar `M` y «Mateo · Sala Soles».
- Campos de activación: código `7K4P9`, email `lucia.fernandez@gmail.com` y contraseña precargada `contraseña` con `type="password"`, todos con `defaultValue`.
- Casilla de autorización como elemento decorativo marcado (span + SVG), sin `<input>` ni estado: texto exacto «Autorizo a la guardería a tomar y compartir fotos de mi hijo dentro de la app.».
- Enlaces de activación: CTA «Activar mi cuenta» → `/`; «Iniciar sesión» → `/auth/login`.
- Metadata por página: `OpenDayCare · Iniciar sesión` y `OpenDayCare · Activar cuenta`.
- Ocultar el panel de marca por debajo de `sm` (`hidden sm:flex`), dejando el formulario centrado; la activación ya es centrada y no cambia.
- Identificadores, componentes y archivos en inglés; todo el texto visible en español e idéntico al de la referencia.
- Verificar con `npm run build`, `npx eslint app components`, `npx tsc --noEmit` y capturas de Playwright a 1440x900 y 390x844 en `.playwright-mcp/spec-03/`.

**Out of scope (for future specs):**

- El selector Personal / Familia, su estado `role`, los handlers `pickStaff`/`pickParent` y el `loginHref` condicional.
- Autenticación, sesión, validación de campos, envío de formularios, backend, APIs ni persistencia.
- Recuperación de contraseña funcional: el enlace queda inerte con `href="#"`.
- La pantalla `familia-feed.dc.html` ni cualquier ruta para familia.
- Sidebar, drawer ni navegación del feed: ambas pantallas son independientes.
- Cambios en `app/globals.css`, `app/layout.tsx`, `next.config.ts`, `package.json` ni `referencias/`.
- Dependencias npm nuevas ni breakpoints distintos de `sm`.

## Data model

Esta especificación no introduce estructuras de datos ni tipos nuevos. Todo el contenido se escribe literalmente en JSX.

Contenido fijo de login: marca `OpenDayCare`; título `El día de cada niño, compartido con su familia.`; párrafo `Publicá momentos, gestioná las salas y mantené a las familias cerca, desde un solo lugar.`; pie `🌿 Guardería Sala Soles`; etiquetas `EMAIL` y `CONTRASEÑA`; email `caro@opendaycare.com`; placeholder `••••••••`; enlaces `¿Olvidaste tu contraseña?`, `Iniciar sesión` y `Activá tu cuenta`.

Contenido fijo de activación: título `Bienvenida a OpenDayCare`; párrafo `Te invitaron a seguir el día de tu hijo. Creá tu contraseña para activar la cuenta.`; `Te invitaron a seguir a`; `Mateo · Sala Soles`; avatar `M`; etiquetas `CÓDIGO DE INVITACIÓN`, `EMAIL` y `CREAR CONTRASEÑA`; valores `7K4P9`, `lucia.fernandez@gmail.com` y `contraseña`; texto de autorización; enlaces `Activar mi cuenta` e `Iniciar sesión`.

## Implementation plan

1. Crear `app/auth/login/page.tsx` con metadata, wrapper `min-h-screen bg-[#FBF4EC]` y el grid de dos columnas. Comprobar que `/auth/login` carga sin 404.
2. Completar el panel izquierdo con la marca, el copy y los círculos decorativos con valores arbitrarios exactos. Comparar el rectángulo y los colores con la referencia.
3. Completar el panel derecho sin el selector de rol, con los campos precargados y los tres enlaces. Comprobar en navegador que no aparecen «Personal», «Familia» ni «INGRESO COMO».
4. Ocultar el panel izquierdo bajo `sm` y verificar que a 390x844 el formulario queda centrado y sin overflow horizontal.
5. Crear `app/auth/activar-cuenta/page.tsx` con metadata, tarjeta de invitación, campos, casilla decorativa y enlaces. Comprobar que `/auth/activar-cuenta` carga y que los valores coinciden con la referencia.
6. Comparar capturas y DOM de ambas rutas contra sus referencias, ejecutar build, eslint y typecheck, y ajustar los últimos valores arbitrarios.

## Acceptance criteria

- [ ] `npm run build` compila sin errores y genera `/auth/login` y `/auth/activar-cuenta`.
- [ ] `npx eslint app components` y `npx tsc --noEmit` pasan, con el warning preexistente `@next/next/no-page-custom-font` como única excepción.
- [ ] `/auth/login` a 1440x900 coincide con `login.dc.html` en fondo, tipografías, columnas `1.05fr / 1fr`, padding `56px 60px`, colores y textos, salvo el bloque eliminado de rol.
- [ ] No aparecen en la app los textos «Personal», «Familia» ni «INGRESO COMO», y no existen `role`, `pickStaff` ni `pickParent`.
- [ ] El email de login está precargado con `caro@opendaycare.com` y el campo de contraseña muestra el placeholder `••••••••`.
- [ ] «¿Olvidaste tu contraseña?» usa `href="#"` y no provoca navegación.
- [ ] «Iniciar sesión» lleva a `/` y «Activá tu cuenta» lleva a `/auth/activar-cuenta`.
- [ ] A 390x844 el panel de marca está oculto, el formulario centrado y no hay overflow horizontal.
- [ ] `/auth/activar-cuenta` a 1440x900 coincide con `activar-cuenta.dc.html` en icono, tarjeta de invitación, campos, casilla y textos.
- [ ] El código `7K4P9`, el email `lucia.fernandez@gmail.com` y la contraseña aparecen precargados, y la casilla verde está marcada sin ser interactuable.
- [ ] «Activar mi cuenta» lleva a `/` e «Iniciar sesión» lleva a `/auth/login`.
- [ ] El fondo es `#FBF4EC` en ambas rutas nuevas y sigue siendo `#F6ECDF` en `/` y `/kids`.
- [ ] Los títulos son `OpenDayCare · Iniciar sesión` y `OpenDayCare · Activar cuenta`.
- [ ] Existen capturas en `.playwright-mcp/spec-03/` para las dos rutas a 1440x900 y 390x844.
- [ ] Todos los identificadores nuevos están en inglés y todo el texto visible en español.
- [ ] No hay cambios en `globals.css`, `layout.tsx`, `referencias/` ni dependencias nuevas.

## Decisions

- **Sí:** rutas `/auth/login` y `/auth/activar-cuenta`. El usuario eligió agrupar el acceso bajo `/auth` en lugar de usar rutas sueltas.
- **Sí:** ambos CTA principales llevan a `/`. El usuario lo eligió; el feed de familia de la referencia no existe en la app.
- **Sí:** formularios estáticos con `defaultValue`. El usuario eligió valores precargados sin validación ni estado; `defaultValue` evita el warning de React por inputs controlados sin `onChange`.
- **Sí:** casilla de autorización decorativa. El usuario eligió un formulario sin estado y la referencia no define un toggle.
- **Sí:** ocultar el panel de marca bajo `sm`. El usuario lo eligió para evitar apilar dos bloques en móvil; se reutiliza el breakpoint de SPEC 01.
- **Sí:** fondo con wrapper local `bg-[#FBF4EC]`. El usuario eligió no alterar `globals.css` para no cambiar feed ni niños.
- **No:** selector de rol. El usuario lo excluyó explícitamente; por eso el email de login queda fijo en `caro@opendaycare.com`.
- **No:** autenticación, validación, backend, recuperación de contraseña ni feed de familia. Pertenecen a specs futuras.
- **No:** sidebar, drawer ni dependencias nuevas. Las dos pantallas son independientes del shell del feed.

## Risks

| Risk | Mitigation |
| --- | --- |
| La comparación DOM detectará el bloque de rol eliminado y los `href` distintos. | Excluir esos nodos de la comparación y documentarlos como diferencias intencionales. |
| Un cambio en `globals.css` alteraría `/` y `/kids`. | Aplicar `#FBF4EC` solo en el wrapper de cada página y verificar los tres fondos. |
| `type="password"` con valor puede generar warnings de React. | Usar `defaultValue` en lugar de `value`. |
| Google Fonts requiere red durante la revisión visual. | Reutilizar los `<link>` de SPEC 01 y esperar `document.fonts.ready` antes de capturar. |

## What is **not** in this spec

- Selector Personal / Familia ni lógica de roles.
- Autenticación, sesión, validación ni envío de formularios.
- Recuperación de contraseña ni feed de familia.
- Sidebar, drawer ni cambios en las rutas existentes.
- Modificaciones en `globals.css`, `layout.tsx`, `referencias/` ni dependencias nuevas.

Cada uno de esos puntos, si se implementa, va en su propia spec.
