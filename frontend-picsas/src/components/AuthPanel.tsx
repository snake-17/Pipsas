import { useState, type FormEvent } from 'react';
import { loginUser, registerUser } from '../services/authService';
import type { AuthSession } from '../types/auth';

interface AuthPanelProps {
  promptMessage?: string | null;
  onAuthenticated: (session: AuthSession) => void;
  onClose?: () => void;
}

type AuthMode = 'login' | 'register';

export function AuthPanel({
  promptMessage,
  onAuthenticated,
  onClose,
}: AuthPanelProps) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [address, setAddress] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleModeChange = (nextMode: AuthMode) => {
    setMode(nextMode);
    setError(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const trimmedUsername = username.trim();
    if (!trimmedUsername || !password) {
      setError('Ingresa tu usuario y contraseña.');
      return;
    }

    setSubmitting(true);

    try {
      if (mode === 'login') {
        const token = await loginUser({
          username: trimmedUsername,
          password,
        });
        onAuthenticated({ token, username: trimmedUsername });
      } else {
        if (
          !email.trim() ||
          !name.trim() ||
          !phoneNumber.trim() ||
          !address.trim()
        ) {
          setError('Completa todos los campos para registrarte.');
          setSubmitting(false);
          return;
        }
        const token = await registerUser({
          username: trimmedUsername,
          email: email.trim(),
          password,
          name: name.trim(),
          phoneNumber: phoneNumber.trim(),
          address: address.trim(),
        });
        onAuthenticated({ token, username: trimmedUsername });
      }
    } catch (err) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : 'Ocurrió un error al autenticar. Intenta de nuevo.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="auth-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Autenticación"
    >
      <div className="auth-card">
        <div className="auth-card-top">
          <div className="auth-tabs" role="tablist" aria-label="Modo de acceso">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={`auth-tab${mode === 'login' ? ' is-active' : ''}`}
              onClick={() => handleModeChange('login')}
            >
              Iniciar sesión
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              className={`auth-tab${mode === 'register' ? ' is-active' : ''}`}
              onClick={() => handleModeChange('register')}
            >
              Registrarse
            </button>
          </div>
          {onClose && (
            <button
              type="button"
              className="auth-close-btn"
              aria-label="Cerrar ventana de acceso"
              onClick={onClose}
            >
              ✕
            </button>
          )}
        </div>

        <h2 className="auth-title">
          {mode === 'login'
            ? 'Inicia sesión en Picsas'
            : 'Crea tu cuenta en Picsas'}
        </h2>
        <p className="auth-subtitle">
          {promptMessage ||
            (mode === 'login'
              ? 'Accede con tu usuario para agregar pizzas a tu carrito.'
              : 'Regístrate para empezar a armar tu pedido.')}
        </p>

        {error && (
          <div className="auth-error" role="alert">
            {error}
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className={mode === 'register' ? 'form-grid' : 'form-stack'}>
            <div className="form-field">
              <label htmlFor="auth-username">Usuario</label>
              <input
                id="auth-username"
                type="text"
                autoComplete="username"
                value={username}
                disabled={submitting}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="ej. alexis"
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="auth-password">Contraseña</label>
              <input
                id="auth-password"
                type="password"
                autoComplete={
                  mode === 'login' ? 'current-password' : 'new-password'
                }
                value={password}
                disabled={submitting}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Tu contraseña"
                required
              />
            </div>

            {mode === 'register' && (
              <>
                <div className="form-field">
                  <label htmlFor="auth-name">Nombre completo</label>
                  <input
                    id="auth-name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    disabled={submitting}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nombre y apellido"
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="auth-email">Correo electrónico</label>
                  <input
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    disabled={submitting}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="correo@ejemplo.com"
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="auth-phone">Teléfono</label>
                  <input
                    id="auth-phone"
                    type="tel"
                    autoComplete="tel"
                    value={phoneNumber}
                    disabled={submitting}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="5512345678"
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="auth-address">Dirección</label>
                  <input
                    id="auth-address"
                    type="text"
                    autoComplete="street-address"
                    value={address}
                    disabled={submitting}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Calle, número y colonia"
                    required
                  />
                </div>
              </>
            )}
          </div>

          <button type="submit" className="auth-submit" disabled={submitting}>
            {submitting
              ? 'Procesando...'
              : mode === 'login'
                ? 'Entrar'
                : 'Crear cuenta y entrar'}
          </button>
        </form>
      </div>
    </div>
  );
}
