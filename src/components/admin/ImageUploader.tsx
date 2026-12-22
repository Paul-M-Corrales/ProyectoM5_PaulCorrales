import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { useImageUpload } from "../../hooks/useImageUpload";
import { ProductImage } from "../commerce/ProductImage";
import "../../styles/uploader.css";

interface Props {
  value: string;
  onChange: (url: string) => void;
  /** Avisa si hay una subida en curso, para bloquear el guardado del producto. */
  onBusyChange?: (busy: boolean) => void;
}

function UploadIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
    </svg>
  );
}

export function ImageUploader({ value, onChange, onBusyChange }: Props) {
  const upload = useImageUpload(onChange);
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const hasImage = Boolean(upload.preview || value);

  useEffect(() => { onBusyChange?.(upload.pending); }, [upload.pending, onBusyChange]);

  const choose = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Se vacía el campo para poder elegir otra vez el mismo archivo si la subida falla.
    event.target.value = "";
    upload.start(file);
  };
  const drop = (event: DragEvent) => {
    event.preventDefault();
    setDragging(false);
    upload.start(event.dataTransfer.files[0]);
  };
  const over = (event: DragEvent) => {
    event.preventDefault();
    if (!upload.pending) setDragging(true);
  };

  return (
    <div className="grid gap-2" aria-busy={upload.pending}>
      <p id="imagen-ayuda" className="text-sm font-medium">Imagen del producto</p>
      <div
        data-testid="dropzone"
        data-dragging={dragging}
        className="dropzone"
        onDragEnter={over}
        onDragOver={over}
        onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false); }}
        onDrop={drop}
      >
        <ProductImage src={upload.preview || value} alt="Vista previa de la imagen" className="w-40 shrink-0" />
        <div className="grid min-w-0 justify-items-start gap-2">
          <button type="button" className="btn btn-primary" disabled={upload.pending} aria-describedby="imagen-ayuda imagen-formatos"
            onClick={() => input.current?.click()}>
            <UploadIcon />
            {upload.pending ? "Subiendo…" : hasImage ? "Cambiar imagen" : "Subir imagen"}
          </button>
          <p id="imagen-formatos" className="text-sm text-muted">
            {dragging ? "Soltá la imagen acá" : "Arrastrá una imagen o elegí un archivo. JPG, PNG o WebP, hasta 2 MB."}
          </p>
          {upload.pending && <progress aria-label="Progreso de la subida" max={100} value={upload.progress} className="w-full max-w-56" />}
        </div>
        <input ref={input} data-testid="image-input" type="file" accept="image/jpeg,image/png,image/webp" tabIndex={-1} aria-hidden="true"
          className="sr-only" onChange={choose} />
      </div>
      <p role="status" className="min-h-5 text-sm text-ok">
        {upload.pending ? `Subiendo imagen… ${upload.progress}%` : upload.done && !upload.error ? "Imagen subida. Guardá el producto para aplicarla." : ""}
      </p>
      {upload.error && <p role="alert" className="text-sm text-danger">{upload.error}</p>}
    </div>
  );
}
