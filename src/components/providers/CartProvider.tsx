"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { ALL_CATALOG_PRODUCTS } from "@/data/catalog";
import {
  CART_STORAGE_KEY,
  addProductToCartState,
  parseStoredCart,
  reconcileCart,
  removeProductFromCartState,
} from "@/lib/cart";
import type { DepartmentLabel, SemesterNumber } from "@/types/academic";
import type { CartConflictNotice, CartStorageItem, ReconciledCart } from "@/types/order";

interface SelectionContextHint {
  department?: DepartmentLabel;
  semester?: SemesterNumber;
}

interface CartToast {
  id: string;
  tone: "info" | "success" | "warning";
  message: string;
}

interface CartContextValue {
  cart: ReconciledCart;
  hydrated: boolean;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
  addToCart: (productId: string) => { ok: boolean; message?: string };
  buyNow: (productId: string) => { ok: boolean; goToCheckout: boolean; message?: string };
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  isInCart: (productId: string) => boolean;
  isSubjectCoveredByPackage: (subjectId: string) => boolean;
  selectionHint: SelectionContextHint;
  setSelectionHint: (hint: SelectionContextHint) => void;
  toasts: CartToast[];
  dismissToast: (id: string) => void;
}

const SELECTION_HINT_KEY = "suggestion_selection_hint_v1";

