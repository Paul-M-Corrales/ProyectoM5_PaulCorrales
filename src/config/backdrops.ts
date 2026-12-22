/** Única fuente de verdad: qué imagen de fondo corresponde a cada categoría y a cada pantalla. */
export const DEFAULT_BACKDROP = "todas";

/** Mismo criterio que backdrop.css: solo hay fondo cuando sobra espacio lateral y hay altura para la imagen. */
export const BACKDROP_MEDIA = "(min-width: 1280px) and (min-aspect-ratio: 3/2) and (min-height: 36rem)";

/** id de categoría (Firestore) → nombre del archivo en src/assets/backdrops. */
const FILE_BY_CATEGORY: Readonly<Record<string, string>> = {
  teclados: "teclados",
  mouse: "mouse",
  auriculares: "auriculares",
  monitores: "monitores",
  placas: "placas-de-video",
  procesadores: "procesadores",
  memorias: "memorias-ram",
  sillas: "sillas",
  gabinetes: "gabinetes",
  joysticks: "joysticks",
  almacenamiento: "almacenamiento",
  accesorios: "accesorios",
};

/** Primer tramo de la ruta → archivo. Las subrutas (ej. /ordenes/:id) heredan el fondo. */
const FILE_BY_SECTION: Readonly<Record<string, string>> = {
  carrito: "carrito",
  checkout: "checkout",
  favoritos: "favoritos",
  ordenes: "mis-compras",
  perfil: "perfil",
};

/** Carga diferida: Vite emite un módulo por imagen y solo se descarga la que se pide. */
const loaders = import.meta.glob<string>("../assets/backdrops/*.webp", { query: "?url", import: "default" });

export const backdropForCategory = (categoryId: string): string => FILE_BY_CATEGORY[categoryId] ?? DEFAULT_BACKDROP;

/** Fondo de una ruta, o null si esa pantalla no lleva (el catálogo lo maneja por categoría). */
export const backdropForPath = (pathname: string): string | null =>
  FILE_BY_SECTION[pathname.split("/")[1] ?? ""] ?? null;

export async function loadBackdropUrl(name: string): Promise<string> {
  const loader = loaders[`../assets/backdrops/${name}.webp`];
  if (!loader) throw new Error(`Sin fondo "${name}"`);
  return loader();
}
