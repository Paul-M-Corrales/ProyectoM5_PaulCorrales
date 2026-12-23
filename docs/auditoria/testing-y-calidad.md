# Testing, calidad y Lighthouse

Todos los números de esta página se obtuvieron el **22/12/2026** en Windows 11, Node 24.15, npm 11, Vitest 5.1.2 y Chrome 159, ejecutando los comandos
sobre el árbol de trabajo (commit base `a54a6ad` más los cambios sin publicar). Las salidas completas están en la carpeta de evidencias de la sesión de auditoría;
aquí se resumen sin retocar.

## Controles obligatorios

| Comando | Resultado |
|---|---|
| `npm ci` | instalación limpia, 0 vulnerabilidades reportadas |
| `npm run typecheck` | sin errores (TypeScript estricto) |
| `npm run lint` | sin errores ni advertencias (incluye `no-explicit-any` y `max-lines: 180`) |
| `npm run test:coverage` | **35 archivos, 220 pruebas, todas en verde** (cierre del 23/12, tras la corrección de stock; 33/204 el 22/12; la primera medición de la auditoría fue 32/200, antes de las 4 pruebas de regresión de `uploadOverwrite`); umbrales 85/85/85/80 cumplidos |
| `npm run test:rules` | 2 archivos, **8 pruebas** de reglas de Firestore, en verde |
| `npm run test:integration` | 1 archivo, **3 pruebas** contra el emulador de Firestore (concurrencia), en verde; **3 corridas consecutivas** en verde |
| `npm run build` | correcto; aviso de Vite por el chunk de Firebase (587 kB, 176 kB gzip) |
| `npm audit` | **0 vulnerabilidades** |
| GitHub Actions (`ci.yml`) | la insignia del flujo en `main` marca *passing* (consulta del 22/12/2026; refleja la última ejecución, anterior a estos cambios) |

### Tres corridas completas consecutivas de la suite

| Corrida | Inicio | Resultado | Duración |
|---|---|---|---|
| 1 | 20:23:22 | 32 archivos, 200 pruebas en verde | 18,2 s |
| 2 | 20:23:43 | 32 archivos, 200 pruebas en verde | 19,2 s |
| 3 | 20:24:04 | 32 archivos, 200 pruebas en verde | 19,1 s |
| 1 (final) | 21:22:18 | 33 archivos, 204 pruebas en verde | 17,1 s |
| 2 (final) | 21:22:38 | 33 archivos, 204 pruebas en verde | 17,6 s |
| 3 (final) | 21:22:58 | 33 archivos, 204 pruebas en verde | 18,1 s |

### Cobertura (v8, `npm run test:coverage`)

| Sentencias | Ramas | Funciones | Líneas |
|---|---|---|---|
| 92,42 % | 86,50 % | 89,34 % | 95,19 % |

Por área (líneas): `utils` 99,1 · `hooks` 98,0 · `contexts/cart` 98,6 · `routes` 100 · `components/checkout` 100 · `pages/admin` 96,4 · `services` 91,6 · `pages` 87,9 · `api/_lib` 92,3.
Límites: `api/_lib/admin.ts` figura con 0 % porque todas las pruebas lo reemplazan por un doble (es el arranque de Firebase Admin); `services` tiene 69,8 % de ramas
porque varias ramas dependen de errores de Firestore reales.

### Tipos de prueba

Unitarias (`utils`, validación, números, contraseña, firma de imágenes) · reducers (`cartReducer`) · custom hooks (`useAsyncAction`, `useCart`, catálogo, fondos) ·
componentes (toasts, header, cargador de imágenes, confirmación) · integración de pantallas con proveedores y servicios simulados (`routes/*.test.tsx`) ·
funciones serverless (`api/_tests`, con Firebase Admin y S3 simulados) · reglas de Firestore (emulador) · concurrencia (emulador, sin dobles).
Mocks: servicios de Firebase simulados en `src/test/mocks`, `msw` para HTTP, cliente de S3 con `send` reemplazado; ninguna prueba toca Firebase ni AWS reales.

## Inestabilidad conocida de Vitest

