import type {
  GetAvailablePizzasParams,
  PageResponse,
  Pizza,
} from '../types/pizza';
import { API_BASE_URL } from './apiConfig';

export async function getAvailablePizzas({
  page = 0,
  elements = 8,
  sortBy = 'price',
  sortDirection = 'ASC',
  token,
  signal,
}: GetAvailablePizzasParams = {}): Promise<PageResponse<Pizza>> {
  const params = new URLSearchParams({
    page: String(page),
    elements: String(elements),
    sortBy,
    sortDirection,
  });

  const headers: Record<string, string> = {
    Accept: 'application/json',
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(
    `${API_BASE_URL}/api/pizzas/available?${params.toString()}`,
    {
      method: 'GET',
      headers,
      signal,
    },
  );

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw new Error(
        'Tu sesión expiró o no tienes permiso. Inicia sesión nuevamente.',
      );
    }
    throw new Error(
      `No se pudo cargar el catálogo de pizzas (error ${response.status}).`,
    );
  }

  return (await response.json()) as PageResponse<Pizza>;
}
