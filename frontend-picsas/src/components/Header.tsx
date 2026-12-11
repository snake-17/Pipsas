interface HeaderProps {
  username?: string;
  onLogout?: () => void;
}

export function Header({ username, onLogout }: HeaderProps) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 36 36" width="32" height="32" fill="none">
              <circle cx="18" cy="18" r="16" fill="#B83B24" />
              <path
                d="M18 6L29 26C25.7 27.9 21.9 29 18 29C14.1 29 10.3 27.9 7 26L18 6Z"
                fill="#F7D08A"
              />
              <circle cx="18" cy="17" r="2.2" fill="#B83B24" />
              <circle cx="14.5" cy="22.5" r="1.8" fill="#B83B24" />
              <circle cx="21.5" cy="22" r="1.8" fill="#B83B24" />
            </svg>
          </span>
          <div>
            <span className="brand-name">Picsas</span>
            <span className="brand-tagline">Horno artesanal italiano</span>
          </div>
        </div>

        <div className="header-actions">
          {username ? (
            <>
              <span className="header-badge">Hola, {username}</span>
              {onLogout && (
                <button
                  type="button"
                  className="logout-btn"
                  onClick={onLogout}
                >
                  Cerrar sesión
                </button>
              )}
            </>
          ) : (
            <span className="header-badge">Acceso clientes</span>
          )}
        </div>
      </div>
    </header>
  );
}
