const AUTH_MESSAGES: Record<string, string> = {
  "auth/invalid-credential": "El correo o la contraseña no coinciden.",
  "auth/email-already-in-use": "Ya existe una cuenta con ese correo.",
  "auth/weak-password": "La contraseña debe tener al menos 6 caracteres, una mayúscula y un símbolo.",
  "auth/invalid-email": "Ese correo no es válido.",
  "auth/popup-closed-by-user": "Cerraste la ventana de Google antes de terminar.",
  "auth/too-many-requests": "Hubo demasiados intentos. Esperá un momento.",
  "permission-denied": "No tenés permiso para hacer eso.",
};

export function errorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null && "code" in error) {
    const known = AUTH_MESSAGES[String(error.code)];
    if (known) return known;
  }
  return "Algo salió mal. Probá de nuevo.";
}
