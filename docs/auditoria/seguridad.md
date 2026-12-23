# Auditoría de seguridad

Fecha: 22/12/2026. Alcance: reglas de Firestore, funciones de `api/`, autenticación y roles, flujo de imágenes, secretos, historial de Git, bundle,
configuración de Vercel y protección de servicios reales durante las pruebas. No se imprimió ningún secreto ni se escribió en producción.

## Resultado resumido

| Área | Resultado |
|---|---|
| Aislamiento entre usuarios (perfil, carrito, favoritos, órdenes) | Correcto, con 8 pruebas de reglas contra el emulador |
| Escalamiento de privilegios | Correcto: nadie puede darse `admin`; el rol solo se asigna con `npm run set-admin` (Admin SDK) |
| Manipulación de precios y cantidades | Correcta: el servidor ignora precios del cliente y valida cantidades |
| Concurrencia sobre stock | Correcta, verificada contra el emulador real de Firestore |
| Secretos en Git, historial y bundle | Sin hallazgos |
| Política de contraseñas en Firebase | **Hallazgo abierto** (solo frontend); requiere decisión del propietario |
| Subida de imágenes | Rediseñada con POST prefirmado; **pendiente aplicar CORS y probar contra S3 real** |
| Dependencias | `npm audit`: 0 vulnerabilidades |

## Reglas de Firestore (`firestore.rules`)

- `users/{uid}`: lectura solo del dueño. Al crear, el rol debe ser `customer` y solo se admiten los campos `email`, `displayName`, `role`, `createdAt`. Al actualizar, solo `displayName` (hasta 80 caracteres).
- `carts/{uid}` y `users/{uid}/favorites/*`: solo el dueño; el carrito admite hasta 30 líneas.
- `products` y `categories`: lectura pública; escritura solo si el documento del usuario dice `role == 'admin'`; el producto exige precio entero > 0 y stock entero ≥ 0.
- `orders`: lectura del dueño o de un admin; **escritura prohibida a todos los clientes**. Solo el servidor crea órdenes y cambia estados.
- `reviews`: lectura pública; escritura prohibida (solo el servidor).
- `uploads/{id}` (autorizaciones de subida): sin regla, por lo tanto denegado a todos; `tests/rules/uploads.rules.test.ts` lo comprueba para administrador, cliente y visitante.
- Todo lo no listado queda denegado por defecto.

## Funciones serverless (`api/`)

- Cada función pasa por `api/_lib/http.ts`: exige `Authorization: Bearer <ID token>`, lo verifica con Firebase Admin y **lee el rol desde Firestore en cada petición**; el rol no viaja en el token ni lo decide el cliente.
- `orders`: valida el cuerpo (`parseOrderRequest`), lee precios y stock reales dentro de una transacción, rechaza productos inactivos o sin stock, calcula el total y usa la clave de idempotencia como parte del id de la orden.
- `order-status`: solo admin, transiciones válidas, devolución de stock al cancelar dentro de la misma transacción.
- `reviews`: exige una compra completada del producto; puntaje entero de 1 a 5.
- `upload` y `upload-confirm`: solo admin; ver más abajo.
- Los errores internos devuelven un mensaje genérico y el detalle se registra en el servidor; las pruebas verifican que no se filtran ARN ni mensajes de AWS.

## Imágenes y AWS

- Bucket privado, acceso público bloqueado, ACL deshabilitadas. Usuario IAM con permisos sobre `products/*` (`PutObject`, `GetObject`) y `ListBucket` solo para scripts; sin `DeleteObject`.
- Subida: POST prefirmado de 60 s con condiciones de clave exacta, tipo exacto y `content-length-range 1..2 MB` (lo aplica S3, no el navegador). El servidor no recibe la imagen.
- Verificación posterior: tamaño real, tipo guardado y firma de bytes (JPG, PNG, WebP). Una reserva de un solo uso en `uploads/{id}` liga la autorización al administrador que la pidió, y el objeto verificado se **copia** (por ETag) a una clave definitiva que nunca se firma.
- Lectura: `/api/image` valida la clave (`products/<id>.<ext>`) y redirige a una URL firmada de lectura; Firestore guarda solo la referencia estable.
- Reescritura con firma vigente: **corregido (22/12)**. Mientras el POST prefirmado está vigente (60 s), la clave firmada puede reescribirse (S3 no admite `If-None-Match` en POST) y una reserva en Firestore no lo impide. Ahora la clave firmada es una zona de paso (`products/uploads/`) que nunca se sirve; `upload-confirm` copia la versión verificada a `products/<uuid>.<ext>`, que no se firma. Cubierto por `api/_tests/uploadOverwrite.test.ts` (reescribir tras confirmar no cambia la imagen; cambio entre verificación y copia → 412 → rechazo). Sin permisos nuevos.
- Un objeto subido y rechazado, o nunca confirmado, queda en el bucket sin referencia (la aplicación nunca borra).

## Protección de servicios reales durante las pruebas

- `api/_lib/s3.ts`: con `FIRESTORE_EMULATOR_HOST`, `FIREBASE_AUTH_EMULATOR_HOST` o `VITE_USE_EMULATORS=true`, S3 queda deshabilitado (503). Nació de un incidente real: una prueba visual con emuladores escribió un archivo de ~70 bytes en el bucket real (ver [bitácora, entradas 13 y 14](../bitacora-ia.md)). El archivo no se borró.
- `src/test/setup.ts`: elimina las credenciales AWS heredadas del entorno y hace que `S3Client.send` falle salvo que la prueba lo reemplace. `api/_tests/s3guard.test.ts` lo verifica.
- Las pruebas de Firebase usan emuladores o dobles; ninguna usa el proyecto real.

## Secretos

- `.gitignore` excluye `.env`, `.env.*` (salvo `.env.example`), `*.log`, `service-account*.json`, `coverage`, `dist`. Se comprobó con `git check-ignore`.
- Historial completo (`git log --all -p`): 0 coincidencias de claves de acceso de AWS, claves privadas PEM, `AWS_SECRET_ACCESS_KEY=` con valor o `private_key` de cuentas de servicio; ningún archivo `.env`, `.pem` ni cuenta de servicio fue agregado jamás.
- Bundle de producción (`dist/`): ninguna clave privada ni cuenta de servicio. Aparece **una** clave `AIza…`: es la clave de la app web de Firebase, que es configuración pública por diseño (identifica el proyecto, no autoriza: la protección son las reglas y los tokens). Recomendación opcional para el propietario: restringirla por referente HTTP en Google Cloud Console.
- Vercel: las 15 variables existen (nombres verificados con `vercel env ls`); las de servidor no llevan prefijo `VITE_`. `NODE_OPTIONS` es de tipo *Config* porque no es un secreto.
- Autoría del historial: 32 commits, un único autor, ninguna línea `Co-authored-by` ni marca de generación automática.

## Configuración de Vercel

`vercel.json` agrega `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` y `Referrer-Policy: strict-origin-when-cross-origin`. No hay `Content-Security-Policy`: es una mejora opcional, no un defecto demostrable en el alcance académico.

## Pendientes

| Prioridad | Pendiente |
|---|---|
| Importante | Política de contraseñas en Firebase (decisión del propietario; ver cumplimiento, diferencia 2) |
| Bloqueante para publicar la nueva subida | CORS del bucket y una prueba real autorizada |
| Opcional | Restringir la clave web de Firebase por referente; encabezado CSP; limitar la tasa de las funciones |
