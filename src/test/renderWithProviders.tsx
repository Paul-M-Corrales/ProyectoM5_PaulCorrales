import { render, renderHook } from "@testing-library/react";
import type { ReactElement, ReactNode } from "react";
import { MemoryRouter } from "react-router-dom";
import { AppProviders } from "../contexts/AppProviders";
import { backend } from "./mocks/backend";

interface Options {
  route?: string;
  state?: Partial<Pick<typeof backend, "user" | "products" | "orders">>;
}

function wrapperFor({ route = "/", state = {} }: Options) {
  Object.assign(backend, state);
  return ({ children }: { children: ReactNode }) => (
    <MemoryRouter initialEntries={[route]}>
      <AppProviders>{children}</AppProviders>
    </MemoryRouter>
  );
}

export const renderWithProviders = (ui: ReactElement, options: Options = {}) =>
  render(ui, { wrapper: wrapperFor(options) });

export const renderHookWithProviders = <T,>(hook: () => T, options: Options = {}) =>
  renderHook(hook, { wrapper: wrapperFor(options) });
