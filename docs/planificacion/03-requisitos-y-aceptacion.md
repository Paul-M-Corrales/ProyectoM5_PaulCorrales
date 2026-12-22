# Matriz de requisitos y criterios de aceptación

Fuente: brief del proyecto y apuntes del módulo. **La rúbrica oficial de Henry todavía no está disponible**;
cuando esté, se agrega una columna con el criterio y el puntaje correspondiente.

| ID | Requisito | Criterio de aceptación | Evidencia | Estado |
|---|---|---|---|---|
| AU-1 | Registro, login, Google, logout | Los cuatro flujos funcionan en producción; errores en español | Tests de integración | Pendiente |
| AU-2 | Sesión persistente y perfil | Recargar no cierra sesión; el perfil muestra y edita datos | Test y manual | Verificado en local |
| AU-3 | Roles y rutas protegidas | `customer` no entra a `/admin` ni escribe productos aunque fuerce la petición | Tests de rutas y reglas | Verificado en local |
| CA-1 | Catálogo en Firestore | 100+ productos, 12+ categorías, sin duplicados ni campos vacíos | Script de validación | Verificado en local |
| CA-2 | Filtros y búsqueda | Categoría + búsqueda combinables; debounce de 400 ms | Test de hook | Verificado en local |
| CA-3 | Detalle y stock | Specs visibles; sin stock no se puede agregar | Test de componente | Verificado en local |
| CA-4 | Favoritos | Persisten por usuario y no se ven entre cuentas | Test y reglas | Verificado en local |
| CR-1 | Carrito con Context y useReducer | Agregar, quitar, cambiar cantidad, totales exactos en pesos enteros | Tests del reducer | Verificado en local |
| CR-2 | Persistencia y disponibilidad | Se recupera por usuario; cantidad limitada al stock | renderHook | Verificado en local |
| CH-1 | Checkout simulado | Revisión y pago simulado, rotulado como demostración | Test de integración | Verificado en local |
| CH-2 | Orden segura | Total del servidor; doble clic o reintento crea una sola orden | Test de `api/orders` | Verificado en local |
| CH-3 | Historial y estados | Cuatro estados; transiciones inválidas rechazadas | Tests de reglas de negocio | Verificado en local |
| AD-1 | Layout y CRUD | Crear, editar, eliminar productos y categorías | Tests y manual | Verificado en local |
| AD-2 | Imágenes en S3 | Solo admin sube; archivo inválido o falsificado rechazado; bucket privado, lectura con URL firmada | Tests de `api/` y de servicio, y prueba contra S3 real | Verificado con S3 real |
| AD-3 | Órdenes | Listado, filtro por estado y cambio de estado | Test de componente | Verificado en local |
| EX-1 | Analytics | Cifras coinciden con las órdenes de prueba | Test de cálculo | Verificado en local |
| EX-2 | Paginación Firestore | 24 por página, sin repetidos ni saltos | Test de servicio | Verificado en local |
| EX-3 | Reviews y ratings | Solo compradores, una por producto; promedio correcto | Tests de `api/reviews` | Verificado en local |
| UX-1 | Diseño y estados | Usable desde 360 px; carga, error y vacío en cada vista | Capturas | Pendiente |
| UX-2 | Accesibilidad | Teclado, foco visible, contraste AA, `prefers-reduced-motion` | Auditoría Lighthouse ≥ 90 | Pendiente |
| SE-1 | Secretos | Ninguna credencial en repo ni en el bundle | Búsqueda en historial y `dist/` | Pendiente |
| SE-2 | Reglas y tokens | Aislamiento entre usuarios; `api/` rechaza tokens ausentes o sin rol | Tests con emulador | Verificado en local |
| QA-1 | Testing | Cobertura ≥ 85 % con los flujos críticos incluidos | Reporte de cobertura | Verificado en local |
| QA-2 | CI | lint, typecheck, tests y build verdes en `main` | GitHub Actions | Pendiente |
| QA-3 | Tamaño de archivos | Ningún archivo de código escrito a mano supera 180 líneas | ESLint | Verificado en local |
| EN-1 | README y documentación | Instalación, variables, arquitectura, flujo S3, recorrido por funcionalidad | README | Pendiente |
| EN-2 | Bitácora de IA | 5+ entradas reales y justificadas | `docs/bitacora-ia.md` | Cumplido |
| EN-3 | Producción | URL pública en Vercel; recargar rutas internas funciona | URL | Pendiente |
| EN-4 | Autoría | Historial sin coautorías ni firmas de IA | `git log` auditado | Pendiente |

**Verificado en local** significa probado con emuladores y pruebas automatizadas, todavía no en producción.
Un requisito pasa a **Cumplido** solo con la evidencia obtenida, no por estar programado.
