// src/context/CartContext.jsx
import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const CartContext = createContext(null);
const STORAGE_KEY = "cart_v1";

function normalizeId(p) {
  return p?._id?.$oid || p?._id || "";
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      // optional: let header/badges know
      window.dispatchEvent(new CustomEvent("cart:updated"));
    } catch {}
  }, [items]);

  // items shape: [{ id, name, price, image, quantity, product }]
  const addItem = (product, qty = 1) => {
    const id = normalizeId(product);
    if (!id) return;
    setItems((prev) => {
      const next = [...prev];
      const i = next.findIndex((it) => it.id === id);
      if (i >= 0) {
        next[i] = { ...next[i], quantity: next[i].quantity + qty };
      } else {
        next.unshift({
          id,
          name: product.name || "Product",
          price: Number(product.price) || 0,
          image: product.image || "",
          quantity: Math.max(1, qty),
          product,
        });
      }
      return next;
    });
  };

  const setQuantity = (id, qty) =>
    setItems((prev) =>
      prev
        .map((it) =>
          it.id === id ? { ...it, quantity: Math.max(0, qty) } : it
        )
        .filter((it) => it.quantity > 0)
    );

  const removeItem = (id) =>
    setItems((prev) => prev.filter((it) => it.id !== id));
  const clear = () => setItems([]);

  const totalQty = useMemo(
    () => items.reduce((s, it) => s + (it.quantity || 0), 0),
    [items]
  );
  const subtotal = useMemo(
    () =>
      items.reduce(
        (s, it) => s + (Number(it.price) || 0) * (it.quantity || 0),
        0
      ),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      addItem,
      setQuantity,
      removeItem,
      clear,
      totalQty,
      subtotal,
    }),
    [items, totalQty, subtotal]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within <CartProvider>");
  return ctx;
};
