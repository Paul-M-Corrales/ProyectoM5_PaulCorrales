# Bitácora de uso de IA

Registro de lo que se hizo con asistencia de IA (Claude Code), qué decidió el propietario y cómo se verificó.

## 1. Arquitectura (20/12/2026)
- **Pedido:** proponer una arquitectura a partir de los apuntes del módulo y del brief.
- **Hallazgo:** las reglas de ejemplo de la clase solo comprueban `userId` al crear una orden; un cliente podría enviar un total falso.
- **Decisión (propietario):** crear las órdenes en una función serverless que calcula el total con precios reales y usa una clave de idempotencia.
- **Verificación:** pendiente de las pruebas de `api/`.

## 2. Identidad visual (20/12/2026)
- **Pedido:** tres alternativas navegables.
- **Decisión (propietario):** estética de la opción A con el nombre Tercer Mando (tomado de la opción C).
- **Verificación:** captura de pantalla de la muestra y revisión del propietario.

## 3. Catálogo e imágenes (20/12/2026)
- **Pedido:** 100+ productos con fotos de licencia libre.
- **Proceso:** búsqueda en Wikimedia Commons, revisión visual con hojas de contacto y redacción de cada producto a partir de su foto.
- **Descartado:** planos, diagramas, fotos de ferias y aparatos rotos que la búsqueda devolvía como resultados válidos.
- **Verificación:** `scripts/catalog/catalog.test.ts` comprueba cantidad, duplicados, datos completos y crédito de cada foto.

## 4. Testing (20/12/2026)
- **Pedido:** cubrir reducer, hooks, componentes, flujos, `api/` y reglas.
- **Problema:** las pruebas de `api/` fallaban porque el arranque común usaba `localStorage`, que no existe en Node; otra quedaba contaminada por un mock anterior.
- **Corrección:** acceso opcional a `localStorage` y reinicio del mock entre pruebas.
- **Verificación:** 73 pruebas en verde y 5 de reglas contra el emulador de Firestore.

## 5. Debugging (20/12/2026)
- **Síntoma:** en 360 px la tabla de productos del admin desbordaba 120 px; las pruebas unitarias no lo veían.
- **Causa:** un texto `sr-only` (posición absoluta) escapaba del contenedor con scroll.
- **Corrección:** `relative` en el contenedor.
- **Verificación:** recorrido automatizado en navegador, 13 pasos en verde y sin errores de consola.

## 6. Integración real de Firebase (21/12/2026)
- **Hecho:** reglas e índices desplegados en `tercer-mando`, 121 productos y 12 categorías cargados (la carga es idempotente) y aislamiento de permisos verificado con dos cuentas reales: 14 comprobaciones en verde.
- **Roles:** `paulmatiascorrales@gmail.com` es admin; `holagremoliche@gmail.com` sigue como customer.
- **Contraseñas:** mínimo 6 caracteres, una mayúscula y un símbolo, validado en la página de registro y en `register()` antes de llamar a Firebase.
- **Límite conocido:** la política del lado de Firebase requiere Identity Platform (plan Blaze), incompatible con el presupuesto de US$ 0. Quien llame a la API de Firebase directamente puede saltarse la validación del frontend.

## 7. Identidad visual dinámica: ingreso y catálogo (21/12/2026)
- **Pedido:** imagen de fondo en el ingreso y fondo por categoría en el catálogo con las 14 imágenes originales, sin tocar Firebase, autenticación, carrito ni otras pantallas.
- **Decisión de diseño:** la relación categoría → imagen vive en un solo archivo (`src/config/categoryBackdrops.ts`); la carga diferida y el fundido están en un hook (`useBackdropLayers`) y el componente solo presenta. Una categoría nueva sin imagen usa el fondo general.
- **Rendimiento:** los PNG originales (1,4–2,1 MB) se conservan y se generaron WebP de 45–156 KB con `scripts/optimize-backdrops.py`. Solo se descarga la imagen de la categoría elegida; la nueva se decodifica antes de montarse, así que no hay parpadeo.
- **Problema detectado en el navegador real:** con `object-fit: cover` en pantallas 16:9 y 16:10 se recortaba el texto vertical que trae cada imagen. Se cambió a ajuste por ancho (sin recorte lateral) con desvanecido inferior; `cover` solo en ventanas de proporción 2:1 o más.
- **Otro hallazgo:** la consola mostró una advertencia de React 18 por `fetchPriority`; se quitó.
- **Verificación:** navegador real a 1920, 1440, 1024, 768 y 390 px; las 12 categorías más "Todas" cargan su imagen sin recargar la página.

