// @vitest-environment node
import { readFileSync } from "node:fs";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

/** Si el CSS y el hook decidieran distinto cuándo hay fondo, quedaría una capa invisible o un hueco sin imagen. */
describe("backdrop.css", () => {
  const css = read("../src/styles/backdrop.css");
  const media = /BACKDROP_MEDIA\s*=\s*"([^"]+)"/.exec(read("../src/config/backdrops.ts"))?.[1];

  it("usa el mismo criterio de visibilidad que useBackdropLayers", () => {
    expect(media).toBeTruthy();
    expect(css).toContain(`@media ${media} {`);
  });

  it("deja libre el texto vertical: el contenido se calcula con el alto real de la imagen", () => {
    expect(css).toMatch(/--catalog-w:\s*min\([^;]*--backdrop-h/);
  });
});
