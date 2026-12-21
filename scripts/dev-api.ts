import type { Plugin } from "vite";

/** Sirve api/*.ts durante `npm run dev`, con los mismos handlers que usa Vercel. */
export function devApi(): Plugin {
  return {
    name: "dev-api",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use("/api", (req, res, next) => {
        const name = (req.url ?? "").split("?")[0]!.slice(1);
        if (req.method !== "POST" || !/^[a-z-]+$/.test(name)) return next();
        const chunks: Buffer[] = [];
        req.on("data", (chunk: Buffer) => chunks.push(chunk));
        req.on("end", async () => {
          try {
            const module = await server.ssrLoadModule(`/api/${name}.ts`);
            const response: Response = await module.POST(new Request(`http://localhost/api/${name}`, {
              method: "POST",
              headers: { authorization: req.headers.authorization ?? "", "content-type": "application/json" },
              body: Buffer.concat(chunks),
            }));
            res.statusCode = response.status;
            res.setHeader("content-type", "application/json");
            res.end(await response.text());
          } catch (error) {
            next(error);
          }
        });
      });
    },
  };
}
