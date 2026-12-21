import { buildSearchTokens, normalize } from "../../src/utils/search.js";
import { accesorios } from "./accesorios.js";
import { almacenamiento } from "./almacenamiento.js";
import { auriculares } from "./auriculares.js";
import { gabinetes } from "./gabinetes.js";
import { joysticks } from "./joysticks.js";
import { memorias } from "./memorias.js";
import { monitores } from "./monitores.js";
import { mouse } from "./mouse.js";
import { placas } from "./placas.js";
import { procesadores } from "./procesadores.js";
import { sillas } from "./sillas.js";
import { teclados } from "./teclados.js";
import type { Row } from "./types.js";

const groups: [string, string, Row[]][] = [
  ["teclados", "Teclados", teclados], ["mouse", "Mouse", mouse], ["auriculares", "Auriculares", auriculares],
  ["monitores", "Monitores", monitores], ["placas", "Placas de video", placas],
  ["procesadores", "Procesadores", procesadores], ["memorias", "Memorias RAM", memorias], ["sillas", "Sillas", sillas],
  ["gabinetes", "Gabinetes", gabinetes], ["joysticks", "Joysticks", joysticks],
  ["almacenamiento", "Almacenamiento", almacenamiento], ["accesorios", "Accesorios", accesorios],
];

export const categories = groups.map(([id, name], index) => ({ id, name, order: index + 1 }));

const parseSpecs = (text: string) =>
  Object.fromEntries(text.split("; ").map((pair) => pair.split(": ", 2) as [string, string]));

export const products = groups.flatMap(([categoryId, , rows]) =>
  rows.map(([photo, brand, name, price, stock, specs, description]) => ({
    id: photo,
    name,
    brand,
    description,
    categoryId,
    price,
    stock,
    active: true,
    specs: parseSpecs(specs),
    imageUrl: `/catalog/${photo}.jpg`,
    nameLower: normalize(name),
    searchTokens: buildSearchTokens(name, brand),
    ratingSum: 0,
    ratingCount: 0,
  })),
);
