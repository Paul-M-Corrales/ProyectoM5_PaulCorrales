# Bitácora de uso de IA

Registro de lo que se hizo con asistencia de IA (Claude Code), qué decidió el propietario y cómo se verificó.

## 1. Arquitectura (20/12/2026)
- **Pedido:** proponer una arquitectura a partir de los apuntes del módulo y del brief.
- **Hallazgo:** las reglas de ejemplo de la clase solo comprueban `userId` al crear una orden; un cliente podría enviar un total falso.
- **Decisión (propietario):** crear las órdenes en una función serverless que calcula el total con precios reales y usa una clave de idempotencia.
- **Verificación:** pendiente de las pruebas de `api/`.

## 2. Identidad visual (20/12/2026)
- **Pedido:** tres alternativas navegables.
- **Decisión (propietario):** estética de la opción A con el nombre Tercer Mando (tomado de la opción C).
- **Verificación:** captura de pantalla de la muestra y revisión del propietario.

## 3. Catálogo e imágenes (20/12/2026)
- **Pedido:** 100+ productos con fotos de licencia libre.
- **Proceso:** búsqueda en Wikimedia Commons, revisión visual con hojas de contacto y redacción de cada producto a partir de su foto.
- **Descartado:** planos, diagramas, fotos de ferias y aparatos rotos que la búsqueda devolvía como resultados válidos.
- **Verificación:** `scripts/catalog/catalog.test.ts` comprueba cantidad, duplicados, datos completos y crédito de cada foto.

## 4. Testing (20/12/2026)
- **Pedido:** cubrir reducer, hooks, componentes, flujos, `api/` y reglas.
- **Problema:** las pruebas de `api/` fallaban porque el arranque común usaba `localStorage`, que no existe en Node; otra quedaba contaminada por un mock anterior.
- **Corrección:** acceso opcional a `localStorage` y reinicio del mock entre pruebas.
- **Verificación:** 73 pruebas en verde y 5 de reglas contra el emulador de Firestore.

## 5. Debugging (20/12/2026)
- **Síntoma:** en 360 px la tabla de productos del admin desbordaba 120 px; las pruebas unitarias no lo veían.
- **Causa:** un texto `sr-only` (posición absoluta) escapaba del contenedor con scroll.
- **Corrección:** `relative` en el contenedor.
- **Verificación:** recorrido automatizado en navegador, 13 pasos en verde y sin errores de consola.
