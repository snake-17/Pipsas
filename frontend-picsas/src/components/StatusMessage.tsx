interface StatusMessageProps {
  variant: 'loading' | 'error' | 'empty';
  message: string;
  onRetry?: () => void;
}

export function StatusMessage({
  variant,
  message,
  onRetry,
}: StatusMessageProps) {
  return (
    <div
      className={`status-box status-${variant}`}
      role={variant === 'error' ? 'alert' : 'status'}
      aria-live="polite"
    >
      {variant === 'loading' && (
        <span className="spinner" aria-hidden="true" />
      )}
      <p className="status-text">{message}</p>
      {variant === 'error' && onRetry && (
        <button type="button" className="retry-btn" onClick={onRetry}>
          Reintentar
        </button>
      )}
    </div>
  );
}