const EMPTY_CART: ReconciledCart = {
  items: [],
  itemCount: 0,
  subtotal: 0,
  total: 0,
  notices: [],
  coveredIndividualSubjectCount: 0,
  individualEquivalentTotal: 0,
  netSavings: 0,
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [rawItems, setRawItems] = useState<CartStorageItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectionHint, setSelectionHintState] = useState<SelectionContextHint>({});
  const [toasts, setToasts] = useState<CartToast[]>([]);

  const pushToast = useCallback((tone: CartToast["tone"], message: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-2), { id, tone, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Hydrate cart strictly from localStorage product IDs (never trusting stored prices)
  useEffect(() => {
    try {
      const stored = parseStoredCart(window.localStorage.getItem(CART_STORAGE_KEY));
      const reconciled = reconcileCart(stored, ALL_CATALOG_PRODUCTS);
      const validRaw = reconciled.items.map((item) => ({
        productId: item.productId,
        addedAt: item.addedAt,
      }));
      setRawItems(validRaw);
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(validRaw));

      const rawHint = window.sessionStorage.getItem(SELECTION_HINT_KEY);
      if (rawHint) {
        const parsedHint = JSON.parse(rawHint) as SelectionContextHint;
        setSelectionHintState(parsedHint);
      }
    } catch {
      setRawItems([]);
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist across tabs cleanly
  useEffect(() => {
    if (!hydrated) return;
    const onStorage = (event: StorageEvent) => {
      if (event.key === CART_STORAGE_KEY) {
        const next = parseStoredCart(event.newValue);
        setRawItems(next);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [hydrated]);

  const persist = useCallback((items: CartStorageItem[]) => {
    setRawItems(items);
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
      } catch {
        // storage unavailable
      }
    }
  }, []);

  const cart = useMemo<ReconciledCart>(() => {
    if (!hydrated) return EMPTY_CART;
    return reconcileCart(rawItems, ALL_CATALOG_PRODUCTS);
  }, [rawItems, hydrated]);

  const setSelectionHint = useCallback((hint: SelectionContextHint) => {
    setSelectionHintState((prev) => {
      const merged = { ...prev, ...hint };
      if (typeof window !== "undefined") {
        try {
          window.sessionStorage.setItem(SELECTION_HINT_KEY, JSON.stringify(merged));
        } catch {
          // ignore
        }
      }
      return merged;
    });
  }, []);

  const getSafeCurrentItems = useCallback((): CartStorageItem[] => {
    if (hydrated || typeof window === "undefined") return rawItems;
    try {
      return parseStoredCart(window.localStorage.getItem(CART_STORAGE_KEY));
    } catch {
      return rawItems;
    }
  }, [hydrated, rawItems]);

  const addToCart = useCallback(
    (productId: string): { ok: boolean; message?: string; notice?: CartConflictNotice } => {
      const baseItems = getSafeCurrentItems();
      const result = addProductToCartState(baseItems, productId, ALL_CATALOG_PRODUCTS);
      if (!result.added) {
        const message = result.error ?? "Unable to add item to cart.";
        pushToast("warning", message);
        return { ok: false, message };
      }

      persist(result.nextItems);
      const product = ALL_CATALOG_PRODUCTS.find((p) => p.id === productId);
      if (product) {
        setSelectionHint({ department: product.department, semester: product.semester });
      }
      if (result.notice) {
        pushToast("info", result.notice.message);
      } else {
        pushToast("success", `Added ${product?.title ?? "item"} to cart.`);
      }
      setIsDrawerOpen(true);
      return { ok: true, message: result.notice?.message };
    },
    [getSafeCurrentItems, persist, pushToast, setSelectionHint]
  );

  const buyNow = useCallback(
    (productId: string): { ok: boolean; goToCheckout: boolean; message?: string } => {
      const product = ALL_CATALOG_PRODUCTS.find((p) => p.id === productId);
      if (!product) {
        const message = "This product could not be found in the catalog.";
        pushToast("warning", message);
        return { ok: false, goToCheckout: false, message };
      }
      if (!product.isOrderable) {
        const message = "This item is not currently open for orders.";
        pushToast("warning", message);
        return { ok: false, goToCheckout: false, message };
      }

      const baseItems = getSafeCurrentItems();

      // If already in cart or covered by a package in cart, proceed cleanly to checkout without duplicating
      const alreadyInCart = baseItems.some((item) => item.productId === productId);
      const alreadyCovered =
        product.type === "individual" &&
        baseItems.some((item) => {
          const existing = ALL_CATALOG_PRODUCTS.find((p) => p.id === item.productId);
          return (
            existing?.type === "package" &&
            existing.includedSubjects.some((s) => s.subjectId === product.subjectId)
          );
        });

      if (alreadyInCart || alreadyCovered) {
        setSelectionHint({ department: product.department, semester: product.semester });
        setIsDrawerOpen(false);
        return { ok: true, goToCheckout: true };
      }

      const result = addProductToCartState(baseItems, productId, ALL_CATALOG_PRODUCTS);
      if (!result.added) {
        const message = result.error ?? "Unable to proceed to checkout.";
        pushToast("warning", message);
        return { ok: false, goToCheckout: false, message };
      }

      persist(result.nextItems);
      setSelectionHint({ department: product.department, semester: product.semester });
      setIsDrawerOpen(false);
      if (result.notice) {
        pushToast("info", result.notice.message);
      }
      return { ok: true, goToCheckout: true, message: result.notice?.message };
    },
    [getSafeCurrentItems, persist, pushToast, setSelectionHint]
  );

  const removeFromCart = useCallback(
    (productId: string) => {
      const next = removeProductFromCartState(rawItems, productId);
      persist(next);
      pushToast("info", "Item removed from cart.");
    },
    [rawItems, persist, pushToast]
  );

  const clearCart = useCallback(() => {
    persist([]);
  }, [persist]);

  const isInCart = useCallback(
    (productId: string) => cart.items.some((item) => item.productId === productId),
    [cart.items]
  );

  const isSubjectCoveredByPackage = useCallback(
    (subjectId: string) =>
      cart.items.some(
        (item) =>
          item.product.type === "package" &&
          item.product.includedSubjects.some((s) => s.subjectId === subjectId)
      ),
    [cart.items]
  );

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);
  const toggleDrawer = useCallback(() => setIsDrawerOpen((prev) => !prev), []);

  const value = useMemo<CartContextValue>(
    () => ({
      cart,
      hydrated,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      toggleDrawer,
      addToCart,
      buyNow,
      removeFromCart,
      clearCart,
      isInCart,
      isSubjectCoveredByPackage,
      selectionHint,
      setSelectionHint,
      toasts,
      dismissToast,
    }),
    [
      cart,
      hydrated,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      toggleDrawer,
      addToCart,
      buyNow,
      removeFromCart,
      clearCart,
      isInCart,
      isSubjectCoveredByPackage,
      selectionHint,
      setSelectionHint,
      toasts,
      dismissToast,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCartContext(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider.");
  }
  return ctx;
}
