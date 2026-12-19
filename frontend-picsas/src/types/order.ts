import type { OrderStatus, PaymentMethod } from './checkout';
import type { Pizza } from './pizza';

/** Item tal como lo devuelve GET /api/orders/customer. Incluye el objeto Pizza completo. */
export interface OrderHistoryItemDto {
  idItem: number;
  idOrder: number;
  idPizza: number;
  pizza: Pizza;
  price: number;
  quantity: number;
}

/** Pedido tal como lo devuelve GET /api/orders/customer. */
export interface OrderHistoryDto {
  idOrder: number;
  status: OrderStatus;
  total: number;
  method: PaymentMethod | null;
  additionalNotes: string | null;
  items: OrderHistoryItemDto[];
}

/** Modelo aplanado para UI (items con subtotal y nombre ya resueltos). */
export interface OrderHistoryItem {
  idPizza: number;
  name: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface OrderHistory {
  idOrder: number;
  status: OrderStatus;
  total: number;
  method: PaymentMethod | null;
  additionalNotes: string | null;
  items: OrderHistoryItem[];
  totalUnits: number;
}

export function mapOrderHistoryDto(dto: OrderHistoryDto): OrderHistory {
  const items: OrderHistoryItem[] = (dto.items ?? []).map((it) => {
    const price = Number(it.price ?? it.pizza?.price ?? 0);
    const quantity = Number(it.quantity ?? 0);
    return {
      idPizza: it.idPizza,
      name: it.pizza?.name ?? `Pizza #${it.idPizza}`,
      price,
      quantity,
      subtotal: price * quantity,
    };
  });
  const totalUnits = items.reduce((sum, i) => sum + i.quantity, 0);
  return {
    idOrder: dto.idOrder,
    status: dto.status,
    total: Number(dto.total ?? 0),
    method: dto.method ?? null,
    additionalNotes: dto.additionalNotes ?? null,
    items,
    totalUnits,
  };
}
