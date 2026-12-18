import { CartItemRow } from "../components/CartItemRow";
import { StatusMessage } from "../components/StatusMessage";
import { useCart } from "../context/CartContext";

interface CartPageProps {
  onBackToCatalog: () => void;
}
interface CartPageProps {
  onBackToCatalog: () => void;
  onGoToCheckout: () => void; // ← NUEVO
  onGoToPayment: () => void; // ← NUEVO
}

const priceFormatter = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
});

export function CartPage({
  onBackToCatalog,
  onGoToCheckout, // ← NUEVO
  onGoToPayment,
}: CartPageProps) {
  const {
    session,
    openAuth,
    orderId,
    items,
    cartLoading,
    cartError,
    mutatingPizzaId,
    totalUnits,
    cartTotal,
    status, // ← NUEVO
    updateItemQuantity,
    removeItem,
    initializeCart,
  } = useCart();

  return (
    <section className="cart-section" aria-label="Carrito de compras">
      <div className="container">
        <div className="cart-page-header">
          <div>
            <p className="hero-eyebrow">Tu pedido actual</p>
            <h1 className="cart-page-title">Carrito de compras</h1>
          </div>
          <button
            type="button"
            className="back-catalog-btn"
            onClick={onBackToCatalog}
          >
            ← Volver al catálogo
          </button>
        </div>

        {!session ? (
          <div className="status-box">
            <p className="status-text">
              Inicia sesión o regístrate para consultar y administrar tu carrito
              de compras.
            </p>
            <button
              type="button"
              className="retry-btn"
              onClick={() =>
                openAuth("Inicia sesión para ver y administrar tu carrito.")
              }
            >
              Iniciar sesión
            </button>
          </div>
        ) : cartLoading ? (
          <StatusMessage
            variant="loading"
            message="Recuperando tu carrito desde el servidor..."
          />
        ) : (
          <>
            {cartError && (
              <StatusMessage
                variant="error"
                message={cartError}
                onRetry={() => {
                  void initializeCart();
                }}
              />
            )}

            {!cartError && items.length === 0 && (
              <div className="status-box">
                <p className="status-text">
                  Tu carrito está vacío. Explora nuestro catálogo y agrega tus
                  pizzas favoritas.
                </p>
                <button
                  type="button"
                  className="retry-btn"
                  onClick={onBackToCatalog}
                >
                  Ir al catálogo
                </button>
              </div>
            )}

            {items.length > 0 && (
              <div className="cart-layout">
                <div className="cart-items-list">
                  {items.map((item) => (
                    <CartItemRow
                      key={item.idPizza}
                      item={item}
                      isMutating={
                        status !== "CART" || mutatingPizzaId === item.idPizza
                      }
                      onIncrement={(pizzaId, qty) => {
                        void updateItemQuantity(pizzaId, qty);
                      }}
                      onDecrement={(pizzaId, qty) => {
                        void updateItemQuantity(pizzaId, qty);
                      }}
                      onRemove={(pizzaId) => {
                        void removeItem(pizzaId);
                      }}
                    />
                  ))}
                </div>

                <aside
                  className="cart-summary-card"
                  aria-label="Resumen del carrito"
                >
                  <h2 className="cart-summary-title">Resumen</h2>
                  {orderId !== null && (
                    <p className="cart-order-meta">
                      Pedido #{orderId} · Estado: CART
                    </p>
                  )}
                  <div className="cart-summary-row">
                    <span>Unidades</span>
                    <span>{totalUnits}</span>
                  </div>
                  <div className="cart-summary-row cart-summary-total">
                    <span>Total</span>

                    <span>{priceFormatter.format(cartTotal)}</span>
                  </div>
                  {status === "CART" && (
                    <button
                      type="button"
                      className="checkout-proceed-btn"
                      onClick={onGoToCheckout}
                    >
                      Proceder al pago →
                    </button>
                  )}

                  {status === "PENDING_PAYMENT" && (
                    <>
                      <p className="cart-pending-message">
                        Este pedido está pendiente de pago.
                      </p>
                      <button
                        type="button"
                        className="checkout-proceed-btn"
                        onClick={onGoToPayment}
                      >
                        Pagar ahora →
                      </button>
                    </>
                  )}
                </aside>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
