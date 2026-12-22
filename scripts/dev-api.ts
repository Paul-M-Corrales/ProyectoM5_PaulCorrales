import type { Plugin } from "vite";

/** Rutas de api/ que se sirven con GET (el resto son POST). */
const GET_ROUTES = new Set(["image"]);

/** Sirve api/*.ts durante `npm run dev`, con los mismos handlers que usa Vercel. */
export function devApi(): Plugin {
  return {
    name: "dev-api",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use("/api", (req, res, next) => {
        const [path = "", search = ""] = (req.url ?? "").split("?");
        const name = path.slice(1);
        const method = GET_ROUTES.has(name) ? "GET" : "POST";
        if (req.method !== method || !/^[a-z-]+$/.test(name)) return next();
        const chunks: Buffer[] = [];
        req.on("data", (chunk: Buffer) => chunks.push(chunk));
        req.on("end", async () => {
          try {
            const module = await server.ssrLoadModule(`/api/${name}.ts`);
            const body = method === "GET" ? undefined : Buffer.concat(chunks);
            const response: Response = await module[method](new Request(`http://localhost/api/${name}${search ? `?${search}` : ""}`, {
              method,
              headers: { authorization: req.headers.authorization ?? "", "content-type": req.headers["content-type"] ?? "application/json" },
              body,
            }));
            res.statusCode = response.status;
            response.headers.forEach((value, key) => res.setHeader(key, value));
            res.end(Buffer.from(await response.arrayBuffer()));
          } catch (error) {
            next(error);
          }
        });
      });
    },
  };
}
