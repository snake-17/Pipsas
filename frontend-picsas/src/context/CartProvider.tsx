import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  addPizzaToCart,
  cancelCart as cancelCartService,
  deleteCartItem,
  getCart,
  updateCartItemQuantity,
} from "../services/cartService";
import { checkoutOrder, payOrder } from "../services/checkoutService";
import type { AuthSession } from "../types/auth";
import type { CartItem, CartResponseDto } from "../types/cart";
import type {
  CheckoutRequest,
  OrderStatus,
  PaymentMethod,
} from "../types/checkout";
import type { Pizza } from "../types/pizza";
import { CartContext, type CartContextValue } from "./CartContext";

const SESSION_STORAGE_KEY = "picsas_auth_session";

function loadStoredSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as Partial<AuthSession>;
    if (
      typeof parsed.token === "string" &&
      parsed.token.length > 0 &&
      typeof parsed.username === "string" &&
      parsed.username.length > 0
    ) {
      return { token: parsed.token, username: parsed.username };
    }
    return null;
  } catch {
    return null;
  }
}

function mapCartResponse(cart: CartResponseDto): {
  orderId: number;
  status: OrderStatus;
  total: number;
  items: CartItem[];
} {
  return {
    orderId: cart.orderId,
    status: cart.status as OrderStatus,
    total: Number(cart.total ?? 0),
    items: (cart.items ?? []).map((item) => ({
      idItem: item.idItem,
      idPizza: item.idPizza,
      name: item.pizzaName,
      price: Number(item.price),
      quantity: item.quantity,
      subtotal: Number(item.subtotal),
    })),
  };
}

interface CartProviderProps {
  children: ReactNode;
}

