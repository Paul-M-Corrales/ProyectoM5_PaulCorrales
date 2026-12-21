import { useState, type FormEvent } from "react";
import { FormError } from "../components/feedback/States";
import { Button } from "../components/ui/Button";
import { Field } from "../components/ui/Field";
import { useAuth } from "../contexts/auth/useAuth";
import { useAsyncAction } from "../hooks/useAsyncAction";

export function ProfilePage() {
  const { user, rename } = useAuth();
  const [name, setName] = useState(user?.displayName ?? "");
  const [saved, setSaved] = useState(false);
  const action = useAsyncAction();

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSaved(await action.run(() => rename(name.trim())));
  };

  return (
    <form onSubmit={submit} className="card mx-auto grid max-w-md gap-4 p-6">
      <h1 className="text-2xl">Tu perfil</h1>
      <p className="text-sm text-muted">{user?.email} · {user?.role === "admin" ? "Administrador" : "Cliente"}</p>
      <Field label="Nombre visible" required minLength={2} maxLength={80} value={name}
        onChange={(e) => { setName(e.target.value); setSaved(false); }} />
      <FormError message={action.error} />
      {saved && <p role="status" className="text-sm text-ok">Cambios guardados.</p>}
      <Button type="submit" disabled={action.pending}>Guardar</Button>
    </form>
  );
}
