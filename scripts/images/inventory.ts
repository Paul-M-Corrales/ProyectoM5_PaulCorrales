import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { keyFromImageUrl, PRODUCT_PREFIX } from "../../api/_lib/s3.js";
import { sniffImageType } from "../../src/utils/image-sniff.js";
import { MAX_IMAGE_BYTES } from "../../src/utils/validation.js";

export interface ProductRef { id: string; name: string; imageUrl: string }
export interface Credit { file: string; product: string }

export interface Entry {
  productId: string;
  key: string;
  bytes: Uint8Array;
  sha256: string;
}

export interface Inventory {
  pending: Entry[];
  migrated: string[];
  problems: string[];
}

const CATALOG_DIR = resolve(import.meta.dirname, "../../public/catalog");
const LOCAL_URL = /^\/catalog\/([\w-]+)\.jpg$/;

export const loadCredits = (): Credit[] => JSON.parse(readFileSync(resolve(CATALOG_DIR, "credits.json"), "utf8")) as Credit[];

/** Cruza cada producto con su archivo local y su crédito. No toca nada: solo informa. */
export function buildInventory(products: ProductRef[], credits: Credit[] = loadCredits()): Inventory {
  const inventory: Inventory = { pending: [], migrated: [], problems: [] };
  const creditByFile = new Map(credits.map((credit) => [credit.file, credit]));
  const keys = new Set<string>();

  for (const product of products) {
    if (keyFromImageUrl(product.imageUrl)) { inventory.migrated.push(product.id); continue; }
    const file = LOCAL_URL.exec(product.imageUrl)?.[1];
    const path = file ? resolve(CATALOG_DIR, `${file}.jpg`) : "";
    const fail = (reason: string) => inventory.problems.push(`${product.id}: ${reason}`);
    if (!file || file !== product.id) { fail(`la referencia "${product.imageUrl}" no corresponde al producto`); continue; }
    if (!existsSync(path)) { fail("falta el archivo local"); continue; }
    if (creditByFile.get(file)?.product !== product.name) { fail("el crédito fotográfico no coincide con el nombre del producto"); continue; }

    const bytes = new Uint8Array(readFileSync(path));
    if (sniffImageType(bytes) !== "image/jpeg") { fail("el archivo no es un JPG válido"); continue; }
    if (bytes.length > MAX_IMAGE_BYTES) { fail("supera los 2 MB"); continue; }
    const sha256 = createHash("sha256").update(bytes).digest("hex");
    const key = `${PRODUCT_PREFIX}${product.id}-${sha256.slice(0, 8)}.jpg`;
    if (keys.has(key)) { fail("clave duplicada"); continue; }
    keys.add(key);
    inventory.pending.push({ productId: product.id, key, bytes, sha256 });
  }
  return inventory;
}
