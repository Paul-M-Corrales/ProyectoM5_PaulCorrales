import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { FormError } from "../components/feedback/States";
import { Button } from "../components/ui/Button";
import { Field } from "../components/ui/Field";
import { GoogleButton } from "../components/ui/GoogleButton";
import { useAuth } from "../contexts/auth/useAuth";
import { useAsyncAction } from "../hooks/useAsyncAction";
import { PASSWORD_HINT, passwordProblem } from "../utils/password";

export function RegisterPage() {
  const { user, register, loginWithGoogle } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [touched, setTouched] = useState(false);
  const action = useAsyncAction();
  const from = (useLocation().state as { from?: string } | null)?.from ?? "/";

  if (user) return <Navigate to={from} replace />;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setTouched(true);
    if (passwordProblem(form.password)) return;
    void action.run(() => register(form.name.trim(), form.email, form.password));
  };

  return (
    <form onSubmit={submit} className="grid gap-4">
      <h1 className="text-2xl">Creá tu cuenta</h1>
      <Field label="Nombre" autoComplete="name" required minLength={2} maxLength={80} value={form.name}
        onChange={(e) => setForm({ ...form, name: e.target.value })} />
      <Field label="Correo" type="email" autoComplete="email" required value={form.email}
        onChange={(e) => setForm({ ...form, email: e.target.value })} />
      <Field label="Contraseña" type="password" autoComplete="new-password" required minLength={6} value={form.password}
        onChange={(e) => setForm({ ...form, password: e.target.value })} />
      <p className={`-mt-2 text-sm ${touched && passwordProblem(form.password) ? "text-red-700" : ""}`} role="note">
        {touched ? passwordProblem(form.password) ?? PASSWORD_HINT : PASSWORD_HINT}
      </p>
      <FormError message={action.error} />
      <Button type="submit" disabled={action.pending}>Registrarme</Button>
      <GoogleButton disabled={action.pending} onClick={() => void action.run(loginWithGoogle)} />
      <p className="text-sm">¿Ya tenés cuenta? <Link to="/ingresar" state={{ from }} className="text-accent underline">Ingresá</Link></p>
    </form>
  );
}