Entre el 21 y el 22/12 hubo al menos 5 corridas (completas o de varios archivos) que fallaron casi enteras y pasaron al repetirlas sin cambios; en la última, 7 archivos fallaron dos veces seguidas antes de volver a pasar. En las que se conservó la salida el error era de arranque de Vitest
(`Invalid Chai property: toBeInTheDocument`, `reading 'config'`), no de aserciones. No se pudo reproducir de forma controlada (varias decenas de corridas posteriores); el diagnóstico agregado en
`src/test/setup.ts` informa el proceso afectado si vuelve a ocurrir. Detalle en la [bitácora, entradas 13 y 14](../bitacora-ia.md). Hipótesis sin demostrar: la caché de módulos en disco de Vitest 5.
**Reproducción persistente (22/12, 20:58 a 21:10) y cura.** Al cerrar la auditoría, el fallo apareció de forma estable: cada archivo de prueba de entorno jsdom o con el archivo de preparación fallaba (`Invalid Chai property: toBeInTheDocument`), tanto en conjunto como de a uno, en más de 10 corridas seguidas (salidas guardadas como `10-reproduccion-1..3.txt`; el mensaje incluye pid, worker y pool). Pasar `--fsModuleCache=false` **no** lo evitó mientras el estado seguía en disco. Lo que sí lo curó fue `npx vitest run --clearCache` (borra la caché de resultados y la de módulos); después pasaron 3 corridas de los dos archivos y 3 completas (32 archivos, 200 pruebas, `11-tras-clearCache-1..3.txt`).
Conclusión prudente: el estado persistido por Vitest en `node_modules/.vite/vitest` y `node_modules/.vitest-cache` puede quedar inconsistente y hace fallar el arranque de todos los *workers*; el mecanismo exacto (cuál de las dos cachés, y qué lo corrompe) no está demostrado porque se borraron ambas a la vez. No se desactivó ninguna prueba ni se subió ningún tiempo de espera. **Procedimiento si reaparece:** `npx vitest run --clearCache` y repetir; conservar la salida del fallo. Sigue contado como **riesgo abierto con remedio conocido**, no como causa resuelta.

**Dos apariciones más ese mismo día (21:15 y 21:2x).** En ambas fallaron **todos** los archivos (la de cobertura: 33 de 33, en 28 *workers* distintos; salida `14-coverage.txt`) y la repetición inmediata pasó, **sin** `--clearCache` ni cambios de código. Se intentó provocarlo sin éxito: reescribir archivos con el mismo contenido, cambiar y revertir el contenido de un archivo importado, `tsc` y `eslint` antes de Vitest, y ejecutar la corrida justo después de los cambios. Que fallen todos los archivos de una corrida y que la siguiente pase apunta a un estado compartido de la corrida (caché de módulos o de resultados) y no a una condición de carrera de cada *worker*, pero no está demostrado. No se tocó la configuración ni los tiempos. Para el cierre se hicieron 3 corridas completas, cobertura, reglas (8), integración (3), `build` y `npm audit` (0), todo en verde.

## Lighthouse

Herramienta: Lighthouse 13.9.1 por línea de comandos, Chrome 159 sin interfaz, desde Windows 11 con la conexión doméstica del autor, contra la **producción** (`https://proyecto-m5-paul-corrales.vercel.app`),
con estrangulamiento simulado por defecto. Móvil: emulación de 412×823 px, 4G lenta. Escritorio: preajuste *desktop*. Una sola ejecución por página y modo (las cifras de rendimiento varían entre ejecuciones).
Fecha: 22/12/2026, entre las 23:25 y las 23:33 UTC. Sin sesión iniciada: las pantallas protegidas y el panel de administración no se auditaron con Lighthouse.

**Producción, DESPUÉS del despliegue de las correcciones (commit `d6e4012`, 23/12/2026, 00:3x a 00:5x UTC; mismas condiciones; informes JSON guardados fuera del repositorio):**

| Página | Dispositivo | Performance | Accesibilidad | Buenas prácticas | SEO | LCP | CLS |
|---|---|---|---|---|---|---|---|
| `/` | Móvil | 94 | 100 | 100 | 100 | 2,9 s | 0,033 |
| `/` | Escritorio | 98 | 100 | 100 | 100 | 0,8 s | 0,083 |
| `/ingresar` | Móvil | 81 | 100 | 100 | 100 | 3,7 s | 0 |
| `/ingresar` | Escritorio | 100 | 100 | 100 | 100 | 0,6 s | 0 |
| `/catalogo` | Móvil | 80 | 100 | 100 | 100 | 5,1 s | 0 |
| `/catalogo` | Escritorio | 94 | 100 | 100 | 100 | 1,6 s | 0 |
| `/producto/accesorios-01` | Móvil | 81 | 100 | 100 | 100 | 4,9 s | 0,04 |
| `/producto/accesorios-01` | Escritorio | 94 | 100 | 100 | 100 | 1,6 s | 0 |

Accesibilidad, buenas prácticas y SEO: 100 en las ocho. Rendimiento móvil por encima de 90 solo en la portada; el resto queda en 80–81. TBT ≤ 80 ms en todas; CLS ≤ 0,083.

