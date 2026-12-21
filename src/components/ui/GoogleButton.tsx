import { Button } from "./Button";

export function GoogleButton({ onClick, disabled }: { onClick: () => void; disabled: boolean }) {
  return <Button variant="ghost" onClick={onClick} disabled={disabled}>Continuar con Google</Button>;
}
