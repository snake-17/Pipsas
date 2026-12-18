import { useState } from "react";
import {
  CardPaymentForm,
  type CardFormData,
} from "../components/CardPaymentForm";
import { useCart } from "../context/CartContext";
import { PAYMENT_METHOD_LABELS } from "../types/checkout";

interface PaymentPageProps {
  onGoToCatalog: () => void;
}

type PaymentGatewayMode = "card" | "cash_on_delivery";

const priceFormatter = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
});

export function PaymentPage({ onGoToCatalog }: PaymentPageProps) {
  const {
    orderId,
    items,
    cartTotal,
    status,
    paymentMethod,
    additionalNotes,
    isPaying,
    paymentError,
    pay,
    clearPaymentError,
    resetCart,
  } = useCart();

  const [gatewayMode, setGatewayMode] = useState<PaymentGatewayMode>("card");
  const [cashReceiptInfo, setCashReceiptInfo] = useState(false);
  const [cardReceiptLast4, setCardReceiptLast4] = useState<string | null>(null);

  const isDelivery = paymentMethod === "D";
  const showCashOption = isDelivery;
  const activeMode: PaymentGatewayMode = showCashOption ? gatewayMode : "card";

  const handleModeChange = (mode: PaymentGatewayMode) => {
    setGatewayMode(mode);
    clearPaymentError();
  };

  const handleCardSubmit = (card: CardFormData) => {
    const last4 = card.number.slice(-4);
    setCardReceiptLast4(last4);
    setCashReceiptInfo(false);
    void pay();
  };

  const handleCashConfirm = () => {
    setCashReceiptInfo(true);
    setCardReceiptLast4(null);
    void pay();
  };

  if (status === "PAID") {
    const handleBackToCatalog = () => {
      resetCart();
      onGoToCatalog();
    };

    const successTitle = cashReceiptInfo
      ? "¡Pedido confirmado!"
      : "¡Pago exitoso!";
    const successMessage = cashReceiptInfo
      ? "Pagarás en efectivo al recibir tu pedido."
      : "Tu pedido ha sido registrado y está siendo preparado.";

    const paymentMethodSummary =
      cardReceiptLast4 !== null
        ? `Tarjeta •••• ${cardReceiptLast4}`
        : cashReceiptInfo
          ? "Efectivo al recibir"
          : "Pago confirmado";

    return (
      <section className="payment-section" aria-label="Pago exitoso">
        <div className="container">
          <div className="payment-success-box">
            <p className="hero-eyebrow">Pedido confirmado</p>
            <h1 className="payment-success-title">{successTitle}</h1>
            <p className="payment-success-message">{successMessage}</p>

            <div className="payment-receipt-card">
              {orderId !== null && (
                <p className="payment-order-meta">Pedido #{orderId}</p>
              )}

              <ul className="payment-items-list">
                {items.map((item) => (
                  <li key={item.idPizza} className="payment-item">
                    <span className="payment-item-qty">{item.quantity}×</span>
                    <span className="payment-item-name">{item.name}</span>
                    <span className="payment-item-subtotal">
                      {priceFormatter.format(item.subtotal)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="payment-total-row">
                <span>Total</span>
                <span>{priceFormatter.format(cartTotal)}</span>
              </div>

              <div className="payment-receipt-row">
                <span>Método de pago</span>
                <span>{paymentMethodSummary}</span>
              </div>

              {paymentMethod && (
                <div className="payment-receipt-row">
                  <span>Método de entrega</span>
                  <span>{PAYMENT_METHOD_LABELS[paymentMethod]}</span>
                </div>
              )}

              {additionalNotes && (
                <div className="payment-receipt-row">
                  <span>Notas</span>
                  <span>{additionalNotes}</span>
                </div>
              )}
            </div>

            <button
              type="button"
              className="payment-pay-btn"
              onClick={handleBackToCatalog}
            >
              Volver al catálogo
            </button>

            <p className="payment-demo-note">
              Este es un flujo simulado de demostración.
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (status === "PENDING_PAYMENT") {
    return (
      <section className="payment-section" aria-label="Pago">
        <div className="container">
          <div className="payment-page-header">
            <p className="hero-eyebrow">Pedido confirmado</p>
            <h1 className="payment-title">Finaliza tu pago</h1>
          </div>

          <div className="payment-layout">
            <div className="payment-summary-card">
              <h2 className="payment-summary-title">Resumen</h2>
              {orderId !== null && (
                <p className="payment-order-meta">Pedido #{orderId}</p>
              )}

              <ul className="payment-items-list">
                {items.map((item) => (
                  <li key={item.idPizza} className="payment-item">
                    <span className="payment-item-qty">{item.quantity}×</span>
                    <span className="payment-item-name">{item.name}</span>
                    <span className="payment-item-subtotal">
                      {priceFormatter.format(item.subtotal)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="payment-total-row">
                <span>Total</span>
                <span>{priceFormatter.format(cartTotal)}</span>
              </div>

              {paymentMethod && (
                <div className="payment-meta-row">
                  <span>Método de entrega</span>
                  <span>{PAYMENT_METHOD_LABELS[paymentMethod]}</span>
                </div>
              )}

              {additionalNotes && (
                <div className="payment-meta-row">
                  <span>Notas</span>
                  <span>{additionalNotes}</span>
                </div>
              )}
            </div>

            <div className="payment-gateway-card">
              <h2 className="payment-gateway-title">Método de pago</h2>

              {showCashOption && (
                <div
                  className="payment-method-options"
                  role="radiogroup"
                  aria-label="Selecciona cómo deseas pagar"
                >
                  <label
                    className={`payment-method-option${activeMode === "card" ? " is-selected" : ""}`}
                  >
                    <input
                      type="radio"
                      name="gatewayMode"
                      value="card"
                      checked={activeMode === "card"}
                      onChange={() => handleModeChange("card")}
                      disabled={isPaying}
                    />
                    <span className="payment-method-text">
                      <span className="payment-method-label">
                        Tarjeta de crédito o débito
                      </span>
                      <span className="payment-method-desc">
                        Pago simulado con validación de tarjeta
                      </span>
                    </span>
                  </label>

                  <label
                    className={`payment-method-option${activeMode === "cash_on_delivery" ? " is-selected" : ""}`}
                  >
                    <input
                      type="radio"
                      name="gatewayMode"
                      value="cash_on_delivery"
                      checked={activeMode === "cash_on_delivery"}
                      onChange={() => handleModeChange("cash_on_delivery")}
                      disabled={isPaying}
                    />
                    <span className="payment-method-text">
                      <span className="payment-method-label">
                        Pago en efectivo al recibir
                      </span>
                      <span className="payment-method-desc">
                        Disponible para pedidos a domicilio
                      </span>
                    </span>
                  </label>
                </div>
              )}

              {paymentError && (
                <div className="inline-alert" role="alert">
                  <span>{paymentError}</span>
                  <button
                    type="button"
                    className="inline-alert-close"
                    onClick={clearPaymentError}
                    aria-label="Cerrar alerta de pago"
                  >
                    ✕
                  </button>
                </div>
              )}

              {activeMode === "card" ? (
                <CardPaymentForm
                  disabled={isPaying}
                  onValidSubmit={handleCardSubmit}
                  onFieldChange={clearPaymentError}
                />
              ) : (
                <div className="card-form">
                  <p className="payment-gateway-text">
                    Pagarás en efectivo al recibir tu pedido. El repartidor
                    cobrará el total al entregar.
                  </p>
                  <button
                    type="button"
                    className="payment-pay-btn"
                    disabled={isPaying}
                    onClick={handleCashConfirm}
                  >
                    {isPaying ? "Confirmando pedido..." : "Confirmar pedido"}
                  </button>
                </div>
              )}

              <button
                type="button"
                className="payment-cancel-btn"
                onClick={onGoToCatalog}
              >
                Volver al catálogo
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="payment-section" aria-label="Pago">
      <div className="container">
        <div className="status-box">
          <p className="status-text">
            No hay un pedido pendiente de pago en este momento.
          </p>
          <button type="button" className="retry-btn" onClick={onGoToCatalog}>
            Ir al catálogo
          </button>
        </div>
      </div>
    </section>
  );
}
