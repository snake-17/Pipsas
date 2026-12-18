import type { CartItem } from "../types/cart";

interface CheckoutSummaryProps {
  orderId: number | null;
  items: CartItem[];
  totalUnits: number;
  cartTotal: number;
}

const priceFormatter = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
});

export function CheckoutSummary({
  orderId,
  items,
  totalUnits,
  cartTotal,
}: CheckoutSummaryProps) {
  return (
    <aside
      className="checkout-summary-card"
      aria-label="Resumen del pedido a confirmar"
    >
      <h2 className="checkout-summary-title">Tu pedido</h2>
      {orderId !== null && (
        <p className="checkout-order-meta">Pedido #{orderId}</p>
      )}

      <ul className="checkout-items-list">
        {items.map((item) => (
          <li key={item.idPizza} className="checkout-item">
            <span className="checkout-item-qty">{item.quantity}×</span>
            <span className="checkout-item-name">{item.name}</span>
            <span className="checkout-item-subtotal">
              {priceFormatter.format(item.subtotal)}
            </span>
          </li>
        ))}
      </ul>

      <div className="checkout-summary-row">
        <span>Unidades</span>
        <span>{totalUnits}</span>
      </div>
      <div className="checkout-summary-row checkout-summary-total">
        <span>Total</span>
        <span>{priceFormatter.format(cartTotal)}</span>
      </div>
    </aside>
  );
}
