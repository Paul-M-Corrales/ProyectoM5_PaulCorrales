import { useState, type FormEvent } from "react";
import { ErrorState, FormError, LoadingState } from "../../components/feedback/States";
import { Button } from "../../components/ui/Button";
import { useAsyncAction } from "../../hooks/useAsyncAction";
import { useCategories } from "../../hooks/useCategories";
import { deleteCategory, saveCategory } from "../../services/categories.service";
import { words } from "../../utils/search";

export function CategoriesPage() {
  const { categories, loading, error } = useCategories();
  const [name, setName] = useState("");
  const action = useAsyncAction();

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message="No pudimos cargar las categorías." />;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const id = words(name).join("-");
    const saved = await action.run(async () => {
      if (!id || categories.some((c) => c.id === id)) throw new Error("Esa categoría ya existe o el nombre no es válido.");
      await saveCategory({ id, name: name.trim(), order: Math.max(0, ...categories.map((c) => c.order)) + 1 });
    });
    if (saved) setName("");
  };

  return (
    <div className="max-w-xl">
      <h1 className="mb-4 text-3xl">Categorías</h1>
      <form onSubmit={submit} className="mb-4 flex flex-wrap gap-2">
        <input className="input flex-1" aria-label="Nombre de la nueva categoría" required maxLength={40}
          value={name} onChange={(e) => setName(e.target.value)} />
        <Button type="submit" disabled={action.pending}>Agregar</Button>
      </form>
      <FormError message={action.error} />
      <ul className="grid gap-2">
        {categories.map((c) => (
          <li key={c.id} className="card flex items-center justify-between gap-3">
            <span>{c.name}</span>
            <Button variant="danger" aria-label={`Borrar ${c.name}`} disabled={action.pending}
              onClick={() => window.confirm(`¿Borrar la categoría "${c.name}"?`) && void action.run(() => deleteCategory(c.id))}>
              Borrar
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}
