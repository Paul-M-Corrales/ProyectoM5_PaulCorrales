import type { UserProfile } from "../../types/user.types";

export interface AuthState {
  user: UserProfile | null;
  loading: boolean;
  error: string | null;
}

export interface AuthContextValue extends AuthState {
  register: (name: string, email: string, password: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  rename: (name: string) => Promise<void>;
}
