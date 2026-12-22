import * as sdk from "firebase/auth";
import { login, loginWithGoogle, logout, observeSession, register } from "./auth.service";

vi.unmock("./auth.service");
vi.mock("firebase/auth", () => ({
  GoogleAuthProvider: class {},
  createUserWithEmailAndPassword: vi.fn(async () => ({ user: { uid: "u1" } })),
  signInWithEmailAndPassword: vi.fn(async () => undefined),
  signInWithPopup: vi.fn(async () => undefined),
  signOut: vi.fn(async () => undefined),
  updateProfile: vi.fn(async () => undefined),
  onAuthStateChanged: vi.fn(() => () => undefined),
}));

describe("auth.service", () => {
  it("delega en Firebase Auth", async () => {
    await register("Ana", "a@b.c", "Secreto!1");
    await login("a@b.c", "Secreto!1");
    await loginWithGoogle();
    await logout();
    observeSession(vi.fn());
    expect(sdk.updateProfile).toHaveBeenCalledWith({ uid: "u1" }, { displayName: "Ana" });
    expect(sdk.signInWithEmailAndPassword).toHaveBeenCalled();
    expect(sdk.signInWithPopup).toHaveBeenCalled();
    expect(sdk.signOut).toHaveBeenCalled();
    expect(sdk.onAuthStateChanged).toHaveBeenCalled();
  });

  it("no llama a Firebase si la contraseña no cumple la política", async () => {
    vi.mocked(sdk.createUserWithEmailAndPassword).mockClear();
    await expect(register("Ana", "a@b.c", "secreto")).rejects.toThrow(/mayúscula/);
    expect(sdk.createUserWithEmailAndPassword).not.toHaveBeenCalled();
  });
});
