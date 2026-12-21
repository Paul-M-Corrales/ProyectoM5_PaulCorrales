import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { FormError } from "../components/feedback/States";
import { Button } from "../components/ui/Button";
import { Field } from "../components/ui/Field";
import { GoogleButton } from "../components/ui/GoogleButton";
import { useAuth } from "../contexts/auth/useAuth";
import { useAsyncAction } from "../hooks/useAsyncAction";

export function LoginPage() {
  const { user, login, loginWithGoogle, error } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const action = useAsyncAction();
  const from = (useLocation().state as { from?: string } | null)?.from ?? "/";

  if (user) return <Navigate to={from} replace />;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void action.run(() => login(email, password));
  };

  return (
    <form onSubmit={submit} className="grid gap-4">
      <h1 className="text-2xl">Ingresá a tu cuenta</h1>
      <Field label="Correo" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      <Field label="Contraseña" type="password" autoComplete="current-password" required value={password}
        onChange={(e) => setPassword(e.target.value)} />
      <FormError message={action.error ?? error} />
      <Button type="submit" disabled={action.pending}>Ingresar</Button>
      <GoogleButton disabled={action.pending} onClick={() => void action.run(loginWithGoogle)} />
      <p className="text-sm">¿No tenés cuenta? <Link to="/registrarse" state={{ from }} className="text-accent underline">Registrate</Link></p>
    </form>
  );
}
