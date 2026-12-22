// @vitest-environment node
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

// Red de seguridad del archivo de preparación: ninguna prueba puede llegar al S3 real.
describe("protección contra S3 real en pruebas", () => {
  it("el cliente de S3 rechaza el envío de comandos sin pasar por la red", async () => {
    const client = new S3Client({ region: "us-east-2", credentials: { accessKeyId: "x", secretAccessKey: "y" } });
    expect(() => client.send(new PutObjectCommand({ Bucket: "b", Key: "products/a.png", Body: "x" }))).toThrow("Bloqueado");
  });

  it("las credenciales de AWS del entorno del desarrollador no llegan a las pruebas", () => {
    for (const name of ["AWS_ACCESS_KEY_ID", "AWS_SECRET_ACCESS_KEY", "AWS_SESSION_TOKEN", "AWS_PROFILE", "AWS_S3_BUCKET"]) {
      expect(process.env[name]).toBeUndefined();
    }
  });
});
