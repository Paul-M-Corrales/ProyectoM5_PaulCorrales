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

## 3. AWS S3

1. Crear un presupuesto con alerta antes que nada.
2. Crear el bucket (por ejemplo en `us-east-1`), con ACL deshabilitadas.
3. En "Bloquear acceso público", destildar solo las dos opciones referidas a **políticas de bucket**.
4. Política del bucket (lectura pública solo de `products/`):
   ```json
   { "Version": "2012-10-17", "Statement": [{ "Sid": "LecturaImagenes", "Effect": "Allow",
     "Principal": "*", "Action": "s3:GetObject", "Resource": "arn:aws:s3:::NOMBRE_BUCKET/products/*" }] }
   ```
5. CORS del bucket:
   ```json
   [{ "AllowedOrigins": ["http://localhost:3000", "https://TU-DOMINIO.vercel.app"],
      "AllowedMethods": ["PUT"], "AllowedHeaders": ["content-type"] }]
   ```
6. Usuario IAM sin consola, con esta política propia y su clave de acceso:
   ```json
   { "Version": "2012-10-17", "Statement": [{ "Effect": "Allow", "Action": "s3:PutObject",
     "Resource": "arn:aws:s3:::NOMBRE_BUCKET/products/*" }] }
   ```
7. Cargar `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION` y `S3_BUCKET` en Vercel.

## 4. Primer administrador

Registrarse en la tienda y ejecutar `npm run set-admin -- tu@correo.com`.

## Flujo de una imagen

1. El admin elige un archivo; el navegador valida tipo y tamaño.
2. `POST /api/presign` con el token; el servidor verifica el rol y vuelve a validar.
3. El servidor firma una URL de 60 segundos con tipo y tamaño fijos.
4. El navegador sube el archivo directo a S3.
5. La URL pública se guarda en el producto, en Firestore.

Las 121 fotos iniciales se sirven desde `public/catalog/`, así no dependen de la cuenta de AWS.
