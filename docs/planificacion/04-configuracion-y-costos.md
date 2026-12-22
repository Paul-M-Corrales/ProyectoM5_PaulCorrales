# Configuración externa y costos

Costo previsto: **US$ 0**, con las condiciones de la columna final. Consultado el 20/12/2026.

| Servicio | Plan | Qué hay que configurar | Condición o riesgo |
|---|---|---|---|
| GitHub | Free | Repositorio y Actions | Gratis en repos públicos; privados tienen cupo de minutos |
| Firebase | Spark, sin tarjeta | Auth (email y Google), Firestore, reglas, índices, service account | Cupos diarios; al excederlos se corta, no cobra |
| Vercel | Hobby | Proyecto conectado a GitHub y variables | Solo uso no comercial |
| AWS S3 | Free plan (cuenta nueva) | Bucket, CORS, política, usuario IAM, presupuesto con alerta | Pide tarjeta. Ver nota |

**Nota sobre AWS.** Las cuentas nuevas reciben créditos. Con el plan gratuito, la cuenta se cierra al
terminar el plazo (6 meses) o al agotarse los créditos, y las imágenes dejarían de verse. Una cuenta
anterior o de pago cobra por uso: con este volumen serían centavos, pero no es cero.
No se activa ningún plan de pago sin tu autorización. No se usa Firebase Storage ni Cloud Functions.

Fuentes: [AWS Free Tier](https://aws.amazon.com/free/free-tier-faqs/) ·
[Vercel fair use](https://vercel.com/docs/limits/fair-use-guidelines) ·
[Firebase pricing](https://firebase.google.com/pricing)

## Variables de entorno

```
# Navegador
VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_PROJECT_ID,
VITE_FIREBASE_STORAGE_BUCKET, VITE_FIREBASE_MESSAGING_SENDER_ID, VITE_FIREBASE_APP_ID
# Solo servidor
FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY,
AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_REGION, AWS_S3_BUCKET
```

Las claves se cargan directamente en `.env.local` y en Vercel. **No las pegues en el chat.**

## Herramientas en este equipo

| Herramienta | Estado |
|---|---|
| Node 24, npm 11, Git 2.36 | Instalados |
| Vercel CLI 64 | Instalado |
| Java 21 | Instalado (emulador de Firestore) |
| Firebase CLI | Falta; se agrega como dependencia de desarrollo |
| GitHub CLI, AWS CLI | No están; no son imprescindibles |
