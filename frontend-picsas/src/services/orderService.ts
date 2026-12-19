import { API_BASE_URL } from './apiConfig';
import type { OrderHistoryDto } from '../types/order';

export async function getCustomerOrders(token: string): Promise<OrderHistoryDto[]> {
  const response = await fetch(`${API_BASE_URL}/api/orders/customer`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });

  if (response.status === 401 || response.status === 403) {
    throw new Error(
      'Tu sesión expiró o no tienes permiso para ver tus pedidos. Inicia sesión nuevamente.',
    );
  }

  if (!response.ok) {
    throw new Error(
      `No se pudo recuperar tu historial de pedidos (error ${response.status}).`,
    );
  }

  return (await response.json()) as OrderHistoryDto[];
}

export async function cancelPendingOrder(
  orderId: number,
  token: string,
): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/orders-pizza/${orderId}`, {
    method: 'DELETE',
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });

  if (response.status === 401 || response.status === 403) {
    throw new Error(
      'Tu sesión expiró o no tienes permiso para cancelar este pedido. Inicia sesión nuevamente.',
    );
  }

  if (response.status === 404) {
    throw new Error('No se encontró el pedido que intentas cancelar.');
  }

  if (!response.ok) {
    let detail = '';
    try {
      const data = (await response.json()) as { message?: string; error?: string };
      detail = data.message ?? data.error ?? '';
    } catch {
      // ignore non-json error body
    }
    throw new Error(
      detail || `No se pudo cancelar el pedido (error ${response.status}).`,
    );
  }
}
