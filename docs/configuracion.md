# Configuración de servicios

Las claves se cargan en `.env.local` y en Vercel. Nunca se suben al repositorio ni se comparten por chat.

## 1. Firebase (plan Spark, sin tarjeta)

1. Crear un proyecto en la consola de Firebase.
2. Authentication → habilitar **Correo/contraseña** y **Google**.
3. Firestore Database → crear en modo **producción**.
4. Configuración del proyecto → agregar una app web y copiar los seis valores `VITE_FIREBASE_*`.
5. Cuentas de servicio → generar clave privada. De ese JSON salen `FIREBASE_PROJECT_ID`,
   `FIREBASE_CLIENT_EMAIL` y `FIREBASE_PRIVATE_KEY`. Guardar el archivo fuera del proyecto.
6. Publicar reglas e índices:
   ```bash
   npx -y firebase-tools@14 login
   npx -y firebase-tools@14 deploy --only firestore --project TU_PROYECTO
   ```
7. `npm run seed` con las variables de servidor en `.env.local` (sin las de emuladores).

## 2. Vercel (plan Hobby)

1. Importar el repositorio de GitHub. Framework: Vite.
2. Cargar todas las variables de `.env.example`, con `VITE_USE_EMULATORS=false`.
3. Deploy. Luego, en Firebase → Authentication → Dominios autorizados, agregar el dominio de Vercel.

## 3. AWS S3 (bucket privado)

1. Crear un presupuesto con alerta antes que nada.
2. Crear el bucket (en este proyecto: `tercer-mando-pmc-productos`, región `us-east-2`) con ACL deshabilitadas
   y **todo el acceso público bloqueado**. No hace falta política de bucket ni CORS: el navegador nunca habla con S3.
3. Usuario IAM sin consola, con una política propia limitada al bucket. Permisos que el código usa:
   ```json
   { "Version": "2012-10-17", "Statement": [
     { "Effect": "Allow", "Action": ["s3:PutObject", "s3:GetObject"], "Resource": "arn:aws:s3:::NOMBRE_BUCKET/products/*" },
     { "Effect": "Allow", "Action": "s3:ListBucket", "Resource": "arn:aws:s3:::NOMBRE_BUCKET" }] }
   ```
   `ListBucket` solo lo usan `npm run s3-check` y la migración. Nunca se pide `s3:DeleteObject`.
4. Variables, solo de servidor (en `.env.local` y en Vercel → Settings → Environment Variables, para Production y Preview):

   | Variable | Valor |
   |---|---|
   | `AWS_ACCESS_KEY_ID` | clave de acceso del usuario IAM |
   | `AWS_SECRET_ACCESS_KEY` | clave secreta (marcar como *Sensitive* en Vercel) |
   | `AWS_REGION` | `us-east-2` |
   | `AWS_S3_BUCKET` | `tercer-mando-pmc-productos` |
   | `NODE_OPTIONS` | `--experimental-require-module` (ver más abajo) |

   Nunca con prefijo `VITE_`: ese prefijo las incluiría en el código que baja al navegador.
5. Verificar: `npm run s3-check`.

### Variable `NODE_OPTIONS` (obligatoria)

Cargar también en Vercel (Production y Preview, tipo *Config*, no es un secreto):

| Variable | Valor |
|---|---|
| `NODE_OPTIONS` | `--experimental-require-module` |

