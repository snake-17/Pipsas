// services/checkoutService.ts
import type { CheckoutRequest } from "../types/checkout";
import { API_BASE_URL } from "./apiConfig";

function buildAuthHeaders(
  token: string,
  hasBody = false,
): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: "application/json",
    Authorization: `Bearer ${token}`,
  };
  if (hasBody) {
    headers["Content-Type"] = "application/json";
  }
  return headers;
}

/**
 * Intenta extraer un mensaje legible del cuerpo de error del backend.
 * Soporta:
 *  - JSON con `message` o `error` (Spring Boot default / @ControllerAdvice)
 *  - texto plano (por si algún handler devuelve String)
 * Si no puede, devuelve null para que el caller use su fallback.
 */
async function extractErrorMessage(response: Response): Promise<string | null> {
  try {
    const contentType = response.headers.get("content-type") ?? "";
    if (contentType.includes("application/json")) {
      const data = (await response.json()) as Record<string, unknown>;
      const candidate = data.message ?? data.error;
      if (typeof candidate === "string" && candidate.trim().length > 0) {
        return candidate.trim();
      }
      return null;
    }
    const text = (await response.text()).trim();
    return text.length > 0 ? text : null;
  } catch {
    return null;
  }
}

/**
 * Finaliza el pedido: pasa de CART a PENDING_PAYMENT.
 *
 * Contrato del backend:
 *   POST /api/orders-pizza/{orderId}/checkout
 *   Body: CheckoutDto { method, additional_notes? }
 *   204 No Content en éxito.
 *
 * Errores de dominio esperados:
 *   - OrderIdNotExists (pedido no existe / no pertenece al usuario)
 *   - ZeroItems (carrito vacío o cantidad <= 0)
 *   - PizzaNotExists (pizza agotada o inexistente)
 *
 * Lanza Error con mensaje en español listo para mostrar en UI.
 */
export async function checkoutOrder(
  orderId: number,
  payload: CheckoutRequest,
  token: string,
): Promise<void> {
  const response = await fetch(
    `${API_BASE_URL}/api/orders-pizza/${orderId}/checkout`,
    {
      method: "POST",
      headers: buildAuthHeaders(token, true),
      body: JSON.stringify(payload),
    },
  );

  // Éxito: 204 No Content
  if (response.ok) {
    return;
  }

  // Sesión expirada o sin permisos
  if (response.status === 401 || response.status === 403) {
    throw new Error(
      "Tu sesión expiró o no tienes permiso para finalizar el pedido. Inicia sesión nuevamente.",
    );
  }

  const serverMessage = await extractErrorMessage(response);

  // Mapeo por mensaje del backend (los mensajes son de tu código)
  if (serverMessage) {
    const lower = serverMessage.toLowerCase();
    if (lower.includes("order") && lower.includes("not found")) {
      throw new Error(
        "El pedido ya no existe o fue modificado. Recarga tu carrito e intenta de nuevo.",
      );
    }
    if (
      lower.includes("zero items") ||
      lower.includes("no items") ||
      lower.includes("vacío") ||
      lower.includes("vacio")
    ) {
      throw new Error(
        "Tu carrito está vacío. Agrega productos antes de finalizar el pedido.",
      );
    }
    if (
      lower.includes("pizza") &&
      (lower.includes("not found") ||
        lower.includes("agotada") ||
        lower.includes("no encontrada"))
    ) {
      throw new Error(
        "Una de las pizzas de tu carrito ya no está disponible. Revisa tu carrito.",
      );
    }
    // Fallback: si el back devolvió un mensaje que no reconocimos,
    // lo mostramos tal cual (mejor que un "error 400" pelado).
    throw new Error(serverMessage);
  }

  // Fallback por status si el back no mandó mensaje
  if (response.status === 400) {
    throw new Error(
      "Los datos del checkout son inválidos. Revisa el método de pago y las notas.",
    );
  }
  if (response.status === 404) {
    throw new Error(
      "El pedido ya no existe. Recarga tu carrito desde el servidor.",
    );
  }
  if (response.status === 409) {
    throw new Error(
      "Hay un conflicto con tu pedido. Verifica tu carrito e intenta de nuevo.",
    );
  }

  throw new Error(`No se pudo finalizar el pedido (error ${response.status}).`);
}

/**
 * Procesa el pago simulado del pedido: pasa de PENDING_PAYMENT a PAID.
 *
 * Contrato del backend:
 *   POST /api/orders-pizza/{orderId}/pay
 *   Body: ninguno
 *   204 No Content en éxito.
 *
 * Lanza Error con mensaje en español listo para mostrar en UI.
 */
export async function payOrder(orderId: number, token: string): Promise<void> {
  const response = await fetch(
    `${API_BASE_URL}/api/orders-pizza/${orderId}/pay`,
    {
      method: "POST",
      headers: buildAuthHeaders(token),
    },
  );

  // Éxito: 204 No Content
  if (response.ok) {
    return;
  }

  // Sesión expirada o sin permisos
  if (response.status === 401 || response.status === 403) {
    throw new Error(
      "Tu sesión expiró o no tienes permiso para procesar el pago. Inicia sesión nuevamente.",
    );
  }

  const serverMessage = await extractErrorMessage(response);

  if (serverMessage) {
    const lower = serverMessage.toLowerCase();
    if (
      lower.includes("pending payment") ||
      lower.includes("not exist") ||
      lower.includes("not found")
    ) {
      throw new Error(
        "Este pedido ya no está pendiente de pago (puede haber sido pagado, cancelado o expirado). Recarga tu estado.",
      );
    }
    throw new Error(serverMessage);
  }

  throw new Error(`No se pudo procesar el pago (error ${response.status}).`);
}
