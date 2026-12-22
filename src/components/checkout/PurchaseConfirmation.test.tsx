import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { makeOrder } from "../../test/fixtures";
import type { Order } from "../../types/order.types";
import { LOAD_TIMEOUT_MS, PurchaseConfirmation } from "./PurchaseConfirmation";

type Observer = (id: string, onData: (o: Order | null) => void, onError: (e: Error) => void) => () => void;
const observe = vi.fn<Observer>();
const createOrder = vi.fn();
vi.mock("../../services/orders.service", () => ({
  observeOrder: (...args: Parameters<Observer>) => observe(...args),
  createOrder: (...args: unknown[]) => createOrder(...args),
}));

const show = () => render(<MemoryRouter><PurchaseConfirmation orderId="u1_1a2b3c4d-5678" /></MemoryRouter>);

describe("PurchaseConfirmation: error de lectura", () => {
  beforeEach(() => { observe.mockReset(); createOrder.mockReset(); });
  afterEach(() => vi.useRealTimers());

  it("si la consulta falla avisa y reintenta solo la lectura, sin crear otra orden", () => {
    observe.mockImplementationOnce((_id, _ok, onError) => { onError(new Error("sin red")); return () => undefined; });
    observe.mockImplementationOnce((_id, onData) => { onData(makeOrder({ total: 178000 })); return () => undefined; });
    show();
    expect(screen.getByRole("alert")).toHaveTextContent("reintentar no genera otra orden");
    expect(screen.queryByText("Cargando…")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.getByText("Pendiente")).toBeInTheDocument();
    expect(observe).toHaveBeenCalledTimes(2);
    expect(createOrder).not.toHaveBeenCalled();
  });

  it("si la consulta no responde, tras la espera ofrece reintentar", async () => {
    vi.useFakeTimers();
    observe.mockImplementation(() => () => undefined);
    show();
    expect(screen.getAllByText("Cargando…")).toHaveLength(3);
    await act(async () => { vi.advanceTimersByTime(LOAD_TIMEOUT_MS + 100); });
    expect(screen.getByRole("alert")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(screen.getAllByText("Cargando…")).toHaveLength(3);
    expect(createOrder).not.toHaveBeenCalled();
  });
});
