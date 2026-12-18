import type {
  CartResponseDto,
  OrderDto,
  OrderItemRequest,
  OrderItemResponse,
} from "../types/cart";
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

async function handleErrorResponse(
  response: Response,
  fallbackMessage: string,
): Promise<never> {
  if (response.status === 401 || response.status === 403) {
    throw new Error(
      "Tu sesión expiró o no tienes permiso para modificar el carrito. Inicia sesión nuevamente.",
    );
  }
  throw new Error(`${fallbackMessage} (error ${response.status}).`);
}

export async function getCart(token: string): Promise<CartResponseDto> {
  const response = await fetch(`${API_BASE_URL}/api/orders-pizza`, {
    method: "GET",
    headers: buildAuthHeaders(token),
  });

  if (!response.ok) {
    await handleErrorResponse(
      response,
      "No se pudo recuperar tu carrito desde el servidor",
    );
  }

  return (await response.json()) as CartResponseDto;
}

export async function createOrRecoverCart(token: string): Promise<OrderDto> {
  const response = await fetch(`${API_BASE_URL}/api/orders-pizza`, {
    method: "POST",
    headers: buildAuthHeaders(token),
  });

  if (!response.ok) {
    await handleErrorResponse(
      response,
      "No se pudo inicializar o recuperar tu carrito",
    );
  }

  return (await response.json()) as OrderDto;
}

export async function addPizzaToCart(
  orderId: number,
  payload: OrderItemRequest,
  token: string,
): Promise<OrderItemResponse> {
  const response = await fetch(
    `${API_BASE_URL}/api/orders-pizza/${orderId}/items`,
    {
      method: "POST",
      headers: buildAuthHeaders(token, true),
      body: JSON.stringify(payload),
    },
  );

  if (!response.ok) {
    await handleErrorResponse(
      response,
      "No se pudo agregar la pizza al carrito",
    );
  }

  return (await response.json()) as OrderItemResponse;
}

export async function updateCartItemQuantity(
  orderId: number,
  payload: OrderItemRequest,
  token: string,
): Promise<OrderItemResponse> {
  const response = await fetch(
    `${API_BASE_URL}/api/orders-pizza/${orderId}/items`,
    {
      method: "PATCH",
      headers: buildAuthHeaders(token, true),
      body: JSON.stringify(payload),
    },
  );

  if (!response.ok) {
    await handleErrorResponse(
      response,
      "No se pudo actualizar la cantidad de la pizza",
    );
  }

  return (await response.json()) as OrderItemResponse;
}

export async function deleteCartItem(
  orderId: number,
  pizzaId: number,
  token: string,
): Promise<void> {
  const response = await fetch(
    `${API_BASE_URL}/api/orders-pizza/${orderId}/items/${pizzaId}`,
    {
      method: "DELETE",
      headers: buildAuthHeaders(token),
    },
  );

  if (!response.ok) {
    await handleErrorResponse(
      response,
      "No se pudo eliminar la pizza del carrito",
    );
  }
}
export async function cancelCart(token: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/orders-pizza`, {
    method: "DELETE",
    headers: buildAuthHeaders(token),
  });

  if (!response.ok) {
    await handleErrorResponse(response, "No se pudo cancelar el pedido");
  }
}
