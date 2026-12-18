// types/checkout.ts

/**
 * Espejo del enum Java `Method` (com.alexis.picsas.persistence.entity.Method).
 * El backend serializa los valores tal cual: 'D', 'C', 'S'.
 *
 *   S = Onsite  (en el local / sit-in)
 *   D = Delivery (a domicilio)
 *   C = Carry out (para llevar)
 */
export type PaymentMethod = "D" | "C" | "S";

/** Etiqueta visible para el usuario por cada método. */
export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  S: "En el local",
  D: "Delivery (a domicilio)",
  C: "Para llevar",
};

/** Descripción corta opcional para el selector (radio/select). */
export const PAYMENT_METHOD_DESCRIPTIONS: Record<PaymentMethod, string> = {
  S: "Recoge tu pedido en la pizzería.",
  D: "Te lo llevamos a tu dirección.",
  C: "Pasa a recogerlo sin esperar en mesa.",
};

/** Lista ordenada para renderizar el selector sin hardcodear en el componente. */
export const PAYMENT_METHODS: PaymentMethod[] = ["S", "D", "C"];

/**
 * Type guard para validar respuestas del backend o valores de formulario
 * antes de enviarlos.
 */
export function isPaymentMethod(value: unknown): value is PaymentMethod {
  return (
    typeof value === "string" && (PAYMENT_METHODS as string[]).includes(value)
  );
}

/**
 * Body que espera el endpoint de checkout.
 * Refleja `CheckoutDto` del backend.
 *
 * OJO: `additional_notes` va en snake_case porque así lo espera el DTO
 * de Spring (sin @JsonProperty ni configuración de naming strategy).
 *
 * Restricciones del backend:
 *   - `method`: obligatorio (@NotNull).
 *   - `additional_notes`: opcional, máx. 200 caracteres (@Size(max = 200)).
 */
export interface CheckoutRequest {
  method: PaymentMethod;
  additional_notes?: string | null;
}

/**
 * El endpoint de checkout devuelve `void` (sin body).
 * Tras el 200/204 el front debe refrescar el carrito para leer el nuevo
 * `status` (PENDING_PAYMENT), `method`, `additionalNotes` y `total`
 * ya recalculados por el backend.
 *
 * Se deja el alias tipado para documentar el contrato y para poder
 * cambiarlo en el futuro si el endpoint empieza a devolver el pedido.
 */
export type CheckoutResponse = void;

/**
 * Espejo del enum `Status` (com.alexis.picsas.persistence.entity.Status).
 * Valores conocidos por ahora:
 *   - CART:            carrito activo, editable.
 *   - PENDING_PAYMENT: checkout confirmado, esperando pasarela de pago.
 *
 * Completa el union con el resto de valores reales del backend
 * (PAID, PREPARING, DELIVERED, CANCELLED, etc.) cuando los revises en
 * `persistence.entity.Status`. Mientras tanto se deja como string
 * abierto para no romper tipos si llega un estado que no conocemos.
 */
export type OrderStatus =
  | "CART"
  | "PENDING_PAYMENT"
  | "PAID"
  | "COMPLETED"
  | "CANCELLED"
  | "EXPIRED";
/** Helper útil: ¿el pedido ya salió de la fase de carrito? */
export function isOrderPlaced(status: OrderStatus): boolean {
  return status !== "CART";
}
