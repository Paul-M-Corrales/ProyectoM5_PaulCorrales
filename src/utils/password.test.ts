import { describe, expect, it } from "vitest";
import { passwordProblem } from "./password";

describe("passwordProblem", () => {
  it("acepta 6+ caracteres con mayúscula y símbolo", () => {
    expect(passwordProblem("Abcd!e")).toBeNull();
    expect(passwordProblem("Secreto!1")).toBeNull();
  });
  it("rechaza las que no cumplen", () => {
    expect(passwordProblem("Ab!c")).toMatch(/6 caracteres/);
    expect(passwordProblem("abcde!f")).toMatch(/mayúscula/);
    expect(passwordProblem("Abcdef1")).toMatch(/símbolo/);
    expect(passwordProblem("Abc def")).toMatch(/símbolo/);
  });
});
