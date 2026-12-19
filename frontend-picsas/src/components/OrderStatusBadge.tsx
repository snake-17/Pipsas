import type { OrderStatus } from '../types/checkout';

interface OrderStatusBadgeProps {
  status: OrderStatus;
}

const STATUS_CONFIG: Record<OrderStatus, { className: string; label: string }> = {
  CART: { className: 'order-status-cart', label: 'En carrito' },
  PENDING_PAYMENT: { className: 'order-status-pending', label: 'Pendiente de pago' },
  PAID: { className: 'order-status-paid', label: 'Pagado' },
  COMPLETED: { className: 'order-status-completed', label: 'Completado' },
  CANCELLED: { className: 'order-status-cancelled', label: 'Cancelado' },
  EXPIRED: { className: 'order-status-expired', label: 'Expirado' },
};

const FALLBACK_STATUS = { className: 'order-status-expired', label: 'Desconocido' };

export function OrderStatusBadge({ status }: OrderStatusBadgeProps) {
  const config = STATUS_CONFIG[status] ?? FALLBACK_STATUS;
  return <span className={`order-status-badge ${config.className}`}>{config.label}</span>;
}
