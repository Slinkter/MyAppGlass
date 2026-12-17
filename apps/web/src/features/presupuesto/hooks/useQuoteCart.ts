"use client";

import { useSyncExternalStore, useCallback } from "react";
import type { WindowQuoteItem } from "@/entities/quote";

export const QUOTE_CART_STORAGE_KEY = "gya_quote_cart_v1";

export interface StoredQuoteCart {
  items: WindowQuoteItem[];
  outsideLaMolina: boolean;
}

const DEFAULT_STATE: StoredQuoteCart = {
  items: [],
  outsideLaMolina: false,
};

function readStorage(): StoredQuoteCart {
  if (typeof window === "undefined") return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(QUOTE_CART_STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.items)) {
      return {
        items: parsed.items,
        outsideLaMolina: Boolean(parsed.outsideLaMolina),
      };
    }
  } catch {
    // Si falla localStorage (modo incógnito estricto o JSON corrupto), fallback silencioso
  }
  return DEFAULT_STATE;
}

function writeStorage(state: StoredQuoteCart): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(QUOTE_CART_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Si localStorage está deshabilitado o lleno, no romper la UI
  }
}

// Store externo mínimo para useSyncExternalStore: la instantánea del servidor es
// siempre DEFAULT_STATE (segura para el export estático) y la del cliente sale de
// localStorage tras el montaje, sin setState dentro de un efecto.
let currentCart: StoredQuoteCart = DEFAULT_STATE;
let hasSnapshot = false;
const cartListeners = new Set<() => void>();

function getCartSnapshot(): StoredQuoteCart {
  if (!hasSnapshot) {
    currentCart = readStorage();
    hasSnapshot = true;
  }
  return currentCart;
}

function getServerCartSnapshot(): StoredQuoteCart {
  return DEFAULT_STATE;
}

function subscribeCart(listener: () => void): () => void {
  cartListeners.add(listener);
  return () => {
    cartListeners.delete(listener);
    if (cartListeners.size === 0) hasSnapshot = false;
  };
}

function mutateCart(updater: (prev: StoredQuoteCart) => StoredQuoteCart): void {
  currentCart = updater(getCartSnapshot());
  hasSnapshot = true;
  writeStorage(currentCart);
  for (const listener of cartListeners) listener();
}

const subscribeNoop = () => () => {};
const getClientMounted = () => true;
const getServerMounted = () => false;

export function useQuoteCart() {
  const cart = useSyncExternalStore(subscribeCart, getCartSnapshot, getServerCartSnapshot);
  const isLoaded = useSyncExternalStore(subscribeNoop, getClientMounted, getServerMounted);

  const addItem = useCallback((item: WindowQuoteItem) => {
    mutateCart((prev) => ({ ...prev, items: [...prev.items, item] }));
  }, []);

  const updateItem = useCallback((id: string, updated: WindowQuoteItem) => {
    mutateCart((prev) => ({
      ...prev,
      items: prev.items.map((i) => (i.id === id ? updated : i)),
    }));
  }, []);

  const removeItem = useCallback((id: string) => {
    mutateCart((prev) => ({
      ...prev,
      items: prev.items.filter((i) => i.id !== id),
    }));
  }, []);

  const clearCart = useCallback(() => {
    mutateCart(() => ({ items: [], outsideLaMolina: false }));
  }, []);

  const setOutsideLaMolina = useCallback((outside: boolean) => {
    mutateCart((prev) => ({ ...prev, outsideLaMolina: outside }));
  }, []);

  return {
    items: cart.items,
    outsideLaMolina: cart.outsideLaMolina,
    isLoaded,
    addItem,
    updateItem,
    removeItem,
    clearCart,
    setOutsideLaMolina,
  };
}
