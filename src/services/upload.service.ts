import { auth } from "../config/firebase";
import { imageError } from "../utils/validation";

/**
 * Sube la imagen al servidor, que verifica el rol de administrador, valida el contenido y la guarda en S3.
 * Devuelve la referencia estable que se guarda en el producto (nunca una URL firmada).
 * Usa XMLHttpRequest porque fetch no informa el progreso de la subida.
 */
export async function uploadProductImage(file: File, onProgress?: (percent: number) => void): Promise<string> {
  const invalid = imageError(file.type, file.size);
  if (invalid) throw new Error(invalid);
  const token = await auth.currentUser?.getIdToken();
  if (!token) throw new Error("Iniciá sesión para continuar.");

  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("POST", "/api/upload");
    request.setRequestHeader("Authorization", `Bearer ${token}`);
    request.setRequestHeader("Content-Type", file.type);
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress?.(Math.round((event.loaded / event.total) * 100));
    };
    request.onerror = () => reject(new Error("No pudimos conectar con el servidor. Revisá tu conexión."));
    request.onload = () => {
      const data = parse(request.responseText);
      if (request.status >= 200 && request.status < 300 && data.imageUrl) resolve(data.imageUrl);
      else reject(new Error(data.error ?? "No pudimos subir la imagen. Probá de nuevo."));
    };
    request.send(file);
  });
}

function parse(text: string): { imageUrl?: string; error?: string } {
  try { return JSON.parse(text) as { imageUrl?: string; error?: string }; } catch { return {}; }
}