## 8. Ajuste del fondo del catálogo tras la revisión visual (21/12/2026)
- **Observaciones del propietario:** el header tapaba la parte superior de las letras verticales, el degradado inferior atenuaba las últimas letras y la grilla se superponía al texto lateral a 1440 px.
- **Corrección:** el fondo empieza bajo el header, con su altura medida en tiempo real (`useElementHeight`), y la imagen entera (2:1) se ajusta al espacio disponible menos 20 px arriba y abajo, sin deformarla ni recortarla. El fundido se redujo a los bordes (2,5 % arriba y 3 % abajo), donde ya no hay letras.
- **Superposición a 1440 px:** el contenido del catálogo usa como máximo el 70 % del ancho (`--catalog-w`) para dejar libre el 15 % lateral donde está el texto de cada imagen. A 1920 px el ancho no cambia; a 1440 px la grilla pasa de 1120 a 976 px y a 1366 px mide 924 px.
- **Verificación:** 13 imágenes en 1920×1080, 1440×900 y 1366×768 con navegador real y mediciones en el DOM.
- **Defecto propio corregido:** una edición anterior con PowerShell había corrompido las tildes de dos comentarios CSS.

## 9. Identidad visual: carrito, favoritos, checkout, mis compras y perfil (21/12/2026)
- **Pedido:** integrar cinco imágenes nuevas (`carrito`, `favoritos`, `checkout`, `mis-compras`, `perfil`) con el mismo criterio que el catálogo, sin tocar lógica de negocio, Firebase, pagos ni panel de administración.
- **Reutilización:** el registro de fondos se generalizó (`src/config/categoryBackdrops.ts` pasó a `backdrops.ts`) y el componente a `PageBackdrop`. Un solo mapa asigna cada primer tramo de ruta a su imagen (`/ordenes` y `/ordenes/:id` comparten `mis-compras`), y `RouteBackdrop` lo aplica desde `MainLayout`. Ninguna página aprobada se modificó, y el fondo se mantiene en los estados de carga, vacío, error y con datos.
- **Rendimiento:** los PNG originales se conservan y se generaron WebP de 39–71 KB con el mismo script. Además, el fondo ya no se descarga cuando está oculto (menos de 1280 px o poco apaisado): hook `useMediaQuery`.
- **Validación:** entorno local con emuladores de Firebase (sin tocar datos reales) y navegador real en 1920×1080, 1440×900, 1366×768, 768 y 390 px: carrito vacío y con 4 productos, favoritos vacío y con 3, checkout, mis compras vacío y con una orden, detalle de compra y perfil de cliente y de administrador. El panel `/admin` no lleva fondo.
- **Observación:** abrir `/checkout` recargando la página rebota a `/carrito` hasta que carga el carrito (comportamiento previo, no modificado).
- **Defecto propio detectado:** al cambiar el orden de hooks con la página abierta, el recargado en caliente mostró un error transitorio de React; desapareció al recargar y no se reproduce.

## 10. Integración real de AWS S3 (21/12/2026)
- **Auditoría:** el código previo suponía un bucket público (URLs `https://bucket.s3…/products/…` y URL firmada solo de escritura), incompatible con el bucket privado ya creado. Además `.env.local` usaba `AWS_S3_BUCKET` y el código `S3_BUCKET`: se unificó en `AWS_S3_BUCKET`. Credenciales verificadas como ignoradas por Git y sin prefijo `VITE_`; la conexión real se comprobó con `npm run s3-check` (solo lectura, sin imprimir secretos).
- **Decisión de arquitectura:** Firestore guarda una referencia estable (`/api/image?key=…`) y el servidor firma la lectura al pedirse. La subida pasa por `api/upload` (en lugar de una URL firmada de escritura) para poder verificar el rol y los bytes reales del archivo; además elimina la necesidad de CORS. Se descartó proxificar los bytes por la función (costo de transferencia) a favor de una redirección cacheable.
- **Detalle que el diseño evita:** una redirección cacheada 30 minutos con una firma de 1 hora podía servir una URL vencida; la firma se fijó en 6 horas.
- **Migración:** script idempotente y reanudable con simulación previa. Las 121 fotos ya eran livianas (JPG ≤ 800 px, 38 KB de promedio): no se recomprimieron. Resultado verificado: 121 subidas, 121 hashes comprobados, 121 referencias actualizadas, 0 fallos; la reejecución no subió nada. Solo cambió `imageUrl`.
- **Pruebas:** unitarias de `api/` (rol, contenido falsificado, tipo, tamaño, S3 no configurado, fallo de S3, claves inválidas), del servicio de subida y del hook; y pruebas reales contra S3 desde el panel con cuentas admin y customer en emuladores de Firebase.
- **Hallazgo propio durante las pruebas:** mi primera comprobación de que la URL firmada no contenía el secreto estaba mal escrita (`grep -P` no funciona en este entorno y el patrón vacío coincidía con todo); se rehízo con Node y dio negativo.
- **Efecto residual:** las pruebas dejaron 3 objetos de prueba en `products/` (el usuario IAM no puede borrar, por diseño).

