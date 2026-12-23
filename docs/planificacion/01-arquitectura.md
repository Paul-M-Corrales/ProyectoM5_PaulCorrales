# Propuesta de arquitectura

Estado: **aprobada** (20/12/2026). Nombre: Tercer Mando · identidad visual A (Vatio) · español rioplatense · ARS · fotos de licencia libre.

## Capas

```
UI (pages, components) → Estado (contexts, hooks) → Servicios (services) → Firebase / api/
                                                                  api/ → Firebase Admin / AWS S3
```

Regla: ningún componente importa Firebase ni hace `fetch`; todo pasa por `services/`.

## Estructura

```
api/            upload.ts, upload-confirm.ts, image.ts, orders.ts, order-status.ts, reviews.ts, _lib/
scripts/        seed.ts, set-admin.ts, catalog/ (datos por categoría)
public/
src/
  assets/  config/  hooks/  pages/  routes/  services/  styles/  types/  utils/
  components/   admin/ commerce/ feedback/ layout/ ui/
  contexts/     auth/ products/ cart/ favorites/ AppProviders.tsx
  test/         setup, renderWithProviders, fixtures/, mocks/
firestore.rules   firestore.indexes.json   vercel.json   .env.example
```

Cada contexto separa `XContext.tsx`, `XProvider.tsx`, `useX.ts`, `x.types.ts` y, si aplica, `xReducer.ts`.
Los layouts (`MainLayout`, `AuthLayout`, `AdminLayout`) viven en `components/layout/`.

## Modelo de datos

| Colección | Contenido | Quién escribe |
|---|---|---|
| `users/{uid}` | perfil y rol | dueño (nunca el rol); admin por script |
| `users/{uid}/favorites/{productId}` | favoritos | dueño |
| `carts/{uid}` | ids y cantidades (sin precios) | dueño |
| `products/{id}` | nombre, `nameLower`, `searchTokens`, precio en pesos enteros, stock, specs, imagen, rating | admin |
| `categories/{id}` | nombre, orden | admin |
| `orders/{id}` | snapshot de ítems, total, estado | solo servidor |
| `reviews/{productId_uid}` | puntaje y texto, una por usuario y producto | solo servidor |

## Decisiones que se apartan del ejemplo de clase

Los apuntes simplifican a propósito. Para cumplir los requisitos de seguridad propongo:

1. **Órdenes creadas por el servidor.** En el ejemplo, las reglas solo comprueban `userId`: un cliente podría escribir un total falso.
   `api/orders` verifica el token, lee precios reales, valida y descuenta stock en una transacción y calcula el total.
   Una clave de idempotencia usada como id de la orden impide duplicados. En las reglas: `orders` sin escritura del cliente.
2. **Estados validados en el servidor.** `pending → processing | cancelled`, `processing → completed | cancelled`.
   `completed` y `cancelled` son finales. Cancelar devuelve el stock.
3. **S3 con permisos mínimos.** En lugar de `AmazonS3FullAccess` y bucket público: bucket privado con acceso público bloqueado y usuario IAM
   limitado a `products/*`. La escritura pasa por `api/upload` (rol admin) y la
   lectura por `api/image`, que firma URLs temporales. En Firestore solo se guarda una referencia estable.
   *Evolución (22/12/2026):* la primera versión recibía el archivo en la función y hacía `PutObject`; se reemplazó por un POST prefirmado
   (el navegador sube directo a S3; S3 aplica clave, tipo y 1 B a 2 MB; `api/upload-confirm` verifica los bytes). Ver [configuración](../configuracion.md#imágenes-arquitectura).
4. **Búsqueda por cualquier palabra.** La búsqueda por prefijo de `nameLower` no encuentra "G502" en "Logitech G502".
   `searchTokens` guarda prefijos de cada palabra y se combina con categoría y paginación.

## Extras

- **Paginación:** cursores de Firestore (`startAfter`), 24 productos por página.
- **Reviews:** solo compradores; el servidor actualiza el promedio del producto.
- **Analytics:** ventas, órdenes por estado, productos más vendidos y stock bajo, solo admin.

## Calidad

- React 18.3 fijado (la plantilla actual de Vite instala React 19), TypeScript `strict`, Tailwind v4.
- ESLint: `no-explicit-any` y `max-lines: 180` como error; un script lista los archivos de más de 150.
- Desarrollo local con `vercel dev` en el puerto 3000 para probar `api/`.
- Commits con la identidad Git ya configurada, sin coautorías de IA; CI revisa los mensajes del historial.
- Bitácora de IA en `docs/bitacora-ia.md`, con entradas anotadas cuando ocurren.
- Frescura del catálogo (23/12): los servicios que cambian stock o productos avisan por `src/services/catalogSync.ts` tras una operación confirmada; `CatalogProvider` marca el catálogo como viejo y `CatalogPage` lo relee desde el servidor al mostrarse. Se descartó un `onSnapshot` por tarjeta (conexiones y lecturas) y la actualización optimista (mostraría valores que el servidor puede rechazar).
