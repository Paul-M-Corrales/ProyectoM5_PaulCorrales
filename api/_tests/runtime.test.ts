// @vitest-environment node
import { execFileSync } from "node:child_process";

/**
 * Vercel deshabilita por defecto require() de módulos ESM. firebase-admin 14 → jwks-rsa 4 → jose 6 (solo ESM) lo
 * necesita, así que el proyecto define NODE_OPTIONS=--experimental-require-module en Vercel (ver docs/configuracion.md).
 * Sin esa variable todas las funciones caen con FUNCTION_INVOCATION_FAILED antes de ejecutar una línea nuestra.
 */
const load = (module: string, flag: string) =>
  execFileSync(process.execPath, [flag, "--input-type=module", "-e", `await import("${module}")`], { stdio: "pipe" });

describe("dependencias del servidor", () => {
  it.each(["firebase-admin/app", "firebase-admin/auth", "firebase-admin/firestore", "@aws-sdk/client-s3", "@aws-sdk/s3-request-presigner"])(
    "%s carga con NODE_OPTIONS=--experimental-require-module",
    (module) => {
      expect(() => load(module, "--experimental-require-module")).not.toThrow();
    },
    20_000,
  );

  it("firebase-admin/auth sigue necesitando require(esm): si deja de fallar, la variable de Vercel ya no hace falta", () => {
    expect(() => load("firebase-admin/auth", "--no-experimental-require-module")).toThrow();
  }, 20_000);
});