## 11. Correcciones de producción: funciones de `api/` y fondos (22/12/2026)
- **Síntoma:** en producción el catálogo mostraba "Sin imagen". Antes de tocar código se buscó la causa real: `/api/image` devolvía 500 `FUNCTION_INVOCATION_FAILED`, igual que `/api/orders`, `/api/order-status`, `/api/reviews` y `/api/upload`; es decir, no era S3 ni las referencias de Firestore (121 correctas, ninguna con URL firmada).
- **Causa:** los registros de ejecución de Vercel (`vercel logs`, solo lectura) mostraban `ERR_REQUIRE_ESM`: `firebase-admin` 14 trae `jwks-rsa` 4, que hace `require()` de `jose` 6 (solo ESM), y el cargador de funciones de Vercel no lo admite. `http.ts` importa `admin.ts`, por eso caían todas las funciones, incluso las que no usan autenticación. Se reprodujo en local con `node --no-experimental-require-module`.
- **Variables:** las 14 variables (Firebase y AWS) ya estaban cargadas en Production y Preview; se comprobó solo la lista de nombres, nunca los valores.
- **Corrección elegida:** variable `NODE_OPTIONS=--experimental-require-module` en Vercel, opción oficial de la documentación de Vercel; mantiene `firebase-admin` 14, `jwks-rsa` 4 y `jose` 6, todos con soporte. Antes se había probado forzar `jose` 4 con `overrides`; se descartó porque `jose` 4 ya no tiene mantenimiento (y bajar a `firebase-admin` 13 añadía 8 vulnerabilidades moderadas). Prueba de regresión: `api/_tests/runtime.test.ts`.
- **Fondos, causa:** el ancho del contenido era fijo, pero la imagen se escala por la altura de la ventana. En navegadores reales (altura útil menor que la de pantalla: 1840×870, 1440×780, 1366×650…) la imagen se achicaba, quedaba "flotando" con bordes duros y las tarjetas y el velo tapaban el texto vertical (hasta 115 px solapados). Mis pruebas anteriores usaban ventanas de proporción 16:9 exacta y no lo mostraron.
- **Fondos, corrección:** la imagen se parte por la mitad y cada mitad se pega a su borde de la ventana (el centro es liso, del color del fondo); el ancho del contenido se calcula con el alto real de la imagen para dejar libre el texto vertical; la grilla pasa de 4 a 3 columnas con poco ancho; por debajo de 36 rem de alto no hay fondo. Las imágenes originales no se modificaron.
- **Verificación:** 13 vistas del catálogo, login, carrito, favoritos, checkout, mis compras (lista y detalle) y perfil de cliente y administrador, en 8 anchos, en vacío y con datos; las 121 imágenes de producto contra Firestore y S3 reales (302 → 200, mismo SHA-256 que el archivo original).

## 12. Mejoras finales de UX y formularios (22/12/2026)

