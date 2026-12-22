// @vitest-environment node
import { imageUrlForKey, isProductKey, keyFromImageUrl, s3Config } from "../_lib/s3.js";

describe("s3", () => {
  it("ida y vuelta de la referencia estable", () => {
    const key = "products/teclados-01-abcd1234.jpg";
    expect(keyFromImageUrl(imageUrlForKey(key))).toBe(key);
    expect(keyFromImageUrl("/catalog/teclados-01.jpg")).toBeNull();
    expect(keyFromImageUrl("/api/image?key=otra%2Fa.png")).toBeNull();
  });

  it("solo acepta claves de productos", () => {
    expect(isProductKey("products/a-b_1.webp")).toBe(true);
    ["products/../a.png", "products/a.svg", "products/", "x/products/a.png", 3, null].forEach((key) => expect(isProductKey(key)).toBe(false));
  });

  it("la configuración exige las cuatro variables", () => {
    const env = { AWS_REGION: "us-east-2", AWS_S3_BUCKET: "b", AWS_ACCESS_KEY_ID: "id", AWS_SECRET_ACCESS_KEY: "s" };
    expect(s3Config(env)).toEqual({ region: "us-east-2", bucket: "b" });
    expect(s3Config({ ...env, AWS_S3_BUCKET: "" })).toBeNull();
    expect(s3Config({ ...env, AWS_SECRET_ACCESS_KEY: undefined })).toBeNull();
    expect(s3Config({ S3_BUCKET: "viejo", ...env, AWS_S3_BUCKET: undefined })).toBeNull();
  });
});
