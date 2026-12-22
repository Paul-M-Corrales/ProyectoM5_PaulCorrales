import { useState } from "react";
import { Outlet } from "react-router-dom";
import loginSmall from "../../assets/login-gamer-960.webp";
import loginLarge from "../../assets/login-gamer.webp";
import "../../styles/auth.css";
import { Logo } from "./Logo";

export function AuthLayout() {
  const [imageFailed, setImageFailed] = useState(false);
  return (
    <main className="auth-screen">
      {!imageFailed && (
        <img className="auth-bg" src={loginLarge} srcSet={`${loginSmall} 960w, ${loginLarge} 1672w`} sizes="100vw"
          width={1672} height={941} alt="" onError={() => setImageFailed(true)} />
      )}
      <div className="auth-content">
        <div className="auth-logo"><Logo /></div>
        <div className="auth-card"><Outlet /></div>
      </div>
    </main>
  );
}
