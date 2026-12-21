import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import * as authService from "../../services/auth.service";
import { ensureProfile, observeProfile, updateDisplayName } from "../../services/users.service";
import { errorMessage } from "../../utils/errors";
import { AuthContext } from "./AuthContext";
import type { AuthContextValue, AuthState } from "./auth.types";

const SIGNED_OUT: AuthState = { user: null, loading: false, error: null };

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ user: null, loading: true, error: null });
  // El nombre del registro llega antes de que Firebase lo guarde en la sesión.
  const pendingName = useRef<string | null>(null);

  useEffect(() => {
    let stopProfile: (() => void) | undefined;
    let session = 0;
    const fail = (error: unknown) => setState({ user: null, loading: false, error: errorMessage(error) });

    const stopSession = authService.observeSession((firebaseUser) => {
      const current = ++session;
      stopProfile?.();
      if (!firebaseUser) return setState(SIGNED_OUT);
      setState({ user: null, loading: true, error: null });
      const { uid, email = "", displayName } = firebaseUser;
      const name = pendingName.current ?? displayName ?? email?.split("@")[0] ?? "Cliente";
      pendingName.current = null;
      ensureProfile(uid, email ?? "", name.slice(0, 80))
        .then(() => {
          if (current !== session) return;
          stopProfile = observeProfile(uid, (user) => setState({ user, loading: false, error: null }), fail);
        })
        .catch(fail);
    });
    return () => {
      stopProfile?.();
      stopSession();
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      ...state,
      register: async (name, email, password) => {
        pendingName.current = name;
        await authService.register(name, email, password);
      },
      login: authService.login,
      loginWithGoogle: authService.loginWithGoogle,
      logout: authService.logout,
      rename: async (name) => {
        if (state.user) await updateDisplayName(state.user.uid, name);
      },
    }),
    [state],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
