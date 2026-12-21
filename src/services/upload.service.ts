import { imageError } from "../utils/validation";
import { apiPost } from "./api.client";

export async function uploadProductImage(file: File): Promise<string> {
  const invalid = imageError(file.type, file.size);
  if (invalid) throw new Error(invalid);
  const { uploadUrl, publicUrl } = await apiPost<{ uploadUrl: string; publicUrl: string }>("presign", {
    contentType: file.type,
    size: file.size,
  });
  const response = await fetch(uploadUrl, { method: "PUT", headers: { "Content-Type": file.type }, body: file });
  if (!response.ok) throw new Error("S3 rechazó la imagen. Probá de nuevo.");
  return publicUrl;
}
