export type SortDirection = 'ASC' | 'DESC';

export interface Pizza {
  idPizza: number;
  name: string;
  description: string;
  price: number;
  vegetarian: boolean | null;
  vegan: boolean | null;
  available: boolean;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
}

export interface GetAvailablePizzasParams {
  page?: number;
  elements?: number;
  sortBy?: 'price';
  sortDirection?: SortDirection;
  token?: string | null;
  signal?: AbortSignal;
}
