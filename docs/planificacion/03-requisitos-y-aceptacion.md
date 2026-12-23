# Matriz de requisitos y criterios de aceptación

Fuente: brief del proyecto y apuntes del módulo. **La rúbrica oficial de Henry no estaba disponible para la auditoría final**;
el contraste de cada requisito con evidencia está en [auditoría de cumplimiento](../auditoria/cumplimiento-henry.md) (22/12/2026).

| ID | Requisito | Criterio de aceptación | Evidencia | Estado |
|---|---|---|---|---|
| AU-1 | Registro, login, Google, logout | Los cuatro flujos funcionan en producción; errores en español | Tests de integración y verificación del propietario en producción (21/12) | Cumplido |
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
| AD-2 | Imágenes en S3 | Solo admin sube con POST prefirmado; archivo inválido o falsificado rechazado; bucket privado, lectura con URL firmada | Tests de `api/` y de servicio; lectura verificada contra S3 real (121/121). La subida prefirmada espera CORS y una prueba real | Código y pruebas listos; falta prueba real |
| AD-3 | Órdenes | Listado, filtro por estado y cambio de estado | Test de componente | Verificado en local |
| EX-1 | Analytics | Cifras coinciden con las órdenes de prueba | Test de cálculo | Verificado en local |
| EX-2 | Paginación Firestore | 24 por página, sin repetidos ni saltos | Test de servicio | Verificado en local |
| EX-3 | Reviews y ratings | Solo compradores, una por producto; promedio correcto | Tests de `api/reviews` | Verificado en local |
| UX-1 | Diseño y estados | Usable desde 360 px; carga, error y vacío en cada vista | QA en Chrome aislado (390 a 1920 px) | Cumplido |
| UX-2 | Accesibilidad | Teclado, foco visible, contraste AA, `prefers-reduced-motion` | Lighthouse: accesibilidad 99 a 100 en producción | Cumplido |
| SE-1 | Secretos | Ninguna credencial en repo ni en el bundle | Búsqueda en historial y `dist/` ([seguridad](../auditoria/seguridad.md)) | Cumplido |
| SE-2 | Reglas y tokens | Aislamiento entre usuarios; `api/` rechaza tokens ausentes o sin rol | Tests con emulador | Verificado en local |
| QA-1 | Testing | Cobertura ≥ 85 % con los flujos críticos incluidos | Reporte de cobertura | Verificado en local |
| QA-2 | CI | lint, typecheck, tests y build verdes en `main` | Insignia de GitHub Actions: passing (22/12/2026) | Cumplido |
| QA-3 | Tamaño de archivos | Ningún archivo de código escrito a mano supera 180 líneas | ESLint | Verificado en local |
| EN-1 | README y documentación | Instalación, variables, arquitectura, flujo S3, recorrido por funcionalidad | README | Cumplido |
| EN-2 | Bitácora de IA | 5+ entradas reales y justificadas | `docs/bitacora-ia.md` | Cumplido |
| EN-3 | Producción | URL pública en Vercel; recargar rutas internas funciona | URL pública verificada | Cumplido |
| EN-4 | Autoría | Historial sin coautorías ni firmas de IA | `git log --all` auditado: 0 coautorías, un único autor | Cumplido |
| AU-4 | Política de contraseñas también en Firebase | Una cuenta creada directo contra la API de Firebase respeta la política | Consulta del proyecto con Admin SDK | **No cumplido** (límite conocido; la documentación oficial no exige Blaze, falta que el propietario pruebe la consola: ver auditoría) |
| QA-4 | Concurrencia de compras | N compradores simultáneos no superan el stock; misma clave no duplica | `npm run test:integration` contra el emulador | Cumplido |

**Verificado en local** significa probado con emuladores y pruebas automatizadas, todavía no en producción.
Un requisito pasa a **Cumplido** solo con la evidencia obtenida, no por estar programado.
