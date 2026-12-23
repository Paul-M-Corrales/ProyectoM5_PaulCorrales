import { auth } from "../config/firebase";
import { imageError } from "../utils/validation";
import { apiPost } from "./api.client";

interface PresignedPost {
  url: string;
  fields: Record<string, string>;
  key: string;
}

/**
 * Sube la imagen a S3 con un POST prefirmado generado por el servidor (solo para administradores):
 * 1) `/api/upload` verifica el rol y devuelve la autorización de corta vida; 2) el navegador envía el archivo directo
 * a S3, que aplica el límite de 2 MB y el tipo exacto; 3) `/api/upload-confirm` revisa el objeto subido y devuelve la
 * referencia estable que se guarda en el producto (nunca una URL firmada). Usa XMLHttpRequest para informar el progreso.
 */
export async function uploadProductImage(file: File, onProgress?: (percent: number) => void): Promise<string> {
  const invalid = imageError(file.type, file.size);
  if (invalid) throw new Error(invalid);
  if (!auth.currentUser) throw new Error("Iniciá sesión para continuar.");

  const post = await apiPost<PresignedPost>("upload", { contentType: file.type, size: file.size });
  await sendToS3(post, file, onProgress);
  return (await apiPost<{ imageUrl: string }>("upload-confirm", { key: post.key })).imageUrl;
}

function sendToS3({ url, fields }: PresignedPost, file: File, onProgress?: (percent: number) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const form = new FormData();
    for (const [name, value] of Object.entries(fields)) form.append(name, value);
    form.append("file", file); // S3 exige que el archivo sea el último campo.
    const request = new XMLHttpRequest();
    request.open("POST", url);
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress?.(Math.round((event.loaded / event.total) * 100));
    };
    request.onerror = () => reject(new Error("No pudimos conectar con el almacenamiento. Revisá tu conexión."));
    request.onload = () => {
      if (request.status >= 200 && request.status < 300) resolve();
      else reject(new Error(s3Message(request.status, request.responseText)));
    };
    request.send(form);
  });
}

function s3Message(status: number, body: string): string {
  if (body.includes("EntityTooLarge")) return "La imagen debe pesar hasta 2 MB.";
  if (status === 403) return "La autorización de subida venció. Probá de nuevo.";
  return "No pudimos subir la imagen. Probá de nuevo.";
}
