# Matriz de cumplimiento del Proyecto Integrador (Módulo 5)

Auditoría del 22/12/2026 sobre el código del repositorio (base: commit `a54a6ad` más los cambios de esta intervención, todavía sin publicar).

**Alcance y límite de la fuente.** Esta matriz se construyó con los requisitos que el propietario enumeró para la auditoría, con el brief que ya estaba
en [03-requisitos-y-aceptacion](../planificacion/03-requisitos-y-aceptacion.md) y con el código. **No tuve acceso a la presentación oficial de Henry ni a las lectures**
(no están en el repositorio ni se me entregó un enlace): lo que la consigna exige y no figura en esas dos fuentes no pudo contrastarse.
La única exigencia de la presentación de la que tengo noticia es la subida de imágenes con *presigned URLs* generadas por Vercel Serverless Functions,
que el propietario indicó y que se corrigió (ver [Diferencias](#diferencias-encontradas)).

Criterios: **Cumple** = implementado y con prueba automática o verificación manual registrada; **Parcial** = funciona con un límite documentado;
**No cumple** = diferencia con lo pedido. «Verificado en producción» solo aparece donde el propietario o yo lo comprobamos en la URL pública.

## Autenticación

| Requisito | Estado | Evidencia |
|---|---|---|
| Registro con correo y contraseña | Cumple | `pages/RegisterPage`, `services/auth.service`; prueba `routes/shopping.test` («registra una cuenta y cierra sesión»); el propietario lo verificó en producción (21/12) |
| Inicio de sesión | Cumple | `pages/LoginPage`; `src/services/auth.test`, `routes/ProtectedRoute.test` |
| Inicio de sesión con Google | Cumple | `components/ui/GoogleButton`, `auth.service`; verificado por el propietario en producción (21/12). Las pruebas lo simulan |
| Cierre de sesión | Cumple | botón «Salir» del header; prueba de `shopping.test` |
| Persistencia de sesión | Cumple | `contexts/auth/AuthProvider` con `onAuthStateChanged`; el estado `loading` evita redirigir antes de saber quién es |
| Roles `customer` y `admin` | Cumple | `users/{uid}.role`; las reglas impiden darse el rol (`tests/rules`); el primer admin se asigna con `npm run set-admin` |
| Protección de rutas | Cumple | `routes/ProtectedRoute`, `routes/AdminRoutes`; **además** `api/_lib/http.ts` verifica token y rol en el servidor |
| Política de contraseñas (6, mayúscula, símbolo) | **Parcial** | Aplicada en el frontend (`utils/password.ts`, `RegisterPage`, `register()`). **No está aplicada en Firebase Authentication**: la configuración del proyecto no tiene política de contraseña (consultada con Admin SDK, solo lectura: `passwordPolicyConfig: null`). Quien llame a la API de Firebase directamente puede crear una cuenta con una contraseña más débil. Ver [Diferencias](#diferencias-encontradas) |

## Catálogo

| Requisito | Estado | Evidencia |
|---|---|---|
| Productos desde Firestore | Cumple | 121 productos y 12 categorías cargados por `npm run seed`; `scripts/catalog/catalog.test.ts` valida cantidad, duplicados y créditos |
| Categorías y filtrado | Cumple | `contexts/catalog/CatalogProvider`, `CatalogFiltersBar`; índices en `firestore.indexes.json` |
| Búsqueda con debounce | Cumple | `hooks/useDebounce` (400 ms) usado por `CatalogProvider`; búsqueda por cualquier palabra con `searchTokens` (`utils/search.ts`) |
| Paginación con cursores | Cumple | `services/products.service`: `startAfter` y `limit(PAGE_SIZE + 1)`, 24 por página; prueba de servicio |
| Detalle, imágenes, disponibilidad y stock | Cumple | `pages/ProductPage`, `StockLabel`; sin stock no se puede agregar; un producto inactivo muestra «no está disponible» |
| Favoritos persistentes | Cumple | `contexts/favorites`, `users/{uid}/favorites`; reglas: solo el dueño |

## Carrito

| Requisito | Estado | Evidencia |
|---|---|---|
| Context API y `useReducer` | Cumple | `contexts/cart/cartReducer`, `CartProvider`, `useCart`; pruebas del reducer |
| Agregar, quitar, cantidades, totales | Cumple | `useCartActions`, `QuantityStepper`, `cart.selectors`; cantidad limitada por stock y por 10 unidades |
| Persistencia | Cumple | invitado en `localStorage`; usuario en `carts/{uid}` (`useCartPersistence`) |
| Fusión del carrito de invitado | Cumple | `mergeLines` al iniciar sesión; prueba incluida |
| Notificaciones | Cumple | `contexts/toast`, `components/feedback/Toast*`; `routes/notifications.test` |
| Aislamiento entre usuarios | Cumple | reglas de `carts/{uid}`; prueba de reglas con emulador |
| Pérdida de conexión | **Parcial** | Checkout: si falla la red el carrito se conserva y se reintenta con la misma clave. Carrito en Firestore: no se configuró persistencia sin conexión; un guardado que no llega se reintenta solo cuando el SDK recupera la red, pero no se avisa al usuario. Es una limitación conocida, no un error |

## Checkout y órdenes

| Requisito | Estado | Evidencia |
|---|---|---|
| Revisión de datos en un modal | Cumple | `components/checkout/ConfirmPurchaseModal` (foco, Escape, bloqueo de scroll); `routes/checkout.test` |
| Compra simulada y confirmación posterior | Cumple | `PurchaseConfirmation`: muestra «pendiente» y aclara que no hubo cobro |
| Orden en Firestore, historial y detalle | Cumple | `api/_lib/createOrder`, `pages/OrdersPage`, `OrderDetailPage` |
| Precios desde el servidor | Cumple | el cliente envía ids y cantidades; el servidor lee los precios (`api.test`: un total o precio manipulado se ignora) |
| Transacciones y descuento de stock | Cumple | `db.runTransaction` en `createOrder` |
| Concurrencia | Cumple | **prueba contra el emulador real** (`tests/integration/orders.concurrency.test.ts`, `npm run test:integration`): con 3 unidades y 8 compradores simultáneos se venden exactamente 3 y el stock queda en 0. 3 corridas consecutivas en verde |
| Idempotencia y compras duplicadas | Cumple | id de orden `uid_clave`; misma prueba de integración: 6 pedidos simultáneos con la misma clave crean una sola orden y descuentan una vez; el cliente bloquea el doble clic |
| Cancelación y devolución de stock | Cumple | `api/_lib/changeStatus`; integración: 3 cancelaciones simultáneas devuelven el stock una sola vez |
| Estados | Cumple | `pending → processing → completed`, cancelable antes de completar; transiciones inválidas devuelven 409 (`utils/order-status.ts`, `api.test`) |
| Recuperación ante fallos | Cumple | error claro, carrito intacto, mismo `idempotencyKey` al reintentar; si falla la lectura de la confirmación se puede reintentar sin crear otra orden |

## Administración

| Requisito | Estado | Evidencia |
|---|---|---|
| CRUD de productos | Cumple | `pages/admin/ProductFormPage`, `ProductsAdminPage`, `services/productAdmin.service` |
| Gestión de categorías | Cumple | `pages/admin/CategoriesPage` |
| Subida y cambio de imágenes | **Cumple en código y pruebas; pendiente una prueba real** | flujo con POST prefirmado (ver abajo). Requiere aplicar CORS en el bucket y una prueba contra S3 real que el propietario debe autorizar |
| Validación de precio y stock | Cumple | `utils/product-form.ts`, `utils/number-input.ts`; reglas de Firestore exigen precio entero > 0 y stock entero ≥ 0 |
| Listado y filtro de órdenes, cambio de estado | Cumple | `pages/admin/OrdersAdminPage`, `OrderRow` |
| Layout administrativo diferenciado | Cumple | `components/layout/AdminLayout` |
| Protección frontend y backend | Cumple | rutas + reglas + `api/` con rol verificado en el servidor |
| Productos inactivos | Cumple | no aparecen en el catálogo (`where active == true`), la página de detalle los declara no disponibles y `createOrder` rechaza comprarlos |

## Extra credit

| Extra | Estado | Evidencia |
|---|---|---|
| Dashboard de Analytics | Cumple | `pages/admin/DashboardPage`, `utils/analytics.ts` (ventas, órdenes por estado, más vendidos, stock bajo); prueba de cálculo |
| Paginación de productos | Cumple | ver Catálogo |
| Reviews y ratings | Cumple | `api/_lib/saveReview`: solo con una compra completada, una por producto y usuario; el promedio se mantiene en una transacción; `api.test` |

## Diferencias encontradas

1. **Subida de imágenes por el servidor en vez de URL prefirmada (corregida).** `/api/upload` recibía el archivo y hacía `PutObject`. Se reemplazó por
   un POST prefirmado de 60 s generado por `/api/upload` y una verificación posterior en `/api/upload-confirm`. Detalle y justificación en
   [configuración](../configuracion.md#imágenes-arquitectura).
2. **Política de contraseñas solo en el frontend (sin corregir; requiere una acción tuya en la consola).** Verificado en la documentación oficial (22/12):
   la política se configura desde la consola de Firebase (Authentication → Configuración → Política de contraseñas) o con la API de Identity Toolkit, y admite
   mayúscula, minúscula, número, carácter no alfanumérico y largo de 6 a 30 ([guía de Firebase](https://firebase.google.com/docs/auth/web/password-auth),
   [Identity Platform](https://cloud.google.com/identity-platform/docs/password-policy)). **Ninguna de las dos páginas dice que exija el plan Blaze ni facturación.**
   La página de Firebase Authentication aclara que la actualización a «Authentication con Identity Platform» es opcional y que los proyectos Spark (gratuitos)
   quedan limitados a **3.000 usuarios activos por día**, mientras que el cobro por MAU rige solo en Blaze ([documentación](https://firebase.google.com/docs/auth)).
   Por lo tanto, mi afirmación anterior («requiere Blaze») **no está respaldada por la documentación**; lo que no pude comprobar es lo que muestra tu consola hoy,
   porque no la toqué. Qué hacer: abrir Authentication → Configuración y mirar la pestaña «Política de contraseñas». Si aparece y se guarda sin pedir facturación,
   alcanza con configurarla; si la consola pide vincular facturación o pasar a Blaze, **no aceptar** y dejar la limitación documentada. Cuidados si se activa: usar
   `Notify` (o no forzar la actualización al ingresar) para no bloquear cuentas existentes, y alinear el formulario, porque Firebase solo cuenta como símbolo
   `^ $ * . [ ] { } ( ) ? " ! @ # % & / \ , > < ' : ; | _ ~ `` y el formulario hoy acepta cualquier carácter no alfanumérico (por ejemplo `+`, `-` o `=`).
3. **Catálogo: layout shift y LCP.** Lighthouse en producción dio CLS 0,877 (escritorio) y LCP 6,2 s (móvil) en `/catalogo`; se corrigió con un marcador de grilla
   y fotos iniciales sin carga diferida. Ver [testing y calidad](testing-y-calidad.md).
4. **`robots.txt` inválido.** `/robots.txt` caía en la reescritura de la SPA y devolvía HTML (Lighthouse SEO 92). Se agregó el archivo real.
5. **Jerarquía de encabezados** (`h1` → `h3` en las tarjetas). Corregido a `h2`.
