import { Outlet } from "react-router-dom";
import { Logo } from "./Logo";

export function AuthLayout() {
  return (
    <main className="grid min-h-screen place-content-center justify-items-center gap-6 p-4">
      <Logo />
      <div className="card w-[min(24rem,calc(100vw-2rem))] p-6">
        <Outlet />
      </div>
    </main>
  );
}