- **Campos numéricos:** precio y stock del formulario de producto pasan a texto con `inputMode="numeric"`; se pueden vaciar, no admiten ceros a la izquierda (`012` → `12`) y se convierten a número recién al validar. Stock 0 es válido; vacío, negativo o decimal se rechaza con mensaje por campo (`aria-invalid`, foco en el primer error). Lógica en `utils/number-input.ts` y `utils/product-form.ts`.
- **Notificaciones (toasts):** proveedor reutilizable (`contexts/toast`), región `aria-live="polite"` (errores con `role="alert"`), máximo 3 visibles, repetidas se reinician en vez de apilarse, cierre manual, autodescarte a los 3 s con pausa al pasar el mouse o enfocar, animación de salida por temporizador (la regla global de movimiento reducido anula `animationend`). Éxito solo después de que la operación termina bien (carrito, favoritos); error de stock con el nombre del producto.
- **Encabezado:** sin menú hamburguesa; en móvil dos filas (marca, carrito con contador y sesión / enlaces), 82 px a 390 px de ancho y 65 px en escritorio.
- **Modal «Revisá tu compra»:** accesible (portal, foco atrapado, Escape, bloqueo de scroll, restauración de foco, bloqueado mientras se envía). La orden se crea solo al confirmar; «Modificar mis datos» conserva lo cargado. Misma clave de idempotencia durante toda la sesión de checkout, así un reintento tras error de red no duplica la orden. `useAsyncAction` ignora ejecuciones concurrentes.
- **Confirmación posterior:** «Compra registrada» con número, fecha, total y estado leídos de la orden guardada; se muestra «pendiente», nunca un pago aprobado. Enlaces al detalle y al catálogo. Se corrigió además el rebote de `/checkout` a `/carrito` al cargar directo (ahora espera a los productos).
- **Sin cambios** en Firebase, AWS, IAM, reglas, `api/` ni fondos aprobados; costo adicional USD 0.
- **Verificación:** 173 pruebas en 27 archivos, `tsc -b`, `eslint`, `build` y `npm audit` (0 vulnerabilidades) sin errores. QA en emuladores y Chrome aislado (390 y 1440 px): toast de carrito y favoritos, autodescarte, modal con foco/Escape/«Modificar», compra y confirmación, formulario numérico. Observación: una vez la confirmación mostró «Cargando…» más de 3 s; coincidió con avisos del cliente de Firestore contra el emulador («Could not reach Cloud Firestore backend») y no se reprodujo en 4 intentos posteriores.
- **Estado de carga de la confirmación:** si la lectura de la orden falla o no responde en 8 s, se muestra un aviso claro con «Reintentar». Reintentar solo vuelve a leer la orden ya creada; nunca llama a la API de compra. En escritorio (1440 px) el modal y la confirmación se verificaron visualmente. Al repetir la compra en emuladores, un triple clic sobre «Confirmar compra» creó una sola orden y descontó el stock una vez (4 → 1 tras comprar 2 + 1 unidades). En una primera compra tras iniciar sesión en el emulador, el listener de la orden quedó sin responder más de 30 s (el detalle abierto por separado sí cargaba); no ocurrió en la segunda compra. Se atribuye al flujo de streams del emulador en Chrome sin interfaz, pero no se confirmó la causa; la interfaz ya lo tolera.

## 13. Componente de carga de imágenes del panel (22/12/2026)

- **Cambio:** `ImageUploader` pasa de un selector de archivo nativo a un área de borde discontinuo con botón naranja «Subir imagen» (con ícono) que cambia a «Cambiar imagen» cuando ya hay imagen; arrastrar y soltar, vista previa, barra de progreso, confirmación, mensajes de error, elevación e iluminación al pasar el mouse o enfocar (se anulan con movimiento reducido) y diseño en columna en celulares. La lógica vive en `hooks/useImageUpload` y los estilos en `styles/uploader.css`. Se usa en creación y edición porque ambas comparten `ProductForm`.
- **Reglas de robustez:** el producto solo recibe la nueva imagen cuando el servidor confirmó la subida; si falla se descarta la vista previa y sigue la imagen anterior. El campo de archivo se vacía en cada selección, así se puede elegir de nuevo el mismo archivo. Se ignoran archivos nuevos mientras hay una subida en curso (arrastrados o elegidos) y `Guardar producto` queda deshabilitado, incluso ante un Enter en otro campo.
- **Accesibilidad:** el botón es un `<button>` real alcanzable con Tab y activable con Enter o Espacio; el `input[type=file]` queda oculto y fuera del orden de tabulación; estado de carga y confirmación en una región `role="status"`, errores con `role="alert"`.
- **Sin cambios** en `services/upload.service`, `api/` ni en S3/IAM; formatos (JPG, PNG, WebP) y límite de 2 MB intactos (se validan antes de subir, sin vista previa de archivos inválidos).
- **Rutas API:** las cinco son `image`, `order-status`, `orders`, `reviews` y `upload` (carpeta `api/`). En el informe anterior probé por error `/api/feedback`, que no existe: el 404 era esperable. En producción las cinco responden (400 o 405 sin credenciales, nunca 500).
- **Inestabilidad de las pruebas:** en cuatro ocasiones una corrida completa falló casi entera (52 a 60 pruebas y 5 archivos a la vez) y la siguiente pasó sin tocar código. En la cuarta se guardó la salida: las 52 a 60 fallas son `Invalid Chai property: toBeInTheDocument/toBeVisible` y los 5 archivos que no cargan fallan con `Cannot read properties of undefined (reading 'config')` en `describe`. Es decir, en esos *workers* el archivo de preparación (`src/test/setup.ts`, que registra `@testing-library/jest-dom`) no llegó a aplicarse y el runner quedó a medio inicializar; no es un fallo de ninguna aserción ni de datos compartidos entre pruebas. Intentos de reproducirlo, todos verdes (184 pruebas): más de 12 corridas, con `tsc` y `eslint` en paralelo, con dos `vitest` simultáneos, y tras modificar un archivo fuente. No hay procesos Node residuales y la memoria libre era 7,8 GB de 19,4 GB. Causa raíz no determinada; no se agregó ninguna configuración especulativa. Medida: ante un fallo masivo, repetir la corrida guardando la salida (`npx vitest run > salida.txt`); si el patrón es ese (`Invalid Chai property` + `reading 'config'`), es del arranque del entorno y no del código.
- **Efecto no deseado en la QA (declarado):** `npm run dev` ejecuta `api/` en local con las credenciales de `.env.local`, por lo que la prueba visual de arrastrar un PNG de 1×1 px subió ese archivo (≈70 bytes) al bucket S3 real aunque la autenticación y Firestore fueran del emulador. No se borró (regla: nunca borrar objetos); queda sin referencia desde ningún producto y el costo es nulo. Para futuras pruebas visuales de subida se usará solo la lógica con pruebas automáticas o se evitará `.env.local` con AWS.
- **Verificación:** 184 pruebas (9 nuevas del cargador), `tsc -b`, `eslint`, build y `npm audit` en verde (ver informe).

