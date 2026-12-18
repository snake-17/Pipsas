import { useState, type FormEvent } from "react";

export interface CardFormData {
  number: string; // solo dígitos, sin espacios
  name: string; // titular
  expiry: string; // "MM/YY"
  cvv: string; // 3 o 4 dígitos
}

interface CardPaymentFormProps {
  disabled: boolean;
  onValidSubmit: (card: CardFormData) => void;
  onFieldChange?: () => void;
}

type CardBrand = "visa" | "mastercard" | "amex" | "unknown";

interface CardFormErrors {
  number?: string;
  name?: string;
  expiry?: string;
  cvv?: string;
}

function detectCardBrand(digits: string): CardBrand {
  if (digits.startsWith("4")) return "visa";
  if (digits.startsWith("5")) return "mastercard";
  if (digits.startsWith("3")) return "amex";
  return "unknown";
}

const BRAND_LABELS: Record<CardBrand, string> = {
  visa: "Visa",
  mastercard: "Mastercard",
  amex: "Amex",
  unknown: "",
};

function formatCardNumber(digits: string): string {
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
}

function isExpiryValidAndNotExpired(expiry: string): boolean {
  const match = /^(\d{2})\/(\d{2})$/.exec(expiry.trim());
  if (!match) return false;

  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return false;

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  if (year < currentYear) return false;
  if (year === currentYear && month < currentMonth) return false;

  return true;
}

export function CardPaymentForm({
  disabled,
  onValidSubmit,
  onFieldChange,
}: CardPaymentFormProps) {
  const [cardNumber, setCardNumber] = useState("");
  const [cardName, setCardName] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [errors, setErrors] = useState<CardFormErrors>({});

  const brand = detectCardBrand(cardNumber);

  const handleNumberChange = (raw: string) => {
    const digitsOnly = raw.replace(/\D/g, "");
    const maxLen = digitsOnly.startsWith("3") ? 15 : 16;
    setCardNumber(digitsOnly.slice(0, maxLen));
    setErrors((prev) => ({ ...prev, number: undefined }));
    onFieldChange?.();
  };

  const handleNameChange = (raw: string) => {
    setCardName(raw);
    setErrors((prev) => ({ ...prev, name: undefined }));
    onFieldChange?.();
  };

  const handleExpiryChange = (raw: string) => {
    const digits = raw.replace(/\D/g, "").slice(0, 4);
    const formatted =
      digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
    setCardExpiry(formatted);
    setErrors((prev) => ({ ...prev, expiry: undefined }));
    onFieldChange?.();
  };

  const handleCvvChange = (raw: string) => {
    const digitsOnly = raw.replace(/\D/g, "").slice(0, 4);
    setCardCvv(digitsOnly);
    setErrors((prev) => ({ ...prev, cvv: undefined }));
    onFieldChange?.();
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const nextErrors: CardFormErrors = {};
    const trimmedName = cardName.trim();
    const expectedDigits = cardNumber.startsWith("3") ? 15 : 16;

    if (cardNumber.length !== expectedDigits && cardNumber.length !== 15 && cardNumber.length !== 16) {
      nextErrors.number = "Ingresa un número de tarjeta válido (15 o 16 dígitos).";
    }

    if (trimmedName.length < 3) {
      nextErrors.name = "Ingresa el nombre del titular (mínimo 3 caracteres).";
    }

    if (!isExpiryValidAndNotExpired(cardExpiry)) {
      nextErrors.expiry = "Ingresa una fecha válida y no expirada (MM/AA).";
    }

    if (cardCvv.length < 3 || cardCvv.length > 4) {
      nextErrors.cvv = "Ingresa un CVV válido de 3 o 4 dígitos.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    onValidSubmit({
      number: cardNumber,
      name: trimmedName,
      expiry: cardExpiry,
      cvv: cardCvv,
    });
  };

  return (
    <form className="card-form" onSubmit={handleSubmit} noValidate>
      <div className="form-field">
        <label htmlFor="card-number">
          Número de tarjeta{" "}
          {brand !== "unknown" && (
            <span className="card-brand-badge">{BRAND_LABELS[brand]}</span>
          )}
        </label>
        <input
          id="card-number"
          type="text"
          inputMode="numeric"
          autoComplete="cc-number"
          placeholder="4242 4242 4242 4242"
          value={formatCardNumber(cardNumber)}
          onChange={(e) => handleNumberChange(e.target.value)}
          disabled={disabled}
        />
        {errors.number && <span className="card-form-error">{errors.number}</span>}
      </div>

      <div className="form-field">
        <label htmlFor="card-name">Titular</label>
        <input
          id="card-name"
          type="text"
          autoComplete="cc-name"
          placeholder="Nombre como aparece en la tarjeta"
          value={cardName}
          onChange={(e) => handleNameChange(e.target.value)}
          disabled={disabled}
        />
        {errors.name && <span className="card-form-error">{errors.name}</span>}
      </div>

      <div className="card-form-row">
        <div className="form-field">
          <label htmlFor="card-expiry">Vencimiento (MM/AA)</label>
          <input
            id="card-expiry"
            type="text"
            inputMode="numeric"
            autoComplete="cc-exp"
            placeholder="MM/AA"
            maxLength={5}
            value={cardExpiry}
            onChange={(e) => handleExpiryChange(e.target.value)}
            disabled={disabled}
          />
          {errors.expiry && (
            <span className="card-form-error">{errors.expiry}</span>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="card-cvv">CVV</label>
          <input
            id="card-cvv"
            type="password"
            inputMode="numeric"
            autoComplete="cc-csc"
            placeholder="123"
            maxLength={4}
            value={cardCvv}
            onChange={(e) => handleCvvChange(e.target.value)}
            disabled={disabled}
          />
          {errors.cvv && <span className="card-form-error">{errors.cvv}</span>}
        </div>
      </div>

      <button
        type="submit"
        className="payment-pay-btn card-form-submit"
        disabled={disabled}
      >
        {disabled ? "Procesando pago..." : "Pagar con tarjeta"}
      </button>
    </form>
  );
}
