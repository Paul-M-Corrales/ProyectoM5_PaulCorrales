/**
 * Aviso de «el catálogo cambió en el servidor». Lo emiten los servicios que modifican stock o productos cuando la
 * operación ya fue confirmada (orden creada, estado cambiado, producto guardado); lo escucha una sola vez el
 * CatalogProvider, que vuelve a leer el catálogo al volver a mostrarlo. No transporta datos: los valores salen siempre del servidor.
 */
const listeners = new Set<() => void>();

export function subscribeCatalogChanges(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export const notifyCatalogChanged = () => listeners.forEach((listener) => listener());

/** Emite el aviso solo si la operación terminó bien; un fallo se propaga sin tocar el catálogo. */
export async function afterCatalogChange<T>(operation: Promise<T>): Promise<T> {
  const result = await operation;
  notifyCatalogChanged();
  return result;
}