## 14. Protección contra S3 real en pruebas y diagnóstico de Vitest (22/12/2026)

- **Origen:** la QA de la sección 13 escribió un PNG de ~70 bytes en el bucket real porque `npm run dev` ejecuta `api/` con las credenciales de `.env.local` aunque la sesión y Firestore sean del emulador. El objeto **no se eliminó** (regla: nunca borrar objetos de S3) y ningún producto lo referencia.
- **Protección de aplicación (`api/_lib/s3.ts`):** `isEmulatorEnv()` detecta `FIRESTORE_EMULATOR_HOST`, `FIREBASE_AUTH_EMULATOR_HOST` o `VITE_USE_EMULATORS=true`; en ese caso `s3Config()` devuelve `null`, la subida responde 503 y `api/image` no firma. Vercel no define esas variables, así que producción no cambia (hay una prueba que lo fija). Cubre también `scripts/migrate-images.ts` y `scripts/s3-check.ts`, que usan `s3Config()`.
- **Protección en Vitest (`src/test/setup.ts`):** se eliminan del proceso `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_SESSION_TOKEN`, `AWS_PROFILE` y `AWS_S3_BUCKET` heredados del entorno del desarrollador, y `S3Client.send` lanza «Bloqueado» salvo que la prueba lo reemplace con su propio mock (`api/_tests/images.test.ts` ya lo hace). `api/_tests/s3guard.test.ts` lo verifica, también ejecutando con variables AWS falsas en la shell.
- **Investigación de la inicialización de Vitest (5.1.2, jest-dom 8, jsdom 31):** hay una sola copia de `vitest`, `chai` y `@testing-library/dom`; `setup.ts` importa `@testing-library/jest-dom/vitest` (registra los matchers con `expect.extend`) y declara `vi.mock` con importaciones dinámicas. Los fallos observados eran de dos tipos: `Invalid Chai property: toBeX` (matchers no registrados en ese proceso) y `Cannot read properties of undefined (reading 'config')` en `describe` de 5 archivos (runner a medio inicializar). Ambos son de arranque del *worker*, no de aserciones. Dato relevante: Vitest 5 trae por defecto una caché de módulos transformados en disco (`fsModuleCache`, `node_modules/.vitest-cache`, marcada internamente como beta), compartida entre procesos; es la sospechosa principal, **pero no se pudo probar**. Experimentos sin reproducir el fallo: 6 corridas modificando `setup.ts` cada vez, 2 con caché fría (borrada), 2 con `build`+`eslint`+`tsc` en paralelo, 2 `vitest` simultáneos y las 3 corridas finales. No se desactivó la caché ni se subió ningún tiempo de espera porque no hay evidencia que lo justifique.
- **Diagnóstico agregado:** un `beforeAll` en `setup.ts` verifica que `toBeInTheDocument` exista y, si no, falla con «Preparación de pruebas incompleta: los matchers de @testing-library/jest-dom no están registrados…» (una vez por archivo, en lugar de decenas de «Invalid Chai property»). No oculta ni salta pruebas.
- **Tres corridas completas consecutivas (16:13 a 16:14):** 30 archivos y 188 pruebas en verde cada una, sin ninguna aparición de los errores anteriores; salidas guardadas en `scratchpad/corridas/corrida{1,2,3}.txt`. Estado: inestabilidad **no explicada y no reproducida** (4 apariciones en toda la sesión, ninguna en ~25 corridas posteriores).
