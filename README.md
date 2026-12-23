# TERCER MANDO

**Tercer Mando** es una tienda online de hardware y periféricos gamer: teclados, mouse, auriculares, monitores, placas de video, procesadores, memorias, sillas, gabinetes, joysticks, almacenamiento y accesorios.
Es una aplicación de una sola página (SPA) con React y TypeScript, con autenticación y base de datos en Firebase, funciones serverless en Vercel y almacenamiento privado de imágenes en AWS S3.

---

## 🌐 Demo en producción

**🎮 [Abrir Tercer Mando](https://proyecto-m5-paul-corrales.vercel.app/)**

`https://proyecto-m5-paul-corrales.vercel.app/` — se despliega automáticamente desde la rama `main` de este repositorio.

> Proyecto académico: los productos, los precios y los pagos son de demostración. No se cobra nada ni se piden datos de tarjeta.

---

## 🎮 El concepto

Quise construir el tipo de tienda en la que a mí me gustaría comprar mi próximo teclado: un catálogo grande, búsqueda rápida, un carrito que no pierde lo que agregué y una compra que no se rompe si hago doble clic.
El nombre viene de una idea simple: en el control de una consola, el «tercer mando» es el que se suma cuando llega alguien más a jugar.

La identidad es gamer: fondo oscuro, naranja como color de acento, tipografías Chakra Petch y Figtree, y una ilustración de fondo distinta para cada categoría del catálogo y para las pantallas principales (ingreso, carrito, favoritos, checkout, mis compras y perfil).

El objetivo técnico fue armar un comercio electrónico **moderno, funcional y seguro**, donde las decisiones importantes (el precio, el stock, los permisos, la subida de imágenes) las toma el servidor y no el navegador.
Todo el catálogo —121 productos en 12 categorías— usa fotografías de licencia libre; los créditos están en [`public/catalog/credits.json`](public/catalog/credits.json) y en la pantalla `/creditos`.

---

## ✨ Funcionalidades

### Autenticación
- Registro e ingreso con correo y contraseña, e ingreso con Google.
- Sesión persistente: recargar la página no cierra la sesión.
- Roles `customer` y `admin`; rutas protegidas en el navegador y verificación de token y rol en el servidor.
- Política de contraseñas en el formulario: mínimo 6 caracteres, una mayúscula y un símbolo (ver [limitaciones](#️-limitaciones-conocidas)).

### Catálogo
- 121 productos y 12 categorías leídos desde Firestore.
- Filtro por categoría, búsqueda por cualquier palabra con *debounce* de 400 ms y orden por nombre o precio.
- Paginación con cursores de Firestore: 24 productos por página y botón «Ver más productos».
- Detalle con especificaciones, disponibilidad y stock; los productos inactivos no aparecen ni se pueden comprar.
- Fondo ilustrado distinto por categoría, sin recargar la página.
- El stock visible se mantiene al día sin recargar: después de una compra, una cancelación o una edición de producto, el catálogo vuelve a leer lo que ya mostraba (con los mismos filtros, orden y búsqueda) al volver a abrirlo.

### Favoritos
- Se guardan por usuario en Firestore y no se ven entre cuentas.
- Aviso al agregar o quitar, con el nombre del producto; si no hay sesión, el botón lleva a ingresar.

### Carrito
- Estado global con Context API y `useReducer`.
- Agregar, quitar, cambiar cantidades y total exacto en pesos enteros; la cantidad nunca supera el stock ni las 10 unidades por compra.
- Persistencia por usuario en Firestore y, para invitados, en `localStorage`; al ingresar se fusionan ambos.
- Contador dinámico en el ícono del carrito del header.

### Checkout
- Formulario de envío y **modal «Revisá tu compra»** con comprador, datos de envío, productos, total y aviso de demostración.
- La orden se crea solo al confirmar; el botón se bloquea para evitar envíos dobles.
- «Modificar mis datos» vuelve al formulario sin perder lo escrito.

### Compras
- Pantalla «Compra registrada» con número de orden, fecha, total y estado (queda **pendiente**: no se simula un pago aprobado).
- Historial «Mis compras» y detalle de cada orden.

### Perfil
- Nombre editable, correo y rol visibles.

### Administración (solo `admin`)
- Layout propio con navegación lateral.
- CRUD de productos con validación de precio y stock, y gestión de categorías.
- Carga de imágenes con arrastrar y soltar (ver [Imágenes](#️-almacenamiento-de-imágenes-en-aws-s3)).

### Gestión de órdenes
- Listado con filtro por estado y cambio de estado con transiciones válidas:
  `pending → processing → completed`, y cancelación hasta antes de completar.

### Gestión de stock
- El stock se descuenta dentro de una transacción al crear la orden y se devuelve al cancelarla.
- Alerta de stock bajo en el panel de analytics.

### Imágenes
- Bucket privado de S3; lectura con URLs firmadas que vencen; subida directa desde el navegador con un POST prefirmado de 60 s.

### Analytics (extra)
- Ventas, órdenes por estado, productos más vendidos y stock bajo.

### Reviews (extra)
- Puntaje de 1 a 5 y comentario, solo para quien tiene una compra completada del producto; una por usuario y producto, con promedio calculado en una transacción.

### Funcionalidades adicionales respecto de la consigna
Notificaciones accesibles (*toasts*), modal de revisión de compra, idempotencia de órdenes, fondos dinámicos por categoría, favoritos, búsqueda por cualquier palabra, protección contra el uso de AWS real durante las pruebas,
pruebas de concurrencia contra el emulador de Firestore y una auditoría documentada de cumplimiento y seguridad.

---

## 🤖 Uso de Inteligencia Artificial y metodología de desarrollo

Esta sección cuenta, en primera persona, cómo usé la IA en este proyecto. La aplicación **no usa IA durante la experiencia de compra**: la IA fue una herramienta de desarrollo, planificación, revisión y control de calidad.

### Herramientas

**Claude Code y PMC Harness son el núcleo de mi proceso de desarrollo**; ChatGPT fue un apoyo complementario fuera del repositorio.

- **Claude Code** (Anthropic): el agente que escribe código, ejecuta comandos y pruebas en mi repositorio, bajo mis instrucciones y con permisos que yo controlo.
- **PMC Harness** — *herramienta de mi propia autoría*: un arnés de desarrollo asistido por IA que diseñé y publiqué yo ([repositorio](https://github.com/Paul-M-Corrales/PMC-Harness)). Organiza el trabajo con agentes de Claude Code mediante *skills* (planificar, implementar, revisar, probar en navegador y guardar contexto), siete agentes especialistas opcionales, herramientas en Python y un *hook* de resguardo opcional.
  Su flujo es: orientarse leyendo las instrucciones del proyecto, planificar si es complejo, implementar en etapas pequeñas, correr las verificaciones, revisar el diff e informar qué se verificó y qué no.
  Es texto de instrucciones más herramientas: **no es un entorno de ejecución que obligue al modelo a obedecer**; por eso las pruebas automáticas y mi revisión son lo que realmente valida el resultado.
- **ChatGPT** (declaración mía; no hay registro de esas conversaciones en este repositorio y por eso no las uso como evidencia): lo usé como mentor técnico para interpretar la consigna, preparar prompts, revisar los informes de Claude Code, evaluar decisiones arquitectónicas, detectar problemas y supervisar el avance del desarrollo. No escribió código dentro del repositorio.

### Qué parte de PMC Harness usé

- El **flujo de trabajo de PMC** (orientar, implementar por etapas, verificar, revisar, informar), conducido desde la sesión principal de Claude Code; varios de mis pedidos lo piden de forma explícita («Utilizá PMC»).
- La skill **`qa-browser`**, para las verificaciones visuales y de flujos en sesiones aisladas de Chrome sobre direcciones locales.
- No delegué trabajo en los agentes especialistas (`pmc-frontend`, `pmc-backend`, `pmc-qa`, etc.) ni uso el *hook* de resguardo opcional: solo describo lo que usé de verdad.

### Quién hizo qué

| | |
|---|---|
| **Yo (propietario)** | Con apoyo de ChatGPT como mentor, definí el producto y sus límites, escribí cada pedido, tomé las decisiones de diseño y de arquitectura, aprobé o rechacé cada entrega, fijé las restricciones (presupuesto de US$ 0, no exponer credenciales, no borrar objetos de S3, no commitear sin mi aprobación) y detecté desviaciones respecto de la consigna. |
| **La IA propone** | Alternativas, diagnósticos, riesgos y plan de pruebas. Ejemplo: advertir que las reglas de Firestore del ejemplo de clase permitían un total falso en una orden. |
| **Claude Code implementa** | Código, pruebas, scripts, documentación y verificaciones, dentro del alcance que le dejo. |
| **La revisión** | Leo los resultados, miro las pantallas, rechazo lo que no me convence y pido evidencia: pruebas, mediciones, capturas. |
| **Qué valida las decisiones** | 220 pruebas automáticas, pruebas de reglas y de concurrencia contra emuladores, `typecheck`, `lint`, build, auditoría de dependencias y Lighthouse. |

### Intervenciones documentadas

Elegí siete intervenciones que muestran decisiones de arquitectura, seguridad, testing y resolución de problemas. Los pedidos reales están transcriptos en [`docs/ia/prompts-verificados.md`](docs/ia/prompts-verificados.md);
donde solo existe un resumen (sesiones sin registro conservado) lo indico. El historial completo —con cada intento, corrección y diagnóstico— está en la [bitácora de IA](docs/bitacora-ia.md) y en las [auditorías](docs/auditoria/).

| # | Momento | Herramienta | Problema o solicitud | Decisión técnica | Evidencia |
|---|---|---|---|---|---|
| 1 | Arquitectura (20/12) | Claude Code con PMC · *resumen en bitácora* | Proponer una arquitectura modular a partir de los apuntes y del brief | Mía: las órdenes las crea una función serverless con clave de idempotencia, porque las reglas del ejemplo de clase permitían un total falso | [`docs/planificacion/01-arquitectura.md`](docs/planificacion/01-arquitectura.md), `api/_lib/createOrder.ts` |
| 2 | Firebase real, roles y permisos (21/12) | Claude Code con PMC | Integrar Firebase de verdad, asignar el rol administrador y aislar los datos entre cuentas | Rol y propiedad verificados en las reglas y en el servidor; contraseñas validadas en el formulario (ver [limitaciones](#️-limitaciones-conocidas)) | Pedidos «Integración real de Firebase» y «Roles, aislamiento…» transcriptos; 14 comprobaciones con dos cuentas reales; `tests/rules` |
| 3 | Imágenes en AWS S3 (21/12) | Claude Code con PMC | Migrar las 121 fotos a un bucket privado sin subir nada a mano | Referencias estables en Firestore (nunca URLs firmadas), verificación por hash antes de actualizar y migración reanudable | Pedido «Integración real de AWS S3» transcripto; `scripts/migrate-images.ts` |
| 4 | Subida con URLs prefirmadas (22–23/12) | Claude Code con PMC | La consigna exige que el navegador suba directo a S3 con una URL generada por una función de Vercel | POST prefirmado (S3 mismo limita a 2 MB) y la imagen verificada se copia a una clave definitiva que nunca se firma, de modo que reescribir lo subido no la altera | Pedido «Auditoría final…» transcripto; `api/_tests/uploadOverwrite.test.ts`; verificación contra el S3 real, 10 de 10 ([testing](docs/auditoria/testing-y-calidad.md)) |
| 5 | Pruebas de concurrencia y reglas (22/12) | Claude Code con PMC | Demostrar que dos compradores no pueden llevarse la misma unidad | Pruebas contra el emulador de Firestore: 3 unidades contra 8 compradores simultáneos, órdenes duplicadas y cancelaciones simultáneas | `tests/integration/orders.concurrency.test.ts`, `tests/rules` |
| 6 | Aislamiento de las pruebas (22/12) | Claude Code con PMC | Garantizar que ninguna prueba ni emulador pueda usar AWS real | S3 se deshabilita con variables de emulador; Vitest descarta credenciales y bloquea el envío de comandos a S3 | Pedido «Protección de AWS real…» transcripto; `api/_lib/s3.ts`, `api/_tests/s3guard.test.ts` |
| 7 | Stock siempre al día (23/12) | Claude Code con PMC · *resumen: el pedido no está transcripto aparte* | El catálogo mostraba el stock anterior después de comprar | Aviso centralizado de cambios confirmados y relectura ordenada al volver al catálogo, sin listeners por tarjeta ni datos optimistas | 16 pruebas de regresión y verificación en navegador sobre emuladores ([testing](docs/auditoria/testing-y-calidad.md)) |

---

## 🛠️ Tecnologías utilizadas

| Categoría | Tecnologías |
|---|---|
| **Frontend** | React 18, TypeScript estricto, Vite 8, React Router 7, Tailwind CSS 4 |
| **Manejo de estado** | Context API y `useReducer` (carrito), contextos de autenticación, favoritos, catálogo y notificaciones; hooks propios |
| **Backend y Serverless** | Vercel Functions (Node.js) en `api/`: órdenes, estados, reseñas, subida e imágenes |
| **Autenticación** | Firebase Authentication (correo y contraseña, Google) y verificación de ID tokens con Firebase Admin |
| **Base de datos** | Cloud Firestore con reglas de seguridad, índices compuestos y transacciones |
| **Almacenamiento de imágenes** | AWS S3 (bucket privado), URLs firmadas de lectura y POST prefirmado de subida (`@aws-sdk/client-s3`, `s3-request-presigner`, `s3-presigned-post`) |
| **Testing** | Vitest, React Testing Library, user-event, MSW, jsdom, `@firebase/rules-unit-testing`, emuladores de Firebase, cobertura v8 |
| **Deployment** | Vercel (despliegue automático desde GitHub) |
| **Control de versiones** | Git y GitHub, GitHub Actions para la integración continua |
| **Calidad** | ESLint (`no-explicit-any`, máximo de líneas por archivo), `tsc` en modo estricto, `npm audit`, Lighthouse |
| **Desarrollo asistido por IA** | Claude Code, PMC Harness, ChatGPT (apoyo complementario) |

---

## 🧠 Arquitectura del proyecto

El navegador nunca decide por sí solo lo que importa: lee datos públicos directamente de Firestore (con reglas), y toda escritura sensible —órdenes, estados, reseñas, subida de imágenes— pasa por una función serverless que verifica el token y el rol.

### 1. Arquitectura general

```mermaid
flowchart LR
  U[Navegador<br/>React + TypeScript] -->|lecturas con reglas| FS[(Cloud Firestore)]
  U -->|ID token| AU[Firebase Auth]
  U -->|Bearer token| API[Vercel Functions<br/>api/]
  API -->|Admin SDK| FS
  API -->|verifica token| AU
  API -->|URLs firmadas| S3[(AWS S3<br/>bucket privado)]
  U -->|POST prefirmado de 60 s| S3
  U -->|GET /api/image| API
```

### 2. Autenticación y roles

```mermaid
sequenceDiagram
  participant N as Navegador
  participant A as Firebase Auth
  participant F as Firestore
  participant V as api/
  N->>A: ingresar (correo/contraseña o Google)
  A-->>N: ID token
  N->>F: leer users/{uid} (rol)
  N->>V: petición con Authorization: Bearer
  V->>A: verifyIdToken
  V->>F: leer rol en users/{uid}
  V-->>N: 200 / 401 sin sesión / 403 sin permiso
```

El rol vive en Firestore y las reglas impiden que un usuario se lo cambie; `ProtectedRoute` solo mejora la experiencia, la autorización real está en las reglas y en `api/`.

### 3. Carrito (Context + `useReducer`)

```mermaid
flowchart TD
  UI[Componentes] -->|useCart| P[CartProvider]
  P --> R[cartReducer<br/>loaded · add · setQuantity · remove · clear]
  P --> H[useCartPersistence]
  H -->|invitado| LS[(localStorage)]
  H -->|con sesión| FC[(carts/uid)]
  P --> PR[useProductsById<br/>precio y stock vigentes]
  PR --> SEL[selectors: total · cantidad · problemas]
```

### 4. Checkout, transacción y stock

```mermaid
sequenceDiagram
  participant N as Navegador
  participant V as POST /api/orders
  participant F as Firestore (transacción)
  N->>N: modal «Revisá tu compra»
  N->>V: items + envío + clave de idempotencia
  V->>F: orders/{uid}_{clave} ¿existe?
  alt ya existe
    F-->>V: la orden previa
  else nueva
    V->>F: leer productos, validar activo y stock
    V->>F: descontar stock, calcular total en el servidor, crear orden
  end
  V-->>N: número de orden (estado pendiente)
  N->>N: vaciar carrito
```

### 5. Carga y lectura de imágenes

```mermaid
sequenceDiagram
  participant N as Navegador (admin)
  participant V as api/upload y api/upload-confirm
  participant F as Firestore uploads/{id}
  participant S as S3 privado
  N->>V: {contentType, size}
  V->>F: reserva de un solo uso (uid, claves, tipo)
  V-->>N: POST prefirmado (60 s, 1 B–2 MB, tipo exacto) a products/uploads/…
  N->>S: POST multipart directo (con progreso)
  N->>V: {key}
  V->>S: GetObject Range 0-31 (y ETag)
  V->>V: tamaño, Content-Type y firma mágica
  V->>S: CopyObject solo si el ETag no cambió → products/uuid.ext (clave que nunca se firma)
  V->>F: reserva ready (o rejected)
  V-->>N: imageUrl = /api/image?key=products/uuid.ext
  Note over N,S: Lectura: GET /api/image → 302 a URL firmada que vence
```

### 6. Deployment

```mermaid
flowchart LR
  D[Desarrollo local] -->|git push| G[GitHub main]
  G --> CI[GitHub Actions<br/>typecheck · lint · tests · reglas · integración · build]
  G -->|integración Git| VC[Vercel]
  VC --> W[Estáticos Vite + funciones api/]
  W --> FS[(Firestore)]
  W --> S3[(S3)]
```

---

## 📁 Estructura de carpetas

```
tercer-mando/
├── api/                    # Funciones serverless de Vercel
│   ├── _lib/               # Lógica: createOrder, changeStatus, saveReview, uploadImage, confirmUpload, s3, http…
│   ├── _tests/             # Pruebas de la API (Firestore simulado, S3 simulado)
│   ├── orders.ts · order-status.ts · reviews.ts
│   ├── upload.ts · upload-confirm.ts · image.ts
├── docs/
│   ├── auditoria/          # Cumplimiento, seguridad, testing y calidad
│   ├── ia/                 # Prompts verificados
│   ├── identidad/ · planificacion/
│   └── bitacora-ia.md · configuracion.md · recorrido.md
├── public/                 # Catálogo local (modo emulador), créditos, robots.txt
├── scripts/                # seed, set-admin, migración de imágenes, s3-check, dev-api
├── src/
│   ├── components/         # admin · checkout · commerce · feedback · layout · ui
│   ├── config/             # firebase y fondos
│   ├── contexts/           # auth · cart · catalog · favorites · toast
│   ├── hooks/ · pages/ · routes/
│   ├── services/           # Acceso a Firestore y a la API
│   ├── types/ · utils/ · styles/ · test/
├── tests/
│   ├── rules/              # Reglas de Firestore contra el emulador
│   └── integration/        # Concurrencia de órdenes contra el emulador
├── firestore.rules · firestore.indexes.json · firebase.json · vercel.json
└── vite.config.ts · vitest.*.config.ts · eslint.config.js
```

---

## 🔎 Descripción de archivos y módulos principales

| Ruta | Responsabilidad |
|---|---|
| `src/contexts/AppProviders.tsx` | Compone los proveedores globales: notificaciones, sesión, favoritos, carrito y catálogo. |
| `src/contexts/cart/cartReducer.ts` | Reducer puro del carrito: limita cada cantidad al stock y a 10 unidades, y fusiona carritos. |
| `src/contexts/cart/useCartPersistence.ts` | Guarda el carrito en `localStorage` (invitado) o en `carts/{uid}` y los fusiona al ingresar. |
| `src/contexts/catalog/catalogReducer.ts` | Filtros, orden y paginación con cursores. |
| `src/services/*.ts` | Única capa que habla con Firestore y con `api/`; los componentes no lo hacen directamente. |
| `src/services/upload.service.ts` | Pide el POST prefirmado, sube a S3 con progreso y confirma. |
| `src/utils/image-sniff.ts` | Reconoce JPG, PNG y WebP por sus primeros bytes (compartido con el servidor). |
| `src/components/admin/ImageUploader.tsx` | Carga con arrastrar y soltar, vista previa, progreso y errores. |
| `src/components/checkout/ConfirmPurchaseModal.tsx` | Revisión final antes de crear la orden. |
| `api/_lib/createOrder.ts` | Transacción de compra: valida, descuenta stock y calcula el total en el servidor. |
| `api/_lib/changeStatus.ts` | Transiciones de estado válidas; la cancelación devuelve el stock. |
| `api/_lib/saveReview.ts` | Reseña única por usuario y producto con compra completada. |
| `api/_lib/uploadImage.ts` · `confirmUpload.ts` | Emisión del POST prefirmado y verificación posterior. |
| `api/_lib/s3.ts` | Cliente S3; se desactiva si hay emuladores o pruebas activas. |
| `api/_lib/http.ts` | Manejo común: método, token, rol y errores sin filtrar detalles. |
| `firestore.rules` | Permisos por colección, validaciones y bloqueo de escrituras sensibles desde el cliente. |

---

## 🔄 Manejo del estado global

Los proveedores se anidan en este orden, porque cada uno depende del anterior (el carrito necesita la sesión y el catálogo necesita el carrito para mostrar disponibilidad):

```tsx
<ToastProvider>
  <AuthProvider>
    <FavoritesProvider>
      <CartProvider>
        <CatalogProvider>{children}</CatalogProvider>
      </CartProvider>
    </FavoritesProvider>
  </AuthProvider>
</ToastProvider>
```

Cada contexto se consume con un hook que falla de forma clara si se usa fuera de su proveedor:

```ts
export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart debe usarse dentro de CartProvider");
  return context;
}
```

El reducer del carrito es una función pura que nunca deja una cantidad por encima del stock ni de 10:

```ts
const clamp = (quantity: number, stock: number) =>
  Math.max(0, Math.min(Math.trunc(quantity), stock, MAX_QUANTITY));
```

**Frescura del catálogo.** El catálogo se lee por páginas con `getDocs` y vive en un contexto que sobrevive a la navegación, así que antes de la corrección de diciembre mostraba el stock de la primera lectura hasta recargar la página (detectado en mis pruebas manuales en producción). Ahora los servicios que cambian stock o productos (`createOrder`, `changeOrderStatus`, `createProduct`, `updateProduct`, `deleteProduct`) avisan, solo después de una operación confirmada, mediante `src/services/catalogSync.ts`. El `CatalogProvider` tiene un único oyente, marca el catálogo como viejo y `CatalogPage` lo relee desde el servidor al mostrarse (la misma extensión, filtros, orden y búsqueda; sin pantalla de carga, sin datos optimistas y descartando respuestas viejas). Si no hubo avisos, solo relee pasados 2 minutos.

La persistencia del carrito está separada del reducer (`useCartPersistence`), así el reducer se prueba sin red. El precio y el stock **no** se guardan en el carrito: se leen del catálogo vigente, y el total definitivo lo calcula el servidor.

---

## 🔥 Firebase y modelo de datos

```mermaid
erDiagram
  USERS ||--o{ FAVORITES : guarda
  USERS ||--o| CARTS : tiene
  USERS ||--o{ ORDERS : realiza
  USERS ||--o{ REVIEWS : escribe
  CATEGORIES ||--o{ PRODUCTS : agrupa
  PRODUCTS ||--o{ REVIEWS : recibe
  PRODUCTS ||--o{ ORDERS : "copiado como snapshot"
  USERS ||--o{ UPLOADS : "reserva (solo servidor)"
  USERS { string uid string role }
  PRODUCTS { string nameLower array searchTokens number ratingSum number ratingCount bool active }
  ORDERS { string id "uid_clave" array items number total string status }
  REVIEWS { string id "productId_uid" number rating }
  UPLOADS { string id string key string status }
```

- `users/{uid}`, con la subcolección `favorites`; `carts/{uid}`; `products`; `categories`; `orders` (los ítems son una copia con el precio vigente al comprar y el total lo calcula el servidor); `reviews` (id `{productId}_{uid}`); `uploads` (reservas de subida, cerradas a todo cliente).
- Las **reglas** impiden que un cliente cree o modifique órdenes, cambie su rol o toque `uploads`; verifican propietario en carritos, favoritos y perfil. Se prueban contra el emulador (8 pruebas).
- La configuración web de Firebase (`VITE_FIREBASE_*`) es pública por diseño; lo secreto es la cuenta de servicio de `api/`.

---

## ☁️ Almacenamiento de imágenes en AWS S3

- **Bucket privado**, con el bloqueo de acceso público activo. Los productos guardan una referencia estable (`/api/image?key=products/…`), nunca una URL firmada.
- **Lectura**: `GET /api/image` valida la clave y responde con una redirección a una URL firmada que vence.
- **Subida**: el navegador recibe de `api/upload` un **POST prefirmado** (60 s, entre 1 byte y 2 MB, `Content-Type` y `key` exactos) y sube directamente a una **zona de paso** (`products/uploads/<uuid>`), que la aplicación nunca sirve; luego `api/upload-confirm` verifica el objeto (tamaño, tipo y firma de los primeros bytes) y **copia esa versión exacta** (condicionada a su ETag) a `products/<uuid>.<ext>`, una clave definitiva que nunca se firma.
- **¿Por qué POST y no PUT prefirmado?** Las dos opciones usan URLs prefirmadas por una función de Vercel. Elegí POST porque su política admite la condición `content-length-range`, de modo que **S3 mismo** rechaza lo que pese más de 2 MB; un PUT prefirmado no permite limitar el tamaño. POST no admite `If-None-Match` y, mientras la firma vive (60 s), permite reescribir la misma clave: por eso la imagen validada se copia a otra clave que nunca se firmó, y reescribir la zona de paso después no la cambia (prueba de regresión `api/_tests/uploadOverwrite.test.ts`). Detalle y fuentes en [`docs/configuracion.md`](docs/configuracion.md).
- **IAM de mínimo privilegio**: `PutObject` y `GetObject` sobre `products/*` (alcanzan también para la copia); `ListBucket` solo para scripts de mantenimiento; sin `DeleteObject`.
- **Requisito en el bucket**: una regla CORS que permita `POST` desde el dominio de producción (el JSON exacto está en la documentación de configuración).
- **Protección en pruebas y emuladores**: con variables de emulador activas, `api/` no usa S3; Vitest elimina las credenciales y bloquea `S3Client.send`.
- Los objetos rechazados o abandonados no se borran automáticamente (decisión consciente: la aplicación no tiene permiso de borrado).

---

## 🛒 Flujo de compra

1. Agrego productos al carrito (invitado o con sesión).
2. En `/checkout` completo los datos de envío; el ingreso es obligatorio.
3. Se abre el modal **«Revisá tu compra»** con comprador, envío, productos y total.
4. Al confirmar, `POST /api/orders` valida todo en una transacción: producto activo, stock, cantidad máxima, precio vigente.
5. Si ya existe una orden con la misma clave de idempotencia, devuelve esa y no descuenta otra vez el stock.
6. Veo «Compra registrada» con el número de orden y el estado **pendiente**. No hay pasarela de pago ni se simula un cobro.
7. Un admin avanza el estado; si cancela, el stock vuelve.

---

## 📱 Diseño responsive

- Mobile first con Tailwind; probado a 390, 768, 1024, 1280, 1366, 1440 y 1920 px.
- El header resuelve la navegación sin menú hamburguesa; los fondos ilustrados se anclan a los bordes y no tapan el contenido.
- Imágenes en WebP y tamaños reducidos para móvil; primeras cuatro tarjetas con carga prioritaria y un esqueleto de carga que reserva el espacio.

---

## ⚙️ Instalación

Requisitos: Node 20.19 o superior y, para los emuladores, Java 21.

```bash
git clone https://github.com/Paul-M-Corrales/ProyectoM5_PaulCorrales.git
cd ProyectoM5_PaulCorrales
npm ci
```

### Modo seguro con emuladores (recomendado)

No toca ningún servicio real ni AWS:

```bash
cp .env.example .env.local        # y poner VITE_USE_EMULATORS=true
npm run emulators                 # terminal 1: Auth 9099, Firestore 8080
# terminal 2, con las variables de emulador exportadas
npm run seed
npm run set-admin -- admin@ejemplo.com
npm run dev
```

En este modo las imágenes se sirven desde `public/catalog/` y la subida de imágenes está deshabilitada.

### Servicios reales

Completar `.env.local` con un proyecto propio de Firebase y de AWS, siguiendo [`docs/configuracion.md`](docs/configuracion.md). **Con credenciales reales, `npm run dev` puede escribir en tu bucket**; usalo con cuidado.

---

## 🔐 Variables de entorno

| Variable | Tipo | Uso |
|---|---|---|
| `VITE_FIREBASE_API_KEY`, `_AUTH_DOMAIN`, `_PROJECT_ID`, `_STORAGE_BUCKET`, `_MESSAGING_SENDER_ID`, `_APP_ID` | **Pública** (va al bundle) | Configuración web de Firebase |
| `VITE_USE_EMULATORS` | Pública | `true` solo en desarrollo local; `false` en producción |
| `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` | **Privada** (solo servidor) | Firebase Admin en `api/` |
| `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION`, `AWS_S3_BUCKET` | **Privada** (solo servidor) | Acceso a S3, sin prefijo `VITE_` |
| `NODE_OPTIONS=--experimental-require-module` | Configuración de Vercel | Obligatoria en Vercel: permite que las funciones carguen dependencias ESM en Node 20 (ver [configuración](docs/configuracion.md)) |

Ejemplo ficticio:

```env
VITE_FIREBASE_PROJECT_ID=mi-proyecto-demo
AWS_REGION=us-east-1
AWS_S3_BUCKET=mi-bucket-demo
```

Nunca subas `.env.local`: está en `.gitignore`.

---

## 🧪 Testing

| Comando | Qué cubre |
|---|---|
| `npm test` | Unitarias, componentes, hooks, servicios y API (Vitest) |
| `npm run test:coverage` | Lo anterior con cobertura |
| `npm run test:rules` | Reglas de Firestore contra el emulador |
| `npm run test:integration` | Concurrencia de órdenes contra el emulador |

**Resultados** (23/12/2026, en mi máquina):

- 35 archivos y **220 pruebas** aprobadas, tres corridas consecutivas sin fallos.
- Cobertura: sentencias 92,42 %, ramas 86,50 %, funciones 89,34 %, líneas 95,19 % (umbrales 85/85/85/80).
- Reglas: 8 pruebas aprobadas. Integración: 3 pruebas (3 unidades contra 8 compradores simultáneos; órdenes duplicadas; cancelaciones simultáneas), aprobadas tres veces.
- `typecheck`, `lint` y `build` sin errores; `npm audit`: 0 vulnerabilidades.

**Alcance y límites**
- El arranque de Vitest puede fallar de forma intermitente por el estado de su caché local; si ocurre, `npx vitest run --clearCache` y repetir. Detalle en [testing y calidad](docs/auditoria/testing-y-calidad.md#inestabilidad-conocida-de-vitest).
- El flujo de subida de imágenes se verificó contra el S3 real con `npm run s3-flow-check` (10 de 10 comprobaciones); el recorrido completo desde el panel se prueba a mano con la [guía de pruebas manuales](docs/pruebas-manuales.md).
- No hay pruebas de extremo a extremo automatizadas del navegador; las verificaciones visuales y de flujos se hicieron a mano y con Agent Browser sobre emuladores.

---

## 🛡️ Seguridad

- Reglas de Firestore y verificación de token y rol en cada función; precio, total y stock siempre del servidor.
- Transacciones e idempotencia contra compras duplicadas y sobreventa (probado con concurrencia).
- Bucket privado, URLs firmadas que vencen, IAM de mínimo privilegio, validación de tamaño y de firma real de la imagen.
- Cabeceras `nosniff`, `X-Frame-Options: DENY` y `Referrer-Policy`.
- Sin secretos en el repositorio ni en su historial (revisado con patrones de búsqueda), `.gitignore` verificado, y el bundle solo contiene la configuración pública de Firebase.
- Detalle en [`docs/auditoria/seguridad.md`](docs/auditoria/seguridad.md).

---

## 📊 Performance y calidad

Lighthouse 13.9.1 sobre **producción**, ya con las correcciones desplegadas (23/12/2026, 00:3x a 00:5x UTC; Chrome headless, estrangulamiento simulado, móvil 412×823 y preajuste de escritorio, una corrida por página, sin sesión iniciada):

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

- **Accesibilidad, buenas prácticas y SEO: 100 en las ocho mediciones.**
- Mejoras frente a la medición previa a las correcciones: catálogo de 68 a 80 (móvil) y de 70 a 94 (escritorio), con el desplazamiento de diseño de 0,877 a 0; SEO de 92 a 100.
- **Rendimiento móvil: solo la portada supera 90** (94). Ingreso, catálogo y detalle quedan en 80–81, con el LCP entre 3,7 y 5,1 s. No alcancé el objetivo de 90 en móvil: lo que queda (JavaScript de Firebase sin usar, ≈110 kB; CSS y fuentes que bloquean el render; la redirección de cada imagen a S3) exige dividir el paquete o autoalojar fuentes, cambios de ingeniería que dejé fuera al congelar las funcionalidades.
- Una sola corrida por página: las cifras de rendimiento varían unos puntos entre corridas. Los informes completos y la comparación con la medición previa están en [`docs/auditoria/testing-y-calidad.md`](docs/auditoria/testing-y-calidad.md).

---

## 🚀 Deployment

Producción: **[https://proyecto-m5-paul-corrales.vercel.app/](https://proyecto-m5-paul-corrales.vercel.app/)**

Cada `push` a `main` despliega en Vercel y dispara la integración continua (typecheck, lint, pruebas, reglas, integración y build). Las variables privadas están en Vercel como secretas; ver [`docs/configuracion.md`](docs/configuracion.md).

---

## 🧩 Conceptos aplicados durante el Módulo 5

Context API y `useReducer`; hooks personalizados; rutas protegidas; consumo de servicios y manejo de errores; formularios controlados y validación; Firestore con transacciones; funciones serverless; almacenamiento de objetos con URLs prefirmadas; testing con Vitest y Testing Library; accesibilidad; despliegue continuo.

---

## ⚠️ Limitaciones conocidas

- **Pagos de demostración:** no hay pasarela; las órdenes quedan en estado pendiente.
- **Política de contraseñas:** se valida en el formulario (6 caracteres, una mayúscula y un símbolo); Firebase no la aplica en el servidor. Puede configurarse desde la consola de Authentication; detalle en la [auditoría de cumplimiento](docs/auditoria/cumplimiento-henry.md).
- **Imágenes en S3:** la aplicación no puede borrar objetos (permiso mínimo), así que los subidos y rechazados quedan en el bucket sin referencia desde ningún producto. Requiere CORS en el bucket (ver [configuración](docs/configuracion.md)).
- **Rendimiento en móvil:** solo la portada supera 90 en Lighthouse; el resto queda en 80–81 por el peso de Firebase y de las fuentes ([métricas](#-performance-y-calidad)).
- **Carrito sin conexión:** no está disponible.
- **Pruebas:** Vitest puede requerir `--clearCache` ante un fallo de arranque (ver [Testing](#-testing)).

---

## 📚 Documentación

- [Arquitectura](docs/planificacion/01-arquitectura.md) · [Configuración y servicios](docs/configuracion.md)
- [Requisitos y matriz de aceptación](docs/planificacion/03-requisitos-y-aceptacion.md) · [Recorrido de la aplicación](docs/recorrido.md)
- [Pruebas manuales en producción](docs/pruebas-manuales.md) · [Bitácora de IA](docs/bitacora-ia.md) · [Prompts verificados](docs/ia/prompts-verificados.md)
- Auditorías: [cumplimiento](docs/auditoria/cumplimiento-henry.md), [seguridad](docs/auditoria/seguridad.md), [testing y calidad](docs/auditoria/testing-y-calidad.md)
- [Créditos de las fotografías](public/catalog/credits.json) (también en `/creditos`)

---

## 🎓 Proyecto Integrador — Henry

Proyecto final del **Módulo 5** del bootcamp de Desarrollo Full Stack de [Henry](https://www.soyhenry.com/). Integra lo trabajado durante el módulo: aplicación React con TypeScript, estado global, autenticación, base de datos, API serverless, pruebas y despliegue.

---

## 👨‍💻 Autor

**Paúl Matías Corrales** — Full Stack Developer · Proyecto Integrador, Módulo 5, Henry

- GitHub: [Paul-M-Corrales](https://github.com/Paul-M-Corrales)
- LinkedIn: [Paúl Corrales](https://www.linkedin.com/in/paúl-corrales-90957b237)
- Email: [paulmatiascorrales@gmail.com](mailto:paulmatiascorrales@gmail.com)
