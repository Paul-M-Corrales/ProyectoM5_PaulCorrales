import { act, fireEvent, render, screen } from "@testing-library/react";
import { ToastProvider } from "../../contexts/toast/ToastProvider";
import { useToast } from "../../contexts/toast/useToast";

function Buttons() {
  const toast = useToast();
  return (
    <>
      <button onClick={() => toast.success("Teclado agregado", "Listo")}>éxito</button>
      <button onClick={() => toast.error("Sin stock de Mouse")}>error</button>
      <button onClick={() => toast.info("Aviso")}>info</button>
      <button onClick={() => ["a", "b", "c", "d", "e"].forEach((m) => toast.info(`Aviso ${m}`))}>muchos</button>
    </>
  );
}

// Con timers falsos user-event se cuelga (Testing Library solo reconoce los de Jest): se usa fireEvent.
const setup = () => {
  vi.useFakeTimers();
  render(<ToastProvider><Buttons /></ToastProvider>);
  return { click: (name: string) => fireEvent.click(screen.getByRole("button", { name })) };
};
const wait = (ms: number) => act(async () => { vi.advanceTimersByTime(ms); });

afterEach(() => vi.useRealTimers());

describe("notificaciones", () => {
  it("la región aria-live existe desde el principio, vacía", () => {
    setup();
    const region = screen.getByRole("region", { name: "Notificaciones" });
    expect(region).toHaveAttribute("aria-live", "polite");
    expect(region).toBeEmptyDOMElement();
  });

  it("muestra título y mensaje y desaparece sola a los ~3 segundos", async () => {
    const user = setup();
    user.click("éxito");
    expect(screen.getByText("Listo")).toBeInTheDocument();
    expect(screen.getByText("Teclado agregado")).toBeInTheDocument();
    await wait(2900);
    expect(screen.getByText("Teclado agregado")).toBeInTheDocument();
    await wait(200); // pasa los 3 s: empieza a cerrarse
    await wait(300); // termina la animación de salida
    expect(screen.queryByText("Teclado agregado")).not.toBeInTheDocument();
  });

  it("se puede cerrar a mano", async () => {
    const user = setup();
    user.click("info");
    user.click("Cerrar notificación");
    await wait(300);
    expect(screen.queryByText("Aviso")).not.toBeInTheDocument();
  });

  it("los errores se anuncian como alerta", async () => {
    const user = setup();
    user.click("error");
    expect(screen.getByRole("alert")).toHaveTextContent("Sin stock de Mouse");
  });

  it("no acumula más de tres", async () => {
    const user = setup();
    user.click("muchos");
    expect(screen.queryByText("Aviso a")).not.toBeInTheDocument();
    expect(screen.queryByText("Aviso b")).not.toBeInTheDocument();
    ["Aviso c", "Aviso d", "Aviso e"].forEach((text) => expect(screen.getByText(text)).toBeInTheDocument());
  });

  it("un aviso repetido no se apila", async () => {
    const user = setup();
    for (let i = 0; i < 4; i++) user.click("info");
    expect(screen.getAllByText("Aviso")).toHaveLength(1);
  });

  it("se pausa mientras el mouse está encima y sigue después", async () => {
    const user = setup();
    user.click("info");
    fireEvent.mouseEnter(screen.getByText("Aviso"));
    await wait(10_000);
    expect(screen.getByText("Aviso")).toBeInTheDocument();
    fireEvent.mouseLeave(screen.getByText("Aviso"));
    await wait(3100);
    await wait(300);
    expect(screen.queryByText("Aviso")).not.toBeInTheDocument();
  });
});
