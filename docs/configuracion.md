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
   y **todo el acceso público bloqueado**. No hace falta política de bucket. Sí hace falta **CORS** (la subida va directo del
   navegador a S3 con un POST prefirmado; la lectura sigue pasando por `/api/image`). En S3 → Permisos → Uso compartido de recursos
   entre orígenes (CORS):
   ```json
   [{ "AllowedOrigins": ["https://proyecto-m5-paul-corrales.vercel.app"],
      "AllowedMethods": ["POST"],
      "AllowedHeaders": ["*"],
      "ExposeHeaders": ["ETag"],
      "MaxAgeSeconds": 3000 }]
   ```
   Solo el dominio de producción y solo `POST`: los despliegues de vista previa de Vercel tienen otro origen y no podrán subir imágenes.

   **Paso a paso (consola de AWS):**
   1. Entrar a la consola de AWS con el usuario propietario de la cuenta (no con el usuario IAM de la aplicación, que no tiene permisos de configuración).
   2. Arriba a la derecha, comprobar que la región sea **Ohio (us-east-2)**; abrir **S3** → **Buckets** → `tercer-mando-pmc-productos`.
   3. Pestaña **Permisos** → bajar hasta **Uso compartido de recursos entre orígenes (CORS)** → **Editar**.
   4. Pegar exactamente el JSON de arriba (reemplaza cualquier contenido previo; si ya había reglas, conservarlas dentro del mismo arreglo) → **Guardar cambios**.
   5. Comprobar que **Bloquear todo el acceso público** siga en *Activado* (no se modifica) y que no se agregó ninguna política de bucket.
   6. Verificación sin escribir nada: `npm run s3-flow-check` (vista previa). Con CORS aplicado y tu autorización, la prueba real es
      `npm run s3-flow-check -- --confirmar-escritura` (ver [Prueba controlada](#prueba-controlada-contra-s3-real)). Cambiar el CORS no cuesta nada y no toca ningún objeto.
   Para probar en `localhost` contra un bucket real habría que agregar ese origen, algo que no se recomienda (ver la protección más abajo).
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
Admin (navegador) ─1─ POST /api/upload {tipo, tamaño} ──▶ verifica token y rol ──▶ POST prefirmado (60 s) a products/uploads/<uuid>.<ext> + reserva
                  ─2─ POST multipart directo a S3 ──────▶ S3 aplica la política: clave, tipo exacto y 1 B a 2 MB
                  ─3─ POST /api/upload-confirm {key} ───▶ verifica el objeto y COPIA esa versión (por ETag) a products/<uuid>.<ext>
Visitante         ── <img src="/api/image?key=…"> ──────▶ api/_lib/imageRedirect ──▶ 302 a URL firmada de lectura (6 h) ──▶ S3
Firestore: products/{id}.imageUrl = "/api/image?key=products/<uuid>.<ext>"   (referencia estable, sin firma, a la copia definitiva)
           uploads/{uuid} = { uid, key (zona de paso), finalKey, contentType, status: pending | ready | rejected }   (solo el servidor lo usa)
```

> **Protección en pruebas y emuladores:** `s3Config()` devuelve `null` (S3 deshabilitado: la subida responde 503 y no se firma
> ninguna lectura) cuando existe `FIRESTORE_EMULATOR_HOST`, `FIREBASE_AUTH_EMULATOR_HOST` o `VITE_USE_EMULATORS=true`. Con emuladores
> la autenticación y Firestore son simulados pero el bucket sería el real, así que nunca se usa. Vercel no define esas variables en
> modo emulador, por lo que producción no cambia. En Vitest, `src/test/setup.ts` además descarta las credenciales de AWS del entorno y hace que
> `S3Client.send` falle salvo que la prueba lo reemplace.

**Por qué POST prefirmado y no PUT prefirmado.** Ambos cumplen la consigna (el navegador sube directo a S3 con una autorización generada por una
función serverless). Se eligió POST porque su política admite `content-length-range`: es la forma documentada por AWS de que **S3 rechace**
archivos de más de 2 MB o vacíos aunque el cliente esté manipulado ([POST Policy](https://docs.aws.amazon.com/AmazonS3/latest/API/sigv4-HTTPPOSTConstructPolicy.html)).
Con PUT el límite solo se logra firmando el `Content-Length` que declara el propio cliente. El POST también fija la clave exacta y el tipo exacto.
**Protección contra reescritura (zona de paso + copia definitiva).** Un POST prefirmado no admite `If-None-Match`, y mientras la firma está vigente
(60 s) quien la tiene puede volver a escribir la misma clave; una reserva en Firestore no lo impide en S3. Por eso la clave firmada es solo una **zona de paso**
(`products/uploads/<uuid>.<ext>`) que la aplicación nunca sirve ni guarda en un producto (`isProductKey` no la acepta). `/api/upload-confirm` lee la cabecera,
verifica tamaño, tipo y bytes, y **copia esa versión exacta** (`CopySourceIfMatch` = su ETag) a la clave definitiva `products/<uuid>.<ext>`, que **nunca se firma**.
Lo que se escriba después en la zona de paso no cambia la imagen publicada, y si el archivo cambia entre la verificación y la copia, S3 responde 412 y la carga se rechaza.
Regresión: `api/_tests/uploadOverwrite.test.ts`. Las imágenes existentes (`products/<id>-<hash>.jpg`) no se tocan.

1. El admin elige un archivo (o lo arrastra al área de carga); el navegador valida tipo y tamaño y muestra vista previa y progreso.
2. `POST /api/upload` verifica el token y el rol **en el servidor**, vuelve a validar tipo y tamaño, genera `products/uploads/<uuid>.<ext>` (zona de paso)
   y devuelve un POST prefirmado de 60 s con condiciones de bucket, clave, `Content-Type` y `content-length-range 1..2 MB`.
3. El navegador envía el archivo directo a S3 (el servidor nunca lo recibe, así que no pesa el límite de 4,5 MB de Vercel).
4. `POST /api/upload-confirm` lee los primeros 32 bytes del objeto, comprueba tamaño real, tipo guardado y bytes (firma de JPG, PNG o WebP),
   copia la versión verificada a `products/<uuid>.<ext>`, marca la reserva como `ready` y devuelve la referencia estable a esa copia. Un objeto rechazado queda sin referencia: la aplicación nunca borra.
5. La referencia estable se guarda en el producto. Las URLs firmadas **no** se persisten porque vencen.
6. Al mostrar una imagen, `GET /api/image` valida la clave (solo `products/…`), firma una URL de lectura y redirige.
   La redirección se cachea 30 minutos (navegador y CDN) y la firma dura 6 horas, así nunca se sirve una vencida.

Permisos: no cambian. El firmante necesita `s3:PutObject` (S3 lo comprueba al recibir el POST y al copiar) y `s3:GetObject` (verificación y origen de la copia); ambos ya están en la política sobre `products/*`. No hace falta `DeleteObject`.

### Prueba controlada contra S3 real

`scripts/s3-flow-check.ts` (`npm run s3-flow-check`) es la única herramienta que escribe en el bucket a propósito. Sin parámetros solo muestra el plan; con `--confirmar-escritura` ejecuta contra el bucket real: preflight CORS (origen de producción y otro ajeno), POST válido de un PNG de 1×1, lectura de cabecera, copia con ETag erróneo (debe fallar) y correcto, reescritura de la zona de paso con la firma vigente (la copia definitiva no debe cambiar), POST de más de 2 MB y de un tipo distinto del firmado (S3 debe rechazarlos). No usa Firestore ni toca productos, se niega a correr si hay variables de emulador y no borra nada: deja a lo sumo 2 objetos de ~70 bytes (`products/uploads/<uuid>.png` y `products/verificacion-<uuid>.png`). Debe correrse en una terminal sin variables de emulador y recién después de aplicar CORS.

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
- Un objeto subido pero rechazado (o nunca confirmado) permanece en el bucket sin referencia; limpiar queda como tarea manual.
- La subida con el flujo prefirmado solo se ejerció con pruebas automáticas y con la firma generada offline: hace falta aplicar el CORS de arriba y probarla una vez contra el bucket real.
