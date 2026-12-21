import type { NewOrderRequest, Shipping } from "../types/order.types.js";

export const MAX_QUANTITY = 10;
export const MAX_LINES = 30;
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
export const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const isText = (value: unknown, max: number): value is string =>
  typeof value === "string" && value.trim().length >= 2 && value.length <= max;

export function isShipping(value: unknown): value is Shipping {
  if (!isRecord(value)) return false;
  return (
    isText(value.fullName, 80) && isText(value.address, 120) &&
    isText(value.city, 60) && isText(value.postalCode, 10)
  );
}

function isLine(value: unknown): value is { productId: string; quantity: number } {
  if (!isRecord(value)) return false;
  const { productId, quantity } = value;
  return (
    typeof productId === "string" && /^[\w-]{1,128}$/.test(productId) &&
    typeof quantity === "number" && Number.isInteger(quantity) &&
    quantity >= 1 && quantity <= MAX_QUANTITY
  );
}

export function parseOrderRequest(body: unknown): NewOrderRequest | null {
  if (!isRecord(body)) return null;
  const { items, shipping, idempotencyKey } = body;
  if (typeof idempotencyKey !== "string" || !/^[\w-]{16,64}$/.test(idempotencyKey)) return null;
  if (!Array.isArray(items) || items.length === 0 || items.length > MAX_LINES) return null;
  if (!items.every(isLine) || !isShipping(shipping)) return null;
  if (new Set(items.map((i) => i.productId)).size !== items.length) return null;
  const { fullName, address, city, postalCode } = shipping;
  return {
    idempotencyKey,
    shipping: { fullName, address, city, postalCode },
    items: items.map(({ productId, quantity }) => ({ productId, quantity })),
  };
}

export function imageError(type: string, size: number): string | null {
  if (!IMAGE_TYPES[type]) return "Solo se aceptan imágenes JPG, PNG o WebP.";
  if (!Number.isInteger(size) || size <= 0 || size > MAX_IMAGE_BYTES) return "La imagen debe pesar hasta 2 MB.";
  return null;
}
