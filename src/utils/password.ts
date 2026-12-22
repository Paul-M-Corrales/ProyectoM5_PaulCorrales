export const PASSWORD_HINT = "Mínimo 6 caracteres, una mayúscula y un símbolo.";

/** Devuelve el mensaje de error, o null si la contraseña cumple la política. */
export function passwordProblem(password: string): string | null {
  if (password.length < 6) return "La contraseña debe tener al menos 6 caracteres.";
  if (!/\p{Lu}/u.test(password)) return "La contraseña debe incluir al menos una mayúscula.";
  if (!/[^\p{L}\p{N}\s]/u.test(password)) return "La contraseña debe incluir al menos un símbolo (por ejemplo ! @ # $ %).";
  return null;
}
