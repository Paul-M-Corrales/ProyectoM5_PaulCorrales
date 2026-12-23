import { defineConfig } from "vitest/config";

// Pruebas contra el emulador de Firestore; los archivos comparten el emulador, por eso van de a uno.
// testTimeout: estas pruebas provocan contención a propósito sobre un mismo documento; el emulador la resuelve con esperas
// de bloqueo y reintentos de la transacción (medido: 3,4 a 8,6 s por prueba), más que el límite predeterminado de 5 s.
export default defineConfig({
  test: { globals: true, environment: "node", include: ["tests/integration/**/*.test.ts"], fileParallelism: false, testTimeout: 30_000 },
});
