import type { CartItem } from '../types/cart';

interface CartItemRowProps {
  item: CartItem;
  isMutating: boolean;
  onIncrement: (pizzaId: number, nextQuantity: number) => void;
  onDecrement: (pizzaId: number, nextQuantity: number) => void;
  onRemove: (pizzaId: number) => void;
}

const priceFormatter = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
});

export function CartItemRow({
  item,
  isMutating,
  onIncrement,
  onDecrement,
  onRemove,
}: CartItemRowProps) {
  const subtotal = item.subtotal;

  return (
    <article className="cart-item">
      <div className="cart-item-info">
        <h3 className="cart-item-name">{item.name}</h3>
        <p className="cart-item-unit">
          Precio unitario: {priceFormatter.format(item.price)}
        </p>
      </div>

      <div className="cart-item-controls">
        <div className="qty-stepper" aria-label={`Cantidad de ${item.name}`}>
          <button
            type="button"
            className="qty-btn"
            disabled={isMutating || item.quantity <= 1}
            aria-label={`Disminuir cantidad de ${item.name}`}
            onClick={() => onDecrement(item.idPizza, item.quantity - 1)}
          >
            −
          </button>
          <span className="qty-value">{item.quantity}</span>
          <button
            type="button"
            className="qty-btn"
            disabled={isMutating}
            aria-label={`Incrementar cantidad de ${item.name}`}
            onClick={() => onIncrement(item.idPizza, item.quantity + 1)}
          >
            +
          </button>
        </div>

        <div className="cart-item-subtotal">
          <span className="subtotal-label">Subtotal</span>
          <span className="subtotal-value">
            {priceFormatter.format(subtotal)}
          </span>
        </div>

        <button
          type="button"
          className="remove-item-btn"
          disabled={isMutating}
          onClick={() => onRemove(item.idPizza)}
        >
          Eliminar
        </button>
      </div>
    </article>
  );
}
