import type { ChangeEvent } from "react";
import { useAsyncAction } from "../../hooks/useAsyncAction";
import { uploadProductImage } from "../../services/upload.service";
import { ProductImage } from "../commerce/ProductImage";
import { FormError } from "../feedback/States";

export function ImageUploader({ value, onChange }: { value: string; onChange: (url: string) => void }) {
  const action = useAsyncAction();

  const upload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) void action.run(async () => onChange(await uploadProductImage(file)));
  };

  return (
    <div className="grid gap-2">
      <ProductImage src={value} alt="Vista previa" className="w-48" />
      <label className="grid gap-1.5 text-sm font-medium">
        Imagen (JPG, PNG o WebP, hasta 2 MB)
        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={upload} disabled={action.pending} />
      </label>
      {action.pending && <p role="status" className="text-sm text-muted">Subiendo imagen…</p>}
      <FormError message={action.error} />
    </div>
  );
}
