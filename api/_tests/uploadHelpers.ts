import type { upload as UploadRoute } from "./uploadRoutes.js";

export const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3, 4]);
export const JPG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4]);
export const MB2 = 2 * 1024 * 1024;

type Route = typeof UploadRoute;
// Las respuestas JSON de los tests se inspeccionan campo por campo; `any` evita casts repetidos.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export interface Reply { status: number; body: Record<string, any> }

export const call = async (route: Route, body: unknown, token: string | null = "jefe"): Promise<Reply> => {
  const headers: Record<string, string> = { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) };
  const response = await route(new Request("http://x/api/x", { method: "POST", headers, body: JSON.stringify(body) }));
  return { status: response.status, body: (await response.json()) as Reply["body"] };
};

/** Variables de AWS de mentira: el cliente firma sin red y nada sale de la máquina. */
export const configure = () => {
  vi.stubEnv("AWS_S3_BUCKET", "bucket-de-prueba");
  vi.stubEnv("AWS_REGION", "us-east-2");
  vi.stubEnv("AWS_ACCESS_KEY_ID", "AKIAPRUEBA");
  vi.stubEnv("AWS_SECRET_ACCESS_KEY", "secreto-de-prueba");
};

/** Simula la respuesta de S3 a la lectura de cabecera (GetObject con Range). */
export const s3Object = (bytes: Uint8Array, over: { type?: string; total?: number } = {}) => ({
  Body: { transformToByteArray: async () => bytes },
  ContentType: over.type ?? "image/png",
  ETag: '"etag-de-prueba"',
  ContentRange: `bytes 0-${bytes.length - 1}/${over.total ?? bytes.length}`,
});
