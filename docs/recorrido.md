# Recorrido de cada funcionalidad

Cada flujo se lee de izquierda a derecha: interfaz → estado → servicio → backend. Rutas relativas a `src/`.

| Funcionalidad | Archivos, en orden |
|---|---|
| Ingreso y sesión | `pages/LoginPage` → `contexts/auth/AuthProvider` → `services/auth.service`, `users.service` → reglas de `users` |
| Rutas protegidas | `routes/AppRouter` → `routes/ProtectedRoute` → `contexts/auth/useAuth` |
| Catálogo y búsqueda | `pages/CatalogPage` → `contexts/catalog/CatalogProvider` + `catalogReducer` → `services/products.service` → `firestore.indexes.json` |
| Detalle | `pages/ProductPage` → `hooks/useSubscription` → `observeProduct` (`onSnapshot`) |
| Favoritos | `components/commerce/FavoriteButton` → `contexts/favorites/FavoritesProvider` → `services/favorites.service` |
| Carrito | `pages/CartPage` → `contexts/cart/CartProvider` → `cartReducer`, `cart.selectors`, `useCartPersistence` → `services/cart.service` |
| Checkout | `pages/CheckoutPage` → `components/checkout/ShippingForm`, `ConfirmPurchaseModal` → `services/orders.service` → `api/orders.ts` → `api/_lib/createOrder` (transacción) → `components/checkout/PurchaseConfirmation` |
| Historial | `pages/OrdersPage`, `OrderDetailPage` → `hooks/useOrders` → `observeOrders` |
| Estados de orden | `components/admin/OrderRow` → `api/order-status.ts` → `api/_lib/changeStatus` → `utils/order-status` |
| CRUD de productos | `pages/admin/ProductFormPage` → `components/admin/ProductForm` → `services/productAdmin.service` |
| Imágenes | `components/admin/ImageUploader` + `hooks/useImageUpload` → `services/upload.service` → `api/upload` (`api/_lib/uploadImage`: POST prefirmado) → S3 directo → `api/upload-confirm` (`api/_lib/confirmUpload`) · lectura: `api/image` → `api/_lib/imageRedirect` |
| Notificaciones | `hooks/useCartActions`, `FavoriteButton` → `contexts/toast/ToastProvider` → `components/feedback/Toast` |
| Opiniones | `components/commerce/ReviewSection` → `api/_lib/saveReview` |
| Analytics | `pages/admin/DashboardPage` → `utils/analytics` |

## Tres ideas para la defensa

- **Los precios del navegador no se creen.** El cliente envía ids y cantidades; el total lo calcula el servidor.
- **Repetir un pedido no lo duplica.** El id de la orden se arma con el usuario y una clave de idempotencia.
- **Ocultar un botón no es seguridad.** La protegen las reglas de Firestore y la verificación del token en `api/`.
