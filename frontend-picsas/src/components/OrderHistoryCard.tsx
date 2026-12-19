import { PAYMENT_METHOD_LABELS } from '../types/checkout';
import type { OrderHistory } from '../types/order';
import { OrderStatusBadge } from './OrderStatusBadge';

interface OrderHistoryCardProps {
  order: OrderHistory;
  isCancelling?: boolean;
  onCancel?: (orderId: number) => void;
}

const currencyFormatter = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
});

export function OrderHistoryCard({
  order,
  isCancelling = false,
  onCancel,
}: OrderHistoryCardProps) {
  const hasNotes = Boolean(order.additionalNotes && order.additionalNotes.trim().length > 0);
  const canCancel = order.status === 'PENDING_PAYMENT' && Boolean(onCancel);

  return (
    <article className="order-history-card">
      <header className="order-history-card-header">
        <h3 className="order-history-id">Pedido #{order.idOrder}</h3>
        <OrderStatusBadge status={order.status} />
      </header>

      {order.items.length === 0 ? (
        <p className="order-history-empty">Sin items</p>
      ) : (
        <ul className="order-history-items">
          {order.items.map((item) => (
            <li key={item.idPizza} className="order-history-item-row">
              <span className="order-history-item-qty">{item.quantity}×</span>
              <span>{item.name}</span>
              <span className="order-history-item-subtotal">
                {currencyFormatter.format(item.subtotal)}
              </span>
            </li>
          ))}
        </ul>
      )}

      {(order.method !== null || hasNotes) && (
        <div className="order-history-meta">
          {order.method !== null && (
            <div className="order-history-meta-row">
              <span>Método</span>
              <span>{PAYMENT_METHOD_LABELS[order.method]}</span>
            </div>
          )}
          {hasNotes && (
            <div className="order-history-meta-row">
              <span>Notas</span>
              <span>{order.additionalNotes}</span>
            </div>
          )}
        </div>
      )}

      <div className="order-history-total-row">
        <span>Total</span>
        <span>{currencyFormatter.format(order.total)}</span>
      </div>

      {canCancel && onCancel && (
        <div className="order-history-actions">
          <button
            type="button"
            className="order-history-cancel-btn"
            disabled={isCancelling}
            onClick={() => onCancel(order.idOrder)}
          >
            {isCancelling ? 'Cancelando...' : 'Cancelar pedido'}
          </button>
        </div>
      )}
    </article>
  );
}
