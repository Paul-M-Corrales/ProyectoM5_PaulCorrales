/** Número de orden legible: el id es `uid_clave`, y de la clave se muestran los primeros 8 caracteres. */
export function orderNumber(orderId: string): string {
  const key = orderId.slice(orderId.lastIndexOf("_") + 1);
  return key.replace(/-/g, "").slice(0, 8).toUpperCase();
}
