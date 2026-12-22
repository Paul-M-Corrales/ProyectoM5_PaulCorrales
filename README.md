# Tercer Mando

E-commerce de hardware y periféricos gamer. Proyecto Integrador del Módulo 5 de Henry.

> Proyecto académico: productos, precios y pagos son de demostración.

**Producción:** pendiente de publicación en Vercel.

## Funcionalidades

- Registro e ingreso con correo o Google, sesión persistente, perfil y roles `customer` / `admin`.
- Catálogo de 121 productos en 12 categorías: filtros, búsqueda con debounce, orden y paginación con cursores.
- Favoritos y carrito persistentes por usuario; el carrito de invitado se fusiona al ingresar.
- Checkout con pago simulado, órdenes creadas en el servidor, historial y estados.
- Panel de administración: productos, categorías, órdenes, carga de imágenes a S3 y analytics.
- Opiniones y puntaje, solo para quien completó una compra.

## Stack

React 18 · TypeScript estricto · Vite · Tailwind CSS 4 · React Router · Context API + useReducer ·
Firebase Auth y Firestore · AWS S3 (bucket privado, lectura con URLs firmadas) · Vercel Functions · Vitest · React Testing Library · MSW · GitHub Actions.

## Probar en local sin cuentas

Requiere Node 20.19+ y Java 21+ (para los emuladores).

```bash
npm ci
npm run emulators            # terminal 1: Auth y Firestore locales
```

En `.env.local`:

```
VITE_USE_EMULATORS=true
FIREBASE_PROJECT_ID=demo-tercer-mando
FIRESTORE_EMULATOR_HOST=127.0.0.1:8080
FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099
```

```bash
npm run seed                 # terminal 2: carga categorías y productos
npm run dev                  # tienda + funciones de api/
npm run set-admin -- tu@correo.com   # después de registrarte en la tienda
```

La carga de imágenes necesita un bucket real; el resto funciona con los emuladores
(en ese modo las fotos del catálogo salen de `public/catalog/`).

## Imágenes en S3 (bucket privado)

Las imágenes de productos viven en un bucket privado de S3, sin acceso público. Firestore guarda solo una referencia
estable (`/api/image?key=products/…`), nunca una URL firmada, porque esas vencen.

- **Lectura:** `GET /api/image` valida la clave, firma al vuelo una URL de lectura de 6 horas y redirige (302). La
  respuesta se cachea 30 minutos en el navegador y en el CDN de Vercel, siempre por debajo de la vida de la firma.
- **Escritura (solo admin):** `POST /api/upload` recibe el archivo, verifica el rol en el servidor, valida tipo,
  tamaño (2 MB) y los bytes reales (JPG, PNG o WebP) y lo guarda sin pisar objetos. Las credenciales de AWS no salen del servidor.
- **Panel:** `ImageUploader` ofrece un área de borde discontinuo con botón «Subir imagen» / «Cambiar imagen», arrastrar y soltar,
  vista previa, barra de progreso, confirmación y mensajes de error. Es operable con teclado, bloquea «Guardar producto» mientras
  sube y, si la subida falla, conserva la imagen anterior y deja elegir de nuevo el mismo archivo.

| Comando | Qué hace |
|---|---|
| `npm run s3-check` | Comprueba configuración y acceso al bucket (solo lectura, sin imprimir secretos) |
| `npm run migrate-images` | Simulación: inventario y validación de las 121 fotos contra Firestore |
| `npm run migrate-images -- --apply` | Sube, verifica por hash y apunta cada producto a su imagen. Idempotente y reanudable |

Variables solo de servidor (en `.env.local` y en Vercel; nunca con prefijo `VITE_`): `AWS_ACCESS_KEY_ID`,
`AWS_SECRET_ACCESS_KEY`, `AWS_REGION` y `AWS_S3_BUCKET`. Detalles en [docs/configuracion.md](docs/configuracion.md).

## Configuración real

Ver [docs/configuracion.md](docs/configuracion.md). Las variables están en [.env.example](.env.example).

## Calidad

| Comando | Qué hace |
|---|---|
| `npm run lint` | ESLint, sin `any` y máximo 180 líneas por archivo |
| `npm run typecheck` | TypeScript estricto |
| `npm run test:coverage` | Pruebas unitarias, de hooks, componentes, flujos y `api/` |
| `npm run test:rules` | Reglas de Firestore contra el emulador |
| `npm run build` | Build de producción |

Resultados del 20/12/2026: 73 pruebas y 5 de reglas en verde; cobertura 93 % de líneas, 90 % de sentencias,
86 % de funciones y 81 % de ramas.

## Documentación

- [Arquitectura](docs/planificacion/01-arquitectura.md)
- [Recorrido de cada funcionalidad](docs/recorrido.md)
- [Matriz de requisitos](docs/planificacion/03-requisitos-y-aceptacion.md)
- [Bitácora de IA](docs/bitacora-ia.md)
- [Créditos de fotografías](public/catalog/credits.json) (también en `/creditos`)
