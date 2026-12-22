import { useLocation } from "react-router-dom";
import { backdropForPath } from "../../config/backdrops";
import { PageBackdrop } from "../commerce/PageBackdrop";

/** Fondo según la ruta actual (carrito, favoritos, checkout, compras, perfil). Se mantiene en todos los estados de la pantalla. */
export function RouteBackdrop() {
  const name = backdropForPath(useLocation().pathname);
  return name ? <PageBackdrop name={name} /> : null;
}
