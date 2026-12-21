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
Firebase Auth y Firestore · AWS S3 (URLs firmadas) · Vercel Functions · Vitest · React Testing Library · MSW · GitHub Actions.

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

La carga de imágenes necesita un bucket real; el resto funciona con los emuladores.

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
