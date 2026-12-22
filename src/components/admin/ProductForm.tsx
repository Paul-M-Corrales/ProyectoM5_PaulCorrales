import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useAsyncAction } from "../../hooks/useAsyncAction";
import type { Category, ProductInput } from "../../types/product.types";
import { normalizeWholeInput } from "../../utils/number-input";
import { parseNumberFields, productError, specsToText, textToSpecs, type NumberErrors, type NumberFields } from "../../utils/product-form";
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
  // Precio y stock se editan como texto (se pueden borrar del todo) y se convierten al guardar.
  const [numbers, setNumbers] = useState<NumberFields>({ price: initial.price ? String(initial.price) : "", stock: String(initial.stock) });
  const [numberErrors, setNumberErrors] = useState<NumberErrors>({});
  const action = useAsyncAction();
  const [uploading, setUploading] = useState(false);
  const onImage = useCallback((imageUrl: string) => setInput((current) => ({ ...current, imageUrl })), []);
  const form = useRef<HTMLFormElement>(null);
  // Tras un envío con errores el foco va al primer campo marcado (no mientras se corrige otro campo).
  const focusInvalid = useRef(false);
  useEffect(() => {
    if (!focusInvalid.current) return;
    focusInvalid.current = false;
    form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [numberErrors]);
  const setNumber = (field: keyof NumberFields, raw: string) => {
    setNumbers((current) => ({ ...current, [field]: normalizeWholeInput(raw) }));
    setNumberErrors((current) => ({ ...current, [field]: undefined }));
  };
  const set = (patch: Partial<ProductInput>) => setInput((current) => ({ ...current, ...patch }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (uploading) return;
    const parsed = parseNumberFields(numbers);
    const numbersOk = "values" in parsed;
    focusInvalid.current = !numbersOk;
    setNumberErrors(numbersOk ? {} : parsed.errors);
    // Con números inválidos se valida igual el resto del formulario, para mostrar todo junto.
    const product = { ...input, specs: textToSpecs(specs), ...(numbersOk ? parsed.values : { price: 1, stock: 0 }) };
    void action.run(async () => {
      const invalid = productError(product);
      if (invalid) throw new Error(invalid);
      if (!numbersOk) throw new Error("Revisá el precio y el stock.");
      await onSave(product);
    });
  };

  return (
    <form ref={form} onSubmit={submit} noValidate className="card grid max-w-2xl gap-4">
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
        <Field label="Precio (ARS)" type="text" inputMode="numeric" pattern="[0-9]*" autoComplete="off" enterKeyHint="next"
          value={numbers.price} error={numberErrors.price} onChange={(e) => setNumber("price", e.target.value)} />
        <Field label="Stock" type="text" inputMode="numeric" pattern="[0-9]*" autoComplete="off" enterKeyHint="done"
          value={numbers.stock} error={numberErrors.stock} onChange={(e) => setNumber("stock", e.target.value)} />
      </div>
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={input.active} onChange={(e) => set({ active: e.target.checked })} /> Visible en la tienda
      </label>
      <ImageUploader value={input.imageUrl} onChange={onImage} onBusyChange={setUploading} />
      <FormError message={action.error} />
      <Button type="submit" disabled={action.pending || uploading}>Guardar producto</Button>
    </form>
  );
}