export function CartProvider({ children }: CartProviderProps) {
  const [session, setSession] = useState<AuthSession | null>(() =>
    loadStoredSession(),
  );
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authPrompt, setAuthPrompt] = useState<string | null>(null);

  const [orderId, setOrderId] = useState<number | null>(null);
  const [items, setItems] = useState<CartItem[]>([]);
  const [cartTotal, setCartTotal] = useState<number>(0);
  const [cartLoading, setCartLoading] = useState(false);
  const [cartError, setCartError] = useState<string | null>(null);
  const [mutatingPizzaId, setMutatingPizzaId] = useState<number | null>(null);
  const [status, setStatus] = useState<OrderStatus>("CART");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | null>(
    null,
  );
  const [additionalNotes, setAdditionalNotes] = useState<string | null>(null);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [isPaying, setIsPaying] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  const applyCartResponse = useCallback((cartDto: CartResponseDto) => {
    const mapped = mapCartResponse(cartDto);
    setOrderId(mapped.orderId);
    setItems(mapped.items);
    setCartTotal(mapped.total);
    setStatus(mapped.status);
    // ⚠️ NO tocar paymentMethod ni additionalNotes aquí.
    // Esos solo se setean en checkout() y se resetean en login/logout.
    setCartError(null);
    return mapped.orderId;
  }, []);

  const initializeCart = useCallback(async (): Promise<number | null> => {
    if (!session) {
      return null;
    }

    setCartLoading(true);
    setCartError(null);

    try {
      const cartDto = await getCart(session.token);
      return applyCartResponse(cartDto);
    } catch (err) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : "No se pudo recuperar el carrito.";
      setCartError(message);
      return null;
    } finally {
      setCartLoading(false);
    }
  }, [session, applyCartResponse]);

  useEffect(() => {
    if (!session) {
      return;
    }

    let cancelled = false;

    async function syncCart() {
      const token = session?.token;
      if (!token) {
        return;
      }

      try {
        const cartDto = await getCart(token);
        if (!cancelled) {
          applyCartResponse(cartDto);
        }
      } catch (err) {
        if (!cancelled) {
          const message =
            err instanceof Error && err.message
              ? err.message
              : "No se pudo recuperar el carrito.";
          setCartError(message);
        }
      }
    }

    void syncCart();

    return () => {
      cancelled = true;
    };
  }, [session, applyCartResponse]);

  const login = useCallback((nextSession: AuthSession) => {
    try {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(nextSession));
    } catch {
      // Ignore storage quota errors.
    }
    setOrderId(null);
    setItems([]);
    setCartTotal(0);
    setCartError(null);
    setSession(nextSession);
    setAuthModalOpen(false);
    setAuthPrompt(null);
    setStatus("CART");
    setPaymentMethod(null);
    setAdditionalNotes(null);
    setCheckoutError(null);
    setIsCheckingOut(false);
    setPaymentError(null);
    setIsPaying(false);
  }, []);

  const logout = useCallback(() => {
    try {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }
    setSession(null);
    setOrderId(null);
    setItems([]);
    setCartTotal(0);
    setCartError(null);
    setMutatingPizzaId(null);
    setStatus("CART");
    setPaymentMethod(null);
    setAdditionalNotes(null);
    setCheckoutError(null);
    setIsCheckingOut(false);
    setPaymentError(null);
    setIsPaying(false);
  }, []);

  const openAuth = useCallback((prompt?: string) => {
    setAuthPrompt(prompt ?? null);
    setAuthModalOpen(true);
  }, []);

  const closeAuth = useCallback(() => {
    setAuthModalOpen(false);
    setAuthPrompt(null);
  }, []);

  const clearCartError = useCallback(() => {
    setCartError(null);
  }, []);

  const addToCart = useCallback(
    async (pizza: Pizza): Promise<boolean> => {
      if (!session) {
        openAuth(
          "Inicia sesión o regístrate para agregar pizzas a tu carrito.",
        );
        return false;
      }

      if (status !== "CART") {
        // Ya hay un pedido pendiente de pago. No se puede agregar más.
        return false;
      }

      setMutatingPizzaId(pizza.idPizza);
      setCartError(null);

      try {
        let activeOrderId = orderId;
        if (activeOrderId === null) {
          const freshCart = await getCart(session.token);
          activeOrderId = applyCartResponse(freshCart);
        }

        await addPizzaToCart(
          activeOrderId,
          { pizzaId: pizza.idPizza, quantity: 1 },
          session.token,
        );

        const updatedCart = await getCart(session.token);
        applyCartResponse(updatedCart);
        return true;
      } catch (err) {
        const message =
          err instanceof Error && err.message
            ? err.message
            : "No se pudo agregar la pizza al carrito.";
        setCartError(message);
        return false;
      } finally {
        setMutatingPizzaId(null);
      }
    },
    [session, orderId, status, openAuth, applyCartResponse],
  );

  const updateItemQuantity = useCallback(
    async (pizzaId: number, quantity: number): Promise<void> => {
      if (!session || orderId === null || quantity < 1) {
        return;
      }

      setMutatingPizzaId(pizzaId);
      setCartError(null);

      try {
        await updateCartItemQuantity(
          orderId,
          { pizzaId, quantity },
          session.token,
        );

        const updatedCart = await getCart(session.token);
        applyCartResponse(updatedCart);
      } catch (err) {
        const message =
          err instanceof Error && err.message
            ? err.message
            : "No se pudo actualizar la cantidad.";
        setCartError(message);
      } finally {
        setMutatingPizzaId(null);
      }
    },
    [session, orderId, applyCartResponse],
  );

  const removeItem = useCallback(
    async (pizzaId: number): Promise<void> => {
      if (!session || orderId === null) {
        return;
      }

      setMutatingPizzaId(pizzaId);
      setCartError(null);

      try {
        await deleteCartItem(orderId, pizzaId, session.token);

        const updatedCart = await getCart(session.token);
        applyCartResponse(updatedCart);
      } catch (err) {
        const message =
          err instanceof Error && err.message
            ? err.message
            : "No se pudo eliminar el producto del carrito.";
        setCartError(message);
      } finally {
        setMutatingPizzaId(null);
      }
    },
    [session, orderId, applyCartResponse],
  );
  const checkout = useCallback(
    async (payload: CheckoutRequest): Promise<boolean> => {
      if (!session || orderId === null) {
        setCheckoutError("No hay un carrito activo para finalizar.");
        return false;
      }
      if (status !== "CART") {
        setCheckoutError("Este pedido ya fue enviado a pago.");
        return false;
      }

      setIsCheckingOut(true);
      setCheckoutError(null);

      try {
        await checkoutOrder(orderId, payload, session.token);

        // Éxito. Reflejamos PENDING_PAYMENT localmente SIN llamar a getCart(),
        // porque el backend busca el carrito en Status.CART y, si no lo
        // encuentra, devolvería/crearía uno nuevo vacío, perdiendo los items
        // que la PaymentPage necesita mostrar.
        setStatus("PENDING_PAYMENT");
        setPaymentMethod(payload.method);
        setAdditionalNotes(payload.additional_notes ?? null);
        return true;
      } catch (err) {
        const message =
          err instanceof Error && err.message
            ? err.message
            : "No se pudo finalizar el pedido.";
        setCheckoutError(message);
        return false;
      } finally {
        setIsCheckingOut(false);
      }
    },
    [session, orderId, status],
  );

  const clearCheckoutError = useCallback(() => {
    setCheckoutError(null);
  }, []);

  const pay = useCallback(async (): Promise<boolean> => {
    if (!session || orderId === null) {
      setPaymentError("No hay un pedido pendiente para pagar.");
      return false;
    }
    if (status !== "PENDING_PAYMENT") {
      setPaymentError("Este pedido no está pendiente de pago.");
      return false;
    }

    setIsPaying(true);
    setPaymentError(null);

    try {
      await payOrder(orderId, session.token);
      setStatus("PAID");
      return true;
    } catch (err) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : "No se pudo procesar el pago.";
      setPaymentError(message);
      return false;
    } finally {
      setIsPaying(false);
    }
  }, [session, orderId, status]);

  const clearPaymentError = useCallback(() => {
    setPaymentError(null);
  }, []);

  const resetCart = useCallback(() => {
    setOrderId(null);
    setItems([]);
    setCartTotal(0);
    setStatus("CART");
    setPaymentMethod(null);
    setAdditionalNotes(null);
    setCheckoutError(null);
    setPaymentError(null);
    setCartError(null);
    setIsPaying(false);
    setIsCheckingOut(false);
  }, []);
  const cancelCart = useCallback(async (): Promise<boolean> => {
    if (!session) {
      return false;
    }
    try {
      await cancelCartService(session.token);
      setOrderId(null);
      setItems([]);
      setCartTotal(0);
      setStatus("CART");
      setPaymentMethod(null);
      setAdditionalNotes(null);
      setCheckoutError(null);
      setCartError(null);
      return true;
    } catch (err) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : "No se pudo cancelar el pedido.";
      setCartError(message);
      return false;
    }
  }, [session]);

  const totalUnits = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );

  const value: CartContextValue = {
    session,
    login,
    logout,
    authModalOpen,
    authPrompt,
    openAuth,
    closeAuth,
    orderId,
    items,
    cartLoading,
    cartError,
    mutatingPizzaId,
    totalUnits,
    cartTotal,
    addToCart,
    updateItemQuantity,
    removeItem,
    clearCartError,
    initializeCart,
    status,
    paymentMethod,
    additionalNotes,
    isCheckingOut,
    checkoutError,
    checkout,
    clearCheckoutError,
    cancelCart, // ← NUEVO (faltaba)
    isPaying,
    paymentError,
    pay,
    clearPaymentError,
    resetCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
