import { useCart } from "../context/CartContext";

export type ActivePage = "catalog" | "cart" | "checkout" | "payment" | "history";

interface HeaderProps {
  activePage: ActivePage;
  onNavigate: (page: ActivePage) => void;
}

export function Header({ activePage, onNavigate }: HeaderProps) {
  const { session, totalUnits, openAuth, logout, status } = useCart();
  return (
    <header className="site-header">
      <div className="container header-inner">
        <button
          type="button"
          className="brand brand-btn"
          onClick={() => onNavigate("catalog")}
        >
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
          <span>
            <span className="brand-name">Picsas</span>
            <span className="brand-tagline">Horno artesanal italiano</span>
          </span>
        </button>

        <nav className="header-nav" aria-label="Navegación principal">
          <button
            type="button"
            className={`nav-link${activePage === "catalog" ? " is-active" : ""}`}
            onClick={() => onNavigate("catalog")}
          >
            Catálogo
          </button>

          {session && (
            <button
              type="button"
              className={`nav-link${activePage === "history" ? " is-active" : ""}`}
              onClick={() => onNavigate("history")}
            >
              Mis pedidos
            </button>
          )}

          {status === "PENDING_PAYMENT" ? (
            <button
              type="button"
              className={`nav-link nav-cart${activePage === "payment" ? " is-active" : ""}`}
              onClick={() => onNavigate("payment")}
            >
              Pagar ahora
            </button>
          ) : (
            <button
              type="button"
              className={`nav-link nav-cart${activePage === "cart" ? " is-active" : ""}`}
              onClick={() => onNavigate("cart")}
            >
              Carrito ({totalUnits})
            </button>
          )}
        </nav>

        <div className="header-actions">
          {session ? (
            <>
              <span className="header-badge">Hola, {session.username}</span>
              <button type="button" className="logout-btn" onClick={logout}>
                Cerrar sesión
              </button>
            </>
          ) : (
            <button
              type="button"
              className="login-nav-btn"
              onClick={() => openAuth()}
            >
              Iniciar sesión
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