Por qué: Vercel deshabilita por defecto `require()` de módulos ESM. `firebase-admin` 14 → `jwks-rsa` 4 → `jose` 6 (solo ESM) lo necesita; sin la variable, **todas** las funciones de `api/` devuelven 500 `FUNCTION_INVOCATION_FAILED` aunque las demás variables estén bien. Es la opción oficial ([documentación de Vercel](https://vercel.com/docs/functions/runtimes/node-js/advanced-node-configuration)) y permite mantener las versiones vigentes y con soporte; se descartó forzar `jose` 4 porque dejó de recibir mantenimiento. Los cambios de variables solo rigen en despliegues nuevos.

Cómo diagnosticarlo: `vercel logs --scope <equipo> -p <proyecto> -q "requestPath:/api/image"` (en Hobby los registros duran poco: generar antes una petición). Si dice `ERR_REQUIRE_ESM`, falta la variable. `api/_tests/runtime.test.ts` comprueba que las dependencias cargan con ese modo y avisa si dejara de ser necesario.

## 4. Primer administrador

Registrarse en la tienda y ejecutar `npm run set-admin -- tu@correo.com`.

## Imágenes: arquitectura

```
Admin (navegador) ── POST /api/upload (token + archivo) ──▶ api/_lib/uploadImage ──▶ S3 (PutObject, sin pisar)
Visitante         ── <img src="/api/image?key=…"> ──────────▶ api/_lib/imageRedirect ──▶ 302 a URL firmada (6 h) ──▶ S3
Firestore: products/{id}.imageUrl = "/api/image?key=products/…"   (referencia estable, sin firma)
```

> **Protección en pruebas y emuladores:** `s3Config()` devuelve `null` (S3 deshabilitado: la subida responde 503 y no se firma
> ninguna lectura) cuando existe `FIRESTORE_EMULATOR_HOST`, `FIREBASE_AUTH_EMULATOR_HOST` o `VITE_USE_EMULATORS=true`. Con emuladores
> la autenticación y Firestore son simulados pero el bucket sería el real, así que nunca se usa. Vercel no define esas variables,
> por lo que producción no cambia. En Vitest, `src/test/setup.ts` además descarta las credenciales de AWS del entorno y hace que
> `S3Client.send` falle salvo que la prueba lo reemplace.

1. El admin elige un archivo (o lo arrastra al área de carga); el navegador valida tipo y tamaño y muestra vista previa y progreso.
2. `POST /api/upload` verifica el token y el rol **en el servidor**, vuelve a validar tipo y tamaño y comprueba los
   bytes reales (firma de JPG, PNG o WebP), así un archivo renombrado se rechaza.
3. El servidor guarda `products/<uuid>.<ext>` con `IfNoneMatch: *`: nunca sobrescribe y nunca borra.
4. La referencia estable se guarda en el producto. Las URLs firmadas **no** se persisten porque vencen.
5. Al mostrar una imagen, `GET /api/image` valida la clave (solo `products/…`), firma una URL de lectura y redirige.
   La redirección se cachea 30 minutos (navegador y CDN) y la firma dura 6 horas, así nunca se sirve una vencida.

### Migración de las 121 fotos iniciales

`npm run migrate-images` (simulación) y `npm run migrate-images -- --apply` suben `public/catalog/*.jpg` como
`products/<id>-<hash8>.jpg`. Antes de tocar nada cruzan producto, archivo y crédito fotográfico; suben solo lo que falta,
vuelven a descargar cada objeto, comparan su hash y recién entonces actualizan el campo `imageUrl` del producto
(ningún otro campo). Si se corta, se vuelve a ejecutar y retoma. Los archivos originales y `credits.json` se conservan.
Las fotos ya eran JPG de hasta 800 px y 38 KB de promedio, así que se subieron sin recomprimir.
Los emuladores y `npm run seed` siguen usando `public/catalog/`: el modo local funciona sin cuenta de AWS.

### Límites conocidos

- No hay borrado de imágenes (por diseño el usuario IAM no puede borrar): reemplazar la imagen de un producto
  deja el objeto anterior en el bucket. Son unos KB por cambio; limpiar queda como tarea manual en la consola de AWS.
- Una URL firmada ya entregada sigue sirviendo hasta que vence (6 horas) aunque el producto cambie de imagen.
- El tamaño máximo (2 MB) deja margen bajo el límite de 4,5 MB de cuerpo de las Vercel Functions.