**Producción, antes de las correcciones de esta intervención (código publicado `a54a6ad`):**

| Página | Modo | Rendimiento | Accesibilidad | Buenas prácticas | SEO | LCP | CLS |
|---|---|---|---|---|---|---|---|
| `/` | móvil | 90 | 100 | 100 | 92 | 3,4 s | 0,033 |
| `/` | escritorio | 98 | 100 | 100 | 92 | 0,8 s | 0,083 |
| `/ingresar` | móvil | 82 | 100 | 100 | 92 | 3,6 s | 0 |
| `/ingresar` | escritorio | 100 | 100 | 100 | 92 | 0,6 s | 0 |
| `/catalogo` | móvil | 68 | 99 | 100 | 92 | 6,2 s | 0,108 |
| `/catalogo` | escritorio | 70 | 99 | 100 | 92 | 1,5 s | **0,877** |
| `/producto/accesorios-01` | móvil | 81 | 100 | 100 | 92 | 4,6 s | 0,04 |
| `/producto/accesorios-01` | escritorio | 95 | 100 | 100 | 92 | 1,5 s | 0 |

Sin errores en consola en ninguna (auditoría `errors-in-console` aprobada).

**Problemas demostrables y su corrección (sin rediseñar):**

| Hallazgo | Causa | Corrección |
|---|---|---|
| SEO 92 en todas las páginas | `/robots.txt` devolvía el HTML de la SPA («21 errores») | `public/robots.txt` real |
| CLS 0,877 en el catálogo | mientras cargaba, el pie de página estaba a la altura de la ventana y saltaba al aparecer 24 tarjetas | `ProductGridSkeleton`: marcador con altura parecida a la real |
| LCP alto | la foto principal tenía `loading="lazy"` y no era descubrible de inmediato | `priority` en `ProductImage`: las 4 primeras tarjetas y la foto del detalle se piden sin diferirse |
| Accesibilidad 99 en el catálogo | salto de `h1` a `h3` en las tarjetas | tarjetas y líneas del carrito pasan a `h2` (mismo aspecto) |

**Verificación local de las correcciones** (build de producción con emuladores, fotos estáticas de `public/catalog`, sin la redirección a S3; **no equivale a producción**):

| Página | Modo | Rendimiento | Accesibilidad | Buenas prácticas | SEO | LCP | CLS |
|---|---|---|---|---|---|---|---|
| `/catalogo` | móvil | 87 | 99 | 100 | 100 | 3,9 s | 0,003 |
| `/catalogo` | escritorio | 99 | 99 | 100 | 100 | 1,0 s | 0 |

(La accesibilidad 99 de esta tabla es anterior al cambio de encabezados.) La medición en producción posterior al despliegue está en la primera tabla de esta sección.

**Objetivo de 90 puntos.** Cumplen en producción accesibilidad, buenas prácticas y, salvo móvil, rendimiento de inicio, ingreso y producto en escritorio. No cumplen todavía el rendimiento móvil de
`/ingresar` (82), producto (81) y catálogo (68). Lo que queda según Lighthouse: JavaScript sin usar (≈110 kB, sobre todo Firebase), hojas de estilo y tipografías que bloquean el render (≈840 ms estimados)
y cabeceras de caché de la redirección de imágenes. Reducirlo exigiría dividir el paquete de Firebase o autoalojar las fuentes: son cambios de ingeniería con riesgo, no correcciones puntuales, y quedan como pendiente opcional.

## Revisión visual y de teclado

Verificada en las sesiones de QA de Chrome aislado con emuladores (390 y 1440 px, además de 1920 a 768 px para los fondos): sin desbordes horizontales, sin errores de consola, foco dentro del modal de compra y retorno del foco al cerrarlo,
Escape, bloqueo de scroll, botones alcanzables con Tab (área de carga de imágenes), etiquetas en formularios, estados de carga, error y vacío. Contraste y etiquetas: Lighthouse no reportó fallas de contraste ni de etiquetas.
No se hizo una auditoría con lector de pantalla real.

## Prueba controlada contra S3 real (22/12/2026, autorizada por el propietario)

`npm run s3-flow-check -- --confirmar-escritura`, con el CORS ya aplicado al bucket `tercer-mando-pmc-productos` (us-east-2). 10/10 comprobaciones correctas:

