import { normalizeWholeInput, parseWholeNumber } from "./number-input";
import { parseNumberFields } from "./product-form";

describe("normalizeWholeInput", () => {
  it.each([["01", "1"], ["007", "7"], ["0", "0"], ["00", "0"], ["", ""], ["10", "10"], [" 5", "5"], ["100", "100"]])(
    "%j → %j", (raw, expected) => expect(normalizeWholeInput(raw)).toBe(expected));

  it("deja que se borre todo y no inventa un cero", () => {
    expect(normalizeWholeInput("")).toBe("");
  });
});

describe("parseWholeNumber", () => {
  it("acepta enteros desde 0", () => {
    expect(parseWholeNumber("0")).toEqual({ value: 0 });
    expect(parseWholeNumber(" 42 ")).toEqual({ value: 42 });
  });

  it.each([
    ["", "empty"], ["   ", "empty"], ["-1", "negative"], ["-0", "negative"],
    ["2.5", "decimal"], ["2,5", "decimal"], ["abc", "invalid"], ["1e3", "invalid"], ["12a", "invalid"],
    ["99999999999999999999", "invalid"],
  ])("rechaza %j (%s)", (raw, error) => expect(parseWholeNumber(raw)).toEqual({ error }));
});

describe("parseNumberFields", () => {
  it("convierte a número solo cuando todo es válido, con stock 0 permitido", () => {
    expect(parseNumberFields({ price: "1500", stock: "0" })).toEqual({ values: { price: 1500, stock: 0 } });
  });

  it("describe cada problema en su campo", () => {
    expect(parseNumberFields({ price: "", stock: "" })).toEqual({
      errors: { price: "Ingresá el precio.", stock: "Ingresá el stock." },
    });
    expect(parseNumberFields({ price: "0", stock: "-3" })).toEqual({
      errors: { price: "El precio debe ser mayor a cero.", stock: "El stock no puede ser negativo." },
    });
    expect(parseNumberFields({ price: "9.5", stock: "2,5" })).toEqual({
      errors: { price: "El precio no puede tener decimales.", stock: "El stock no puede tener decimales." },
    });
  });

  it("marca solo el campo que está mal", () => {
    expect(parseNumberFields({ price: "100", stock: "x" })).toEqual({ errors: { stock: "El stock debe ser un número entero." } });
  });
});
