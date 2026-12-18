import { useState, type FormEvent } from "react";
import type { CheckoutRequest, PaymentMethod } from "../types/checkout";
import { CheckoutNotesInput } from "./CheckoutNotesInput";
import { PaymentMethodSelect } from "./PaymentMethodSelect";

interface CheckoutFormProps {
  isSubmitting: boolean;
  onSubmit: (payload: CheckoutRequest) => void;
}

export function CheckoutForm({ isSubmitting, onSubmit }: CheckoutFormProps) {
  const [method, setMethod] = useState<PaymentMethod | null>(null);
  const [notes, setNotes] = useState("");
  const [methodError, setMethodError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (method === null) {
      setMethodError("Selecciona un método para continuar.");
      return;
    }
    setMethodError(null);

    const trimmedNotes = notes.trim();
    const payload: CheckoutRequest = {
      method,
      additional_notes: trimmedNotes.length > 0 ? trimmedNotes : null,
    };
    onSubmit(payload);
  };

  return (
    <form className="checkout-form" onSubmit={handleSubmit} noValidate>
      <PaymentMethodSelect
        value={method}
        onChange={(next) => {
          setMethod(next);
          if (methodError) setMethodError(null);
        }}
        disabled={isSubmitting}
        error={methodError}
      />

      <CheckoutNotesInput
        value={notes}
        onChange={setNotes}
        disabled={isSubmitting}
      />

      <button
        type="submit"
        className="checkout-submit-btn"
        disabled={isSubmitting}
      >
        {isSubmitting ? "Confirmando pedido..." : "Confirmar pedido →"}
      </button>
    </form>
  );
}