| Comprobación | Resultado |
|---|---|
| Preflight CORS del origen de producción | HTTP 200, `allow-origin` igual al origen |
| Preflight de otro origen | HTTP 403 |
| POST prefirmado válido (PNG de 1×1) | HTTP 204 |
| Lectura de cabecera (`GetObject` con `Range`) | `image/png`, 70 bytes |
| Copia con ETag distinto | `PreconditionFailed` (412) |
| Copia con el ETag verificado a la clave definitiva | OK con los permisos actuales (`PutObject` + `GetObject` sobre `products/*`) |
| Reescritura de la zona de paso con la firma vigente | HTTP 204 (el riesgo existe, como se esperaba) |
| La copia definitiva tras la reescritura | ETag idéntico: no cambió |
| Más de 2 MB | S3 responde 400 `EntityTooLarge` |
| Tipo distinto del firmado | S3 responde 403 `AccessDenied` |

Objetos creados (los dos autorizados, sin borrar nada, sin tocar productos ni IAM): `products/uploads/1c7f8fcd-66f9-48c0-b75c-1fa103a60da5.png` y `products/verificacion-1c7f8fcd-66f9-48c0-b75c-1fa103a60da5.png`.
Límite: se probó el comportamiento de S3 con el mismo código de firma que usa la API; el recorrido completo desde el navegador (admin → `/api/upload` → S3 → `/api/upload-confirm`) se verifica después del despliegue.

## Sincronización del stock visible (23/12/2026)

**Defecto** (hallado por el propietario en pruebas manuales en producción): tras comprar 1 unidad de un producto con stock 2, el catálogo seguía mostrando 2 hasta recargar la página; el stock en Firestore era correcto.
**Causa:** `CatalogProvider` lee con `getDocs` una sola vez (y al cambiar filtros) y vive por encima del router, así que sobrevive a la navegación; nadie le avisaba de la compra. La ficha del producto y el carrito usan `onSnapshot` y no tenían el problema. El backend (transacción) no tenía ningún defecto.
**Corrección:** aviso centralizado de cambios confirmados (`src/services/catalogSync.ts`), marca de «viejo» en el reducer y relectura silenciosa y ordenada al mostrar el catálogo (detalle en la bitácora, entrada 18). Sin dependencias nuevas ni cambios de diseño.

| Prueba de regresión | Archivo |
|---|---|
| Stock 2 → 1 tras una compra; el catálogo no relee de más (2 lecturas en total) | `src/routes/stockSync.test.tsx` |
| Stock 1 → 0: «Sin stock» y botón de compra deshabilitado | ídem |
| Recorrido catálogo → favoritos → mis compras → catálogo | ídem |
| Compra rechazada (409): el stock visible no cambia y no hay lecturas extra | ídem |
| Cancelación de una orden devuelve el stock | ídem |
| Edición administrativa de stock reflejada al volver | ídem |
| Sin avisos no se lee; avisos juntos = una lectura; sin pantalla de carga | `src/contexts/catalog/catalogFreshness.test.tsx` |
| Filtros, orden y extensión paginada conservados al releer | ídem |
| Respuesta lenta y vieja no pisa a una más reciente (cambio de filtros) | ídem |
| Aviso durante una lectura en vuelo: esa lectura no deja «al día» | ídem |
| Falla de la relectura: se conserva lo mostrado, sin bucle | ídem |
| Edad máxima de 2 minutos; sin oyentes tras desmontar; reducer | ídem |

Comprobación de que las pruebas detectan el defecto: con el efecto de revalidación de `CatalogPage` desactivado fallan 5 de las 6 pruebas de interfaz (la sexta, la compra rechazada, no depende de la corrección).

**Verificación en emuladores y navegador, sin recargar** (Firebase Auth y Firestore en emuladores con proyecto `demo-tercer-mando`, S3 deshabilitado, app en `127.0.0.1:5173`, Agent Browser 0.41.2 con sesión aislada; cuenta ficticia; producto «Arcade sin palanca Nodo para Switch» con stock 2): ingreso → catálogo («Quedan 2») → carrito → checkout → confirmar → «Compra registrada» → Catálogo. Resultados guardados en `scratchpad/qa-stock`:

| Corrida | Stock visible al volver al catálogo | Recarga de la página |
|---|---|---|
| Control, con la corrección desactivada | **Quedan 2** (error reproducido) | no |
| Con la corrección | **Queda 1** | no (marcador `window` intacto) |

Sin errores de página; la consola solo mostró mensajes de Vite y de React DevTools. Límites: un solo producto y una sola cuenta; navegador Chrome en Windows; el backend de la prueba es un emulador, no producción (no se escribió nada en producción). Procesos propios (Vite y emuladores) detenidos y puertos verificados libres.
Cierre: typecheck y lint sin errores; 3 corridas completas (35 archivos, 220 pruebas); cobertura 92,42 / 86,50 / 89,34 / 95,19 %; reglas 8 pruebas; integración 3 pruebas; build correcto; `npm audit` 0 vulnerabilidades.
