import { useState, type FormEvent } from "react";
import { useAsyncAction } from "../../hooks/useAsyncAction";
import type { Category, ProductInput } from "../../types/product.types";
import { productError, specsToText, textToSpecs } from "../../utils/product-form";
import { FormError } from "../feedback/States";
import { Button } from "../ui/Button";
import { Field } from "../ui/Field";
import { ImageUploader } from "./ImageUploader";

interface Props {
  initial: ProductInput;
  categories: Category[];
  onSave: (input: ProductInput) => Promise<unknown>;
}

export function ProductForm({ initial, categories, onSave }: Props) {
  const [input, setInput] = useState(initial);
  const [specs, setSpecs] = useState(specsToText(initial.specs));
  const action = useAsyncAction();
  const set = (patch: Partial<ProductInput>) => setInput((current) => ({ ...current, ...patch }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const product = { ...input, specs: textToSpecs(specs) };
    void action.run(async () => {
      const invalid = productError(product);
      if (invalid) throw new Error(invalid);
      await onSave(product);
    });
  };

  return (
    <form onSubmit={submit} noValidate className="card grid max-w-2xl gap-4">
      <Field label="Nombre" value={input.name} maxLength={100} onChange={(e) => set({ name: e.target.value })} />
      <Field label="Marca" value={input.brand} maxLength={40} onChange={(e) => set({ brand: e.target.value })} />
      <label className="grid gap-1.5 text-sm font-medium">Categoría
        <select className="input" value={input.categoryId} onChange={(e) => set({ categoryId: e.target.value })}>
          <option value="">Elegí una</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </label>
      <label className="grid gap-1.5 text-sm font-medium">Descripción
        <textarea className="input" rows={4} maxLength={1000} value={input.description}
          onChange={(e) => set({ description: e.target.value })} />
      </label>
      <label className="grid gap-1.5 text-sm font-medium">Especificaciones (una por línea, "Dato: valor")
        <textarea className="input" rows={4} value={specs} onChange={(e) => setSpecs(e.target.value)} />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Precio (ARS)" type="number" min={1} step={1} value={input.price || ""} onChange={(e) => set({ price: Number(e.target.value) })} />
        <Field label="Stock" type="number" min={0} step={1} value={input.stock} onChange={(e) => set({ stock: Number(e.target.value) })} />
      </div>
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={input.active} onChange={(e) => set({ active: e.target.checked })} /> Visible en la tienda
      </label>
      <ImageUploader value={input.imageUrl} onChange={(imageUrl) => set({ imageUrl })} />
      <FormError message={action.error} />
      <Button type="submit" disabled={action.pending}>Guardar producto</Button>
    </form>
  );
}
