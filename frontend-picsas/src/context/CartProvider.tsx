import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  addPizzaToCart,
  deleteCartItem,
  getCart,
  updateCartItemQuantity,
} from '../services/cartService';
import type { AuthSession } from '../types/auth';
import type { CartItem, CartResponseDto } from '../types/cart';
import type { Pizza } from '../types/pizza';
import { CartContext, type CartContextValue } from './CartContext';

const SESSION_STORAGE_KEY = 'picsas_auth_session';

function loadStoredSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as Partial<AuthSession>;
    if (
      typeof parsed.token === 'string' &&
      parsed.token.length > 0 &&
      typeof parsed.username === 'string' &&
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
  items: CartItem[];
  total: number;
} {
  return {
    orderId: cart.orderId,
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

  const applyCartResponse = useCallback((cartDto: CartResponseDto) => {
    const mapped = mapCartResponse(cartDto);
    setOrderId(mapped.orderId);
    setItems(mapped.items);
    setCartTotal(mapped.total);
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
          : 'No se pudo recuperar el carrito.';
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
              : 'No se pudo recuperar el carrito.';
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
          'Inicia sesión o regístrate para agregar pizzas a tu carrito.',
        );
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
            : 'No se pudo agregar la pizza al carrito.';
        setCartError(message);
        return false;
      } finally {
        setMutatingPizzaId(null);
      }
    },
    [session, orderId, openAuth, applyCartResponse],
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
            : 'No se pudo actualizar la cantidad.';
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
            : 'No se pudo eliminar el producto del carrito.';
        setCartError(message);
      } finally {
        setMutatingPizzaId(null);
      }
    },
    [session, orderId, applyCartResponse],
  );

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
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
