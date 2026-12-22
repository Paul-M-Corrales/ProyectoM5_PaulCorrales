import { useEffect, useState, type ChangeEvent } from "react";
import { useAsyncAction } from "../../hooks/useAsyncAction";
import { uploadProductImage } from "../../services/upload.service";
import { ProductImage } from "../commerce/ProductImage";
import { FormError } from "../feedback/States";

export function ImageUploader({ value, onChange }: { value: string; onChange: (url: string) => void }) {
  const action = useAsyncAction();
  const [preview, setPreview] = useState("");
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const upload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setDone(false);
    setProgress(0);
    setPreview(URL.createObjectURL(file));
    void action.run(async () => {
      onChange(await uploadProductImage(file, setProgress));
      setDone(true);
    });
  };

  return (
    <div className="grid gap-2">
      <ProductImage src={preview || value} alt="Vista previa" className="w-48" />
      <label className="grid gap-1.5 text-sm font-medium">
        Imagen (JPG, PNG o WebP, hasta 2 MB)
        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={upload} disabled={action.pending} />
      </label>
      {action.pending && (
        <label className="grid gap-1 text-sm text-muted">
          Subiendo imagen… {progress}%
          <progress max={100} value={progress} className="w-48" />
        </label>
      )}
      {done && !action.pending && !action.error && (
        <p role="status" className="text-sm text-ok">Imagen subida. Guardá el producto para aplicarla.</p>
      )}
      <FormError message={action.error} />
    </div>
  );
}
