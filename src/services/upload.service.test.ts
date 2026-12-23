import { auth } from "../config/firebase";
import { uploadProductImage } from "./upload.service";

const signIn = () => Object.assign(auth, { currentUser: { getIdToken: async () => "t" } });

describe("subida de imágenes (POST prefirmado a S3)", () => {
  class FakeXhr {
    static last: FakeXhr;
    status = 204; responseText = "";
    method = ""; url = ""; sent: FormData | undefined;
    upload: { onprogress?: (e: { lengthComputable: boolean; loaded: number; total: number }) => void } = {};
    onload?: () => void; onerror?: () => void;
    constructor() { FakeXhr.last = this; }
    open(method: string, url: string) { this.method = method; this.url = url; }
    send(body: FormData) {
      this.sent = body;
      this.upload.onprogress?.({ lengthComputable: true, loaded: 1, total: 2 });
      this.onload?.();
    }
  }
  const presigned = { url: "https://bucket.s3.us-east-2.amazonaws.com/", fields: { key: "products/a.png", "Content-Type": "image/png", Policy: "p" }, key: "products/a.png" };
  const calls: { path: string; body: unknown }[] = [];
  const fetchMock = vi.fn(async (path: string, init: { body: string }) => {
    calls.push({ path, body: JSON.parse(init.body) });
    const ok = path.endsWith("/upload") ? presigned : { imageUrl: "/api/image?key=products%2Fa.png" };
    return new Response(JSON.stringify(ok), { status: 200 });
  });
  beforeEach(() => { calls.length = 0; vi.stubGlobal("XMLHttpRequest", FakeXhr); vi.stubGlobal("fetch", fetchMock); });
  afterEach(() => vi.unstubAllGlobals());

  it("pide la autorización, sube directo a S3 con el archivo al final y confirma", async () => {
    signIn();
    const file = new File(["x"], "a.png", { type: "image/png" });
    const progress = vi.fn();
    await expect(uploadProductImage(file, progress)).resolves.toBe("/api/image?key=products%2Fa.png");
    expect(calls).toEqual([
      { path: "/api/upload", body: { contentType: "image/png", size: 1 } },
      { path: "/api/upload-confirm", body: { key: "products/a.png" } },
    ]);
    const xhr = FakeXhr.last;
    expect(xhr).toMatchObject({ method: "POST", url: presigned.url });
    expect([...xhr.sent!.keys()]).toEqual(["key", "Content-Type", "Policy", "file"]);
    expect(xhr.sent!.get("file")).toBeInstanceOf(File);
    expect(progress).toHaveBeenCalledWith(50);
  });

  it("informa archivos inválidos antes de pedir nada al servidor", async () => {
    signIn();
    await expect(uploadProductImage(new File(["x"], "a.gif", { type: "image/gif" }))).rejects.toThrow("JPG");
    await expect(uploadProductImage(new File([new Uint8Array(2 * 1024 * 1024 + 1)], "a.png", { type: "image/png" }))).rejects.toThrow("2 MB");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("traduce los rechazos de S3 y los fallos de red sin llegar a confirmar", async () => {
    signIn();
    const file = new File(["x"], "a.png", { type: "image/png" });
    const send = vi.spyOn(FakeXhr.prototype, "send");
    send.mockImplementationOnce(function (this: FakeXhr) { this.status = 400; this.responseText = "<Code>EntityTooLarge</Code>"; this.onload?.(); });
    await expect(uploadProductImage(file)).rejects.toThrow("2 MB");
    send.mockImplementationOnce(function (this: FakeXhr) { this.status = 403; this.onload?.(); });
    await expect(uploadProductImage(file)).rejects.toThrow("venció");
    send.mockImplementationOnce(function (this: FakeXhr) { this.onerror?.(); });
    await expect(uploadProductImage(file)).rejects.toThrow("conexión");
    expect(calls.filter((c) => c.path.endsWith("upload-confirm"))).toHaveLength(0);
  });

  it("muestra el rechazo del servidor (por ejemplo, un customer)", async () => {
    signIn();
    fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({ error: "Solo un administrador puede subir imágenes." }), { status: 403 }));
    await expect(uploadProductImage(new File(["x"], "a.png", { type: "image/png" }))).rejects.toThrow("administrador");
  });

  it("exige sesión", async () => {
    Object.assign(auth, { currentUser: null });
    await expect(uploadProductImage(new File(["x"], "a.png", { type: "image/png" }))).rejects.toThrow("Iniciá sesión");
  });
});
