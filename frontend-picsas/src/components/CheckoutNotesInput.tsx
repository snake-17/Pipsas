interface CheckoutNotesInputProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

const MAX_NOTES_LENGTH = 200;

export function CheckoutNotesInput({
  value,
  onChange,
  disabled = false,
}: CheckoutNotesInputProps) {
  const remaining = MAX_NOTES_LENGTH - value.length;

  return (
    <div className="checkout-notes-field">
      <label htmlFor="checkout-notes" className="checkout-notes-label">
        Notas adicionales (opcional)
      </label>
      <textarea
        id="checkout-notes"
        className="checkout-notes-textarea"
        value={value}
        disabled={disabled}
        maxLength={MAX_NOTES_LENGTH}
        rows={3}
        placeholder="Instrucciones especiales, alergias, preferencias..."
        onChange={(e) => onChange(e.target.value)}
      />
      <div className="checkout-notes-counter">
        {remaining} caracteres restantes
      </div>
    </div>
  );
}
