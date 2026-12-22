import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { ProductForm } from "./ProductForm";
import { ImageUploader } from "./ImageUploader";
import { makeProduct } from "../../test/fixtures";

const upload = vi.fn<(file: File, onProgress?: (p: number) => void) => Promise<string>>();
vi.mock("../../services/upload.service", () => ({ uploadProductImage: (...a: Parameters<typeof upload>) => upload(...a) }));

const png = (name = "a.png", size = 10) => new File([new Uint8Array(size)], name, { type: "image/png" });
const input = () => screen.getByTestId("image-input") as HTMLInputElement;

function Harness({ initial = "" }: { initial?: string }) {
  const [url, setUrl] = useState(initial);
  return <><ImageUploader value={url} onChange={setUrl} /><output data-testid="url">{url}</output></>;
}

beforeEach(() => {
  upload.mockReset();
  URL.createObjectURL = vi.fn(() => "blob:preview");
  URL.revokeObjectURL = vi.fn();
});

describe("ImageUploader", () => {
  it("muestra «Subir imagen» sin imagen y «Cambiar imagen» cuando ya hay una", () => {
    const { unmount } = render(<Harness />);
    expect(screen.getByRole("button", { name: /Subir imagen/ })).toBeInTheDocument();
    expect(screen.getByText(/JPG, PNG o WebP, hasta 2 MB/)).toBeInTheDocument();
    unmount();
    render(<Harness initial="/api/image?key=products%2Fold.png" />);
    expect(screen.getByRole("button", { name: /Cambiar imagen/ })).toBeInTheDocument();
  });

  it("el botón se alcanza con el teclado y abre el selector", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const click = vi.spyOn(input(), "click");
    await user.tab();
    const button = screen.getByRole("button", { name: /Subir imagen/ });
    expect(button).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(click).toHaveBeenCalledTimes(1);
    expect(input()).toHaveAttribute("tabindex", "-1");
  });

  it("sube un archivo, muestra vista previa, progreso y confirmación", async () => {
    let finish: (url: string) => void = () => undefined;
    upload.mockImplementation((_f, onProgress) => new Promise((resolve) => { onProgress?.(40); finish = resolve; }));
    render(<Harness />);
    fireEvent.change(input(), { target: { files: [png()] } });
    expect(await screen.findByText(/Subiendo imagen… 40%/)).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Progreso de la subida" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Subiendo/ })).toBeDisabled();
    expect(screen.getByAltText("Vista previa de la imagen")).toHaveAttribute("src", "blob:preview");
    await act(async () => finish("/api/image?key=products%2Fnew.png"));
    expect(await screen.findByText(/Imagen subida/)).toBeInTheDocument();
    expect(screen.getByTestId("url")).toHaveTextContent("products%2Fnew.png");
    expect(screen.getByRole("button", { name: /Cambiar imagen/ })).toBeEnabled();
  });

  it("acepta un archivo arrastrado y marca el área mientras se arrastra", async () => {
    upload.mockResolvedValue("/api/image?key=products%2Fdrop.png");
    render(<Harness />);
    const zone = screen.getByTestId("dropzone");
    fireEvent.dragEnter(zone, { dataTransfer: { files: [] } });
    expect(zone).toHaveAttribute("data-dragging", "true");
    expect(screen.getByText("Soltá la imagen acá")).toBeInTheDocument();
    fireEvent.drop(zone, { dataTransfer: { files: [png("drop.png")] } });
    expect(zone).toHaveAttribute("data-dragging", "false");
    await waitFor(() => expect(screen.getByTestId("url")).toHaveTextContent("drop.png"));
  });

  it.each([
    ["un formato no permitido", new File(["x"], "a.gif", { type: "image/gif" }), "JPG, PNG o WebP"],
    ["más de 2 MB", png("grande.png", 2 * 1024 * 1024 + 1), "hasta 2 MB"],
  ])("rechaza %s con un mensaje claro y sin subir nada", async (_name, file, message) => {
    render(<Harness initial="/api/image?key=products%2Fold.png" />);
    fireEvent.change(input(), { target: { files: [file] } });
    expect(await screen.findByRole("alert")).toHaveTextContent(message);
    expect(upload).not.toHaveBeenCalled();
    expect(screen.getByTestId("url")).toHaveTextContent("old.png");
  });

  it("si falla conserva la imagen anterior y deja elegir de nuevo el mismo archivo", async () => {
    upload.mockRejectedValueOnce(new Error("No pudimos subir la imagen. Probá de nuevo.")).mockResolvedValueOnce("/api/image?key=products%2Fok.png");
    render(<Harness initial="/api/image?key=products%2Fold.png" />);
    const file = png();
    fireEvent.change(input(), { target: { files: [file] } });
    expect(await screen.findByRole("alert")).toHaveTextContent("No pudimos subir la imagen");
    expect(screen.getByTestId("url")).toHaveTextContent("old.png");
    expect(screen.getByAltText("Vista previa de la imagen")).toHaveAttribute("src", "/api/image?key=products%2Fold.png");
    expect(input().value).toBe("");
    fireEvent.change(input(), { target: { files: [file] } });
    await waitFor(() => expect(screen.getByTestId("url")).toHaveTextContent("ok.png"));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(upload).toHaveBeenCalledTimes(2);
  });

  it("no inicia una segunda subida mientras otra está en curso", async () => {
    let finish: (url: string) => void = () => undefined;
    upload.mockImplementation(() => new Promise((resolve) => { finish = resolve; }));
    render(<Harness />);
    fireEvent.change(input(), { target: { files: [png("1.png")] } });
    fireEvent.change(input(), { target: { files: [png("2.png")] } });
    fireEvent.drop(screen.getByTestId("dropzone"), { dataTransfer: { files: [png("3.png")] } });
    expect(upload).toHaveBeenCalledTimes(1);
    await act(async () => finish("/api/image?key=products%2F1.png"));
  });
});

describe("ProductForm con imagen", () => {
  it("deshabilita Guardar producto mientras se sube la imagen", async () => {
    let finish: (url: string) => void = () => undefined;
    upload.mockImplementation(() => new Promise((resolve) => { finish = resolve; }));
    render(<ProductForm initial={makeProduct()} categories={[]} onSave={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Guardar producto" })).toBeEnabled();
    fireEvent.change(input(), { target: { files: [png()] } });
    await waitFor(() => expect(screen.getByRole("button", { name: "Guardar producto" })).toBeDisabled());
    await act(async () => finish("/api/image?key=products%2Fn.png"));
    await waitFor(() => expect(screen.getByRole("button", { name: "Guardar producto" })).toBeEnabled());
  });
});
