import {
  PAYMENT_METHODS,
  PAYMENT_METHOD_DESCRIPTIONS,
  PAYMENT_METHOD_LABELS,
  type PaymentMethod,
} from "../types/checkout";

interface PaymentMethodSelectProps {
  value: PaymentMethod | null;
  onChange: (value: PaymentMethod) => void;
  disabled?: boolean;
  error?: string | null;
}

export function PaymentMethodSelect({
  value,
  onChange,
  disabled = false,
  error = null,
}: PaymentMethodSelectProps) {
  return (
    <fieldset className="payment-method-fieldset" disabled={disabled}>
      <legend className="payment-method-legend">
        ¿Cómo quieres recibir tu pedido?
      </legend>

      <div className="payment-method-options">
        {PAYMENT_METHODS.map((method) => {
          const isSelected = value === method;
          return (
            <label
              key={method}
              className={`payment-method-option${
                isSelected ? " is-selected" : ""
              }`}
            >
              <input
                type="radio"
                name="payment-method"
                value={method}
                checked={isSelected}
                onChange={() => onChange(method)}
                disabled={disabled}
              />
              <div className="payment-method-text">
                <span className="payment-method-label">
                  {PAYMENT_METHOD_LABELS[method]}
                </span>
                <span className="payment-method-desc">
                  {PAYMENT_METHOD_DESCRIPTIONS[method]}
                </span>
              </div>
            </label>
          );
        })}
      </div>

      {error && (
        <p className="payment-method-error" role="alert">
          {error}
        </p>
      )}
    </fieldset>
  );
}
