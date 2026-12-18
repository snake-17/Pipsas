import { createContext, useContext } from "react";
import type { AuthSession } from "../types/auth";
import type { CartItem } from "../types/cart";
import type {
  CheckoutRequest,
  OrderStatus,
  PaymentMethod,
} from "../types/checkout";
import type { Pizza } from "../types/pizza";

export interface CartContextValue {
  session: AuthSession | null;
  login: (session: AuthSession) => void;
  logout: () => void;
  authModalOpen: boolean;
  authPrompt: string | null;
  openAuth: (prompt?: string) => void;
  closeAuth: () => void;
  orderId: number | null;
  items: CartItem[];
  cartLoading: boolean;
  cartError: string | null;
  mutatingPizzaId: number | null;
  totalUnits: number;
  cartTotal: number;
  addToCart: (pizza: Pizza) => Promise<boolean>;
  updateItemQuantity: (pizzaId: number, quantity: number) => Promise<void>;
  removeItem: (pizzaId: number) => Promise<void>;
  clearCartError: () => void;
  initializeCart: () => Promise<number | null>;
  // === NUEVO ===
  status: OrderStatus;
  paymentMethod: PaymentMethod | null;
  additionalNotes: string | null;
  isCheckingOut: boolean;
  checkoutError: string | null;
  checkout: (payload: CheckoutRequest) => Promise<boolean>;
  clearCheckoutError: () => void;
  cancelCart: () => Promise<boolean>;
  isPaying: boolean;
  paymentError: string | null;
  pay: () => Promise<boolean>;
  clearPaymentError: () => void;
  resetCart: () => void;
}

export const CartContext = createContext<CartContextValue | null>(null);

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart debe utilizarse dentro de un CartProvider.");
  }
  return context;
}
