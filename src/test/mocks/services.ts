import { categories } from "../fixtures";
import { backend } from "./backend";

export const authService = {
  observeSession: (callback: (user: object | null) => void) =>
    backend.watch(() => callback(backend.user && { ...backend.user })),
  register: vi.fn(async () => undefined),
  login: vi.fn(async () => undefined),
  loginWithGoogle: vi.fn(async () => undefined),
  logout: vi.fn(async () => {
    backend.user = null;
    backend.emit();
  }),
};

export const usersService = {
  ensureProfile: vi.fn(async () => undefined),
  observeProfile: (_uid: string, onData: (p: object) => void) =>
    backend.watch(() => backend.user && onData(backend.user)),
  updateDisplayName: vi.fn(async () => undefined),
};

export const productsService = {
  PAGE_SIZE: 24,
  listProducts: vi.fn(async () => ({ items: backend.products, cursor: null, hasMore: false })),
  observeProduct: (id: string, onData: (p: object | null) => void) =>
    backend.watch(() => onData(backend.products.find((p) => p.id === id) ?? null)),
  observeAllProducts: (onData: (p: object[]) => void) => backend.watch(() => onData(backend.products)),
};

export const categoriesService = {
  observeCategories: (onData: (c: object[]) => void) => backend.watch(() => onData(categories)),
  saveCategory: vi.fn(async () => undefined),
  deleteCategory: vi.fn(async () => undefined),
};

export const favoritesService = {
  observeFavorites: (_uid: string, onData: (ids: string[]) => void) =>
    backend.watch(() => onData([...backend.favorites])),
  setFavorite: vi.fn(async (_uid: string, id: string, favorite: boolean) => {
    if (favorite) backend.favorites.add(id);
    else backend.favorites.delete(id);
    backend.emit();
  }),
};
