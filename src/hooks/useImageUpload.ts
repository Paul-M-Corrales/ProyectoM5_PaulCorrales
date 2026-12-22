import { useEffect, useState } from "react";
import { uploadProductImage } from "../services/upload.service";
import { imageError } from "../utils/validation";
import { useAsyncAction } from "./useAsyncAction";

/**
 * Subida de una imagen de producto con vista previa local.
 * Solo avisa el cambio (`onChange`) cuando el servidor confirmó la subida: si falla, se descarta la vista previa
 * y la imagen anterior sigue vigente. Mientras hay una subida en curso se ignoran archivos nuevos.
 */
export function useImageUpload(onChange: (url: string) => void) {
  const action = useAsyncAction();
  const [preview, setPreview] = useState("");
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const start = (file: File | undefined) => {
    if (!file || action.pending) return;
    setDone(false);
    setProgress(0);
    void action.run(async () => {
      const invalid = imageError(file.type, file.size);
      if (invalid) throw new Error(invalid);
      setPreview(URL.createObjectURL(file));
      try {
        onChange(await uploadProductImage(file, setProgress));
      } catch (failure) {
        setPreview("");
        throw failure;
      }
      setDone(true);
    });
  };

  return { start, preview, progress, done, pending: action.pending, error: action.error };
}
