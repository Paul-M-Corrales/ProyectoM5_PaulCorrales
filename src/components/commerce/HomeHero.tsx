import { Link } from "react-router-dom";
import heroSmall from "../../assets/hero-gamer-960.webp";
import heroLarge from "../../assets/hero-gamer.webp";
import "../../styles/hero.css";

export function HomeHero({ onBrowse }: { onBrowse: () => void }) {
  return (
    <section className="hero">
      <img className="hero-image" src={heroLarge} srcSet={`${heroSmall} 960w, ${heroLarge} 1672w`}
        sizes="100vw" width={1672} height={941} alt="" />
      <div className="container-page hero-content">
        <div className="grid gap-5 lg:max-w-xl">
          <h1 className="text-4xl leading-tight md:text-6xl">Armá un equipo que aguante la partida larga</h1>
          <p className="max-w-xl text-lg text-muted">Teclados, placas, monitores y sillas, con stock y especificaciones a la vista.</p>
          <div className="flex flex-wrap gap-3">
            <Link to="/catalogo" onClick={onBrowse} className="btn btn-primary">Ver catálogo</Link>
            <Link to="/carrito" className="btn btn-ghost">Ir al carrito</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
