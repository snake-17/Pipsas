export interface OrderDto {
  orderId: number;
}

export interface OrderItemRequest {
  pizzaId: number;
  quantity: number;
}

export interface OrderItemResponse {
  idItem: number;
  idOrder: number;
  idPizza: number;
  quantity: number;
  price: number;
}

export interface CartItem {
  idItem: number;
  idPizza: number;
  name: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface CartItemDto {
  idItem: number;
  idPizza: number;
  pizzaName: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface CartResponseDto {
  orderId: number;
  status: string;
  total: number;
  items: CartItemDto[];
}
