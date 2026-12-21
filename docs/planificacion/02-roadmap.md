# Roadmap

Cierre técnico: **26/12/2026**. Entrega: **04/01/2027**. Son 6 días de construcción: el margen es chico.

| Fecha | Fases | Salida verificable | Necesito del propietario |
|---|---|---|---|
| 20/12 | 1. Planificación, 2. Identidad | Plan e identidad aprobados | Aprobación y decisiones |
| 21/12 | 3. Configuración, 4. Componentes, 5. Auth | Repo, CI verde, primer deploy, registro/login/roles | Cuentas de GitHub, Firebase y Vercel |
| 22/12 | 6. Catálogo | Seed de 100+, filtros, búsqueda, detalle, favoritos, paginación | Cuenta AWS y decisión de imágenes |
| 23/12 | 7. Carrito, 8. Admin y S3 | Carrito persistente, CRUD y upload funcionando | Variables de AWS cargadas |
| 24/12 | 9. Checkout y órdenes | Órdenes seguras, historial, estados | |
| 25/12 | 10. Extras, 11. Testing y seguridad | Analytics, reviews, cobertura ≥ 85 %, tests de reglas | |
| 26/12 | 12. Deploy, 13. Auditoría, 14. Cierre | Producción verificada, README, matriz completa | Revisión final |
| 27/12–03/01 | Margen y etapa de estudio | Correcciones; recorrido de cada funcionalidad | |

Los tests se escriben junto con cada funcionalidad; el 25/12 solo se completan huecos.
El deploy se prueba desde el 21/12 para no descubrir problemas al final.

## Si el calendario se atrasa

Primero se protegen los requisitos obligatorios. Los extras se hacen en este orden: paginación
(va con el catálogo), analytics, reviews. Si al cierre del 24/12 checkout no está terminado,
los extras pasan al margen del 27–29/12. Nada se descarta sin consultarte.

## Riesgos

| Riesgo | Mitigación |
|---|---|
| Falta la rúbrica oficial | Pedirla ahora; la matriz actual sale de tu brief |
| Conseguir 100+ fotos adecuadas y distintas | Decidir el origen antes del 22/12 |
| Alta de AWS demorada (tarjeta, verificación) | Crear la cuenta el 21/12 |
| Carpeta dentro de OneDrive (`node_modules` puede bloquear archivos) | Mover el proyecto fuera de OneDrive antes de instalar |
