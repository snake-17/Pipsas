import { useState } from "react";
import { CheckoutSummary } from "../components//CheckoutSummary";
import { CheckoutForm } from "../components/CheckoutForm";
import { useCart } from "../context/CartContext";
import type { CheckoutRequest } from "../types/checkout";

interface CheckoutPageProps {
  onBackToCart: () => void;
  onCheckoutSuccess: () => void;
  onGoToCatalog: () => void;
}

export function CheckoutPage({
  onBackToCart,
  onCheckoutSuccess,
  onGoToCatalog,
}: CheckoutPageProps) {
  const {
    session,
    openAuth,
    orderId,
    items,
    totalUnits,
    cartTotal,
    status,
    isCheckingOut,
    checkoutError,
    checkout,
    clearCheckoutError,
    cancelCart, // ← NUEVO
  } = useCart();

  const handleSubmit = async (payload: CheckoutRequest) => {
    const ok = await checkout(payload);
    if (ok) {
      onCheckoutSuccess();
    }
  };
  const [isCancelling, setIsCancelling] = useState(false);

  const handleCancel = async () => {
    if (
      !window.confirm(
        "¿Cancelar el pedido? Se vaciará tu carrito y no podrás recuperar los items.",
      )
    ) {
      return;
    }
    setIsCancelling(true);
    try {
      const ok = await cancelCart();
      if (ok) {
        onGoToCatalog();
      }
    } finally {
      setIsCancelling(false);
    }
  };
  return (
    <section className="checkout-section" aria-label="Confirmar pedido">
      <div className="container">
        <div className="checkout-page-header">
          <div className="checkout-header-actions">
            <button
              type="button"
              className="checkout-back-btn"
              onClick={onBackToCart}
              disabled={isCheckingOut || isCancelling}
            >
              ← Volver al carrito
            </button>
            <button
              type="button"
              className="checkout-cancel-btn"
              onClick={() => {
                void handleCancel();
              }}
              disabled={isCheckingOut || isCancelling}
            >
              {isCancelling ? "Cancelando..." : "Cancelar pedido"}
            </button>
          </div>
          <div>
            <p className="hero-eyebrow">Último paso antes de pagar</p>
            <h1 className="checkout-title">Confirmar pedido</h1>
          </div>
        </div>

        {!session ? (
          <div className="status-box">
            <p className="status-text">
              Inicia sesión para finalizar tu pedido.
            </p>
            <button
              type="button"
              className="retry-btn"
              onClick={() =>
                openAuth("Inicia sesión para continuar con el checkout.")
              }
            >
              Iniciar sesión
            </button>
          </div>
        ) : status !== "CART" ? (
          <div className="status-box">
            <p className="status-text">
              Este pedido ya fue enviado a pago. No se puede modificar.
            </p>
            <button
              type="button"
              className="retry-btn"
              onClick={onCheckoutSuccess}
            >
              Ver estado del pago
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="status-box">
            <p className="status-text">
              No hay items en tu carrito para confirmar.
            </p>
            <button type="button" className="retry-btn" onClick={onGoToCatalog}>
              Ir al catálogo
            </button>
          </div>
        ) : (
          <div className="checkout-layout">
            {checkoutError && (
              <div className="inline-alert" role="alert">
                <span>{checkoutError}</span>
                <button
                  type="button"
                  className="inline-alert-close"
                  onClick={clearCheckoutError}
                  aria-label="Cerrar aviso"
                >
                  ✕
                </button>
              </div>
            )}

            <CheckoutForm
              isSubmitting={isCheckingOut}
              onSubmit={(payload) => {
                void handleSubmit(payload);
              }}
            />

            <CheckoutSummary
              orderId={orderId}
              items={items}
              totalUnits={totalUnits}
              cartTotal={cartTotal}
            />
          </div>
        )}
      </div>
    </section>
  );
}
