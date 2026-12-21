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
