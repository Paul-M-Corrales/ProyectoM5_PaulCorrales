import { adminAuth, adminDb } from "./admin.js";

export class HttpError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

export interface Caller {
  uid: string;
  email: string;
  name: string;
  isAdmin: boolean;
}

async function authenticate(request: Request): Promise<Caller> {
  const [scheme, token] = (request.headers.get("authorization") ?? "").split(" ");
  if (scheme !== "Bearer" || !token) throw new HttpError(401, "Falta iniciar sesión.");
  const decoded = await adminAuth().verifyIdToken(token).catch(() => {
    throw new HttpError(401, "La sesión venció. Volvé a iniciar sesión.");
  });
  const profile = (await adminDb().doc(`users/${decoded.uid}`).get()).data();
  return {
    uid: decoded.uid,
    email: decoded.email ?? "",
    name: String(profile?.displayName ?? "Cliente"),
    isAdmin: profile?.role === "admin",
  };
}

export function errorResponse(error: unknown): Response {
  if (error instanceof HttpError) return Response.json({ error: error.message }, { status: error.status });
  console.error(error);
  return Response.json({ error: "Error interno." }, { status: 500 });
}

/** Autentica y entrega la solicitud completa (para cuerpos que no son JSON, como una imagen). */
export function rawHandler(run: (caller: Caller, request: Request) => Promise<object>) {
  return async (request: Request): Promise<Response> => {
    try {
      return Response.json(await run(await authenticate(request), request));
    } catch (error) {
      return errorResponse(error);
    }
  };
}

/** Envuelve cada función: autentica, lee el JSON y traduce errores. */
export function handler(run: (caller: Caller, body: unknown) => Promise<object>) {
  return rawHandler(async (caller, request) => run(caller, await request.json().catch(() => null)));
}
