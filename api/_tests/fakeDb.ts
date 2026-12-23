// Firestore en memoria, con lo justo para probar las transacciones de api/.
export const docs = new Map<string, Record<string, unknown>>();

type Data = Record<string, unknown>;

function apply(current: Data, patch: Data): Data {
  const next = { ...current };
  for (const [key, value] of Object.entries(patch)) {
    const delta = (value as { delta?: number } | null)?.delta;
    next[key] = delta === undefined ? value : Number(next[key] ?? 0) + delta;
  }
  return next;
}

const snapshot = (path: string) => ({
  ref: ref(path),
  exists: docs.has(path),
  data: () => docs.get(path),
  get: (field: string) => docs.get(path)?.[field],
});

export function ref(path: string) {
  return { path, id: path.split("/")[1]!, get: async () => snapshot(path), set: async (data: Data) => void docs.set(path, data) };
}

type Ref = ReturnType<typeof ref>;

const tx = {
  get: async (r: Ref) => snapshot(r.path),
  getAll: async (...refs: Ref[]) => refs.map((r) => snapshot(r.path)),
  create: (r: Ref, data: Data) => void docs.set(r.path, data),
  set: (r: Ref, data: Data) => void docs.set(r.path, data),
  update: (r: Ref, data: Data) => void docs.set(r.path, apply(docs.get(r.path) ?? {}, data)),
  delete: (r: Ref) => void docs.delete(r.path),
};

function query(name: string, filters: [string, unknown][]) {
  return {
    where: (field: string, _op: string, value: unknown) => query(name, [...filters, [field, value]]),
    limit: () => query(name, filters),
    get: async () => ({
      docs: [...docs.keys()]
        .filter((p) => p.startsWith(`${name}/`) && filters.every(([f, v]) => docs.get(p)?.[f] === v))
        .map(snapshot),
    }),
  };
}

export const fakeDb = {
  doc: ref,
  collection: (name: string) => query(name, []),
  runTransaction: async <T>(run: (t: typeof tx) => Promise<T>) => run(tx),
};
