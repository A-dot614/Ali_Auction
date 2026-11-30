import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export interface CartLine {
  slug: string;
  title: string;
  price_minor: number;
  compare_at_minor: number | null;
  currency: string;
  image_url: string | null;
  quantity: number;
  stock: number;
}

interface CartContextValue {
  lines: CartLine[];
  count: number;
  subtotalMinor: number;
  add: (line: Omit<CartLine, 'quantity'>, quantity?: number) => void;
  setQuantity: (slug: string, quantity: number) => void;
  remove: (slug: string) => void;
  clear: () => void;
}

const STORAGE_KEY = 'aliauction.cart';

const CartContext = createContext<CartContextValue | null>(null);

function readCart(): CartLine[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as CartLine[]) : [];
    return Array.isArray(parsed) ? parsed.filter((line) => line?.slug && line.quantity > 0) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>(readCart);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines]);

  const add = useCallback((line: Omit<CartLine, 'quantity'>, quantity = 1) => {
    setLines((current) => {
      const existing = current.find((item) => item.slug === line.slug);
      if (existing) {
        return current.map((item) =>
          item.slug === line.slug
            ? { ...item, quantity: Math.min(item.quantity + quantity, Math.max(1, item.stock)) }
            : item,
        );
      }
      return [...current, { ...line, quantity }];
    });
  }, []);

  const setQuantity = useCallback((slug: string, quantity: number) => {
    setLines((current) =>
      current
        .map((item) =>
          item.slug === slug
            ? { ...item, quantity: Math.max(0, Math.min(quantity, Math.max(1, item.stock))) }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }, []);

  const remove = useCallback((slug: string) => {
    setLines((current) => current.filter((item) => item.slug !== slug));
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const value = useMemo<CartContextValue>(() => {
    const count = lines.reduce((total, line) => total + line.quantity, 0);
    const subtotalMinor = lines.reduce((total, line) => total + line.price_minor * line.quantity, 0);

    return { lines, count, subtotalMinor, add, setQuantity, remove, clear };
  }, [lines, add, setQuantity, remove, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// Pages and tests remain renderable without a provider.
const emptyCart: CartContextValue = {
  lines: [],
  count: 0,
  subtotalMinor: 0,
  add: () => undefined,
  setQuantity: () => undefined,
  remove: () => undefined,
  clear: () => undefined,
};

export function useCart(): CartContextValue {
  return useContext(CartContext) ?? emptyCart;
}
