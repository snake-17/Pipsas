import { useEffect, useState } from 'react';
import { AuthPanel } from '../components/AuthPanel';
import { CatalogControls } from '../components/CatalogControls';
import { Header } from '../components/Header';
import { Hero } from '../components/Hero';
import { Pagination } from '../components/Pagination';
import { PizzaGrid } from '../components/PizzaGrid';
import { StatusMessage } from '../components/StatusMessage';
import { getAvailablePizzas } from '../services/pizzaService';
import type { AuthSession } from '../types/auth';
import type { PageResponse, Pizza, SortDirection } from '../types/pizza';

const PAGE_SIZE = 8;
const SESSION_STORAGE_KEY = 'picsas_auth_session';

function loadStoredSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as Partial<AuthSession>;
    if (
      typeof parsed.token === 'string' &&
      parsed.token.length > 0 &&
      typeof parsed.username === 'string' &&
      parsed.username.length > 0
    ) {
      return { token: parsed.token, username: parsed.username };
    }
    return null;
  } catch {
    return null;
  }
}

export function CatalogPage() {
  const [session, setSession] = useState<AuthSession | null>(() =>
    loadStoredSession(),
  );
  const [page, setPage] = useState(0);
  const [sortDirection, setSortDirection] = useState<SortDirection>('ASC');
  const [catalog, setCatalog] = useState<PageResponse<Pizza> | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    if (!session) {
      return;
    }

    const activeToken = session.token;
    const controller = new AbortController();

    async function loadPizzas() {
      setLoading(true);
      setError(null);

      try {
        const data = await getAvailablePizzas({
          page,
          elements: PAGE_SIZE,
          sortBy: 'price',
          sortDirection,
          token: activeToken,
          signal: controller.signal,
        });
        setCatalog(data);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        const message =
          err instanceof Error && err.message
            ? err.message
            : 'No se pudo conectar con el servidor de Picsas. Verifica que el backend esté activo.';
        setError(message);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadPizzas();

    return () => {
      controller.abort();
    };
  }, [session, page, sortDirection, reloadTick]);

  const handleAuthenticated = (nextSession: AuthSession) => {
    try {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(nextSession));
    } catch {
      // Ignore storage quota errors and keep session in state.
    }
    setPage(0);
    setError(null);
    setSession(nextSession);
  };

  const handleLogout = () => {
    try {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }
    setSession(null);
    setCatalog(null);
    setError(null);
    setPage(0);
  };

  const handleSortDirectionChange = (nextDirection: SortDirection) => {
    if (nextDirection === sortDirection) {
      return;
    }
    setSortDirection(nextDirection);
    setPage(0);
  };

  const handlePageChange = (nextPage: number) => {
    if (nextPage === page || nextPage < 0) {
      return;
    }
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRetry = () => {
    setReloadTick((prev) => prev + 1);
  };

  const pizzas = catalog?.content ?? [];
  const totalElements = catalog?.totalElements ?? 0;
  const totalPages = catalog?.totalPages ?? 0;
  const currentPage = catalog?.number ?? page;
  const isFirst = catalog?.first ?? page === 0;
  const isLast = catalog?.last ?? true;

  return (
    <div className="app-shell">
      <Header username={session?.username} onLogout={handleLogout} />
      <main>
        <Hero />

        {!session ? (
          <AuthPanel onAuthenticated={handleAuthenticated} />
        ) : (
          <section className="catalog-section" aria-label="Catálogo de pizzas">
            <div className="container">
              <CatalogControls
                totalElements={totalElements}
                visibleCount={pizzas.length}
                sortDirection={sortDirection}
                disabled={loading}
                onSortDirectionChange={handleSortDirectionChange}
              />

              {loading && (
                <StatusMessage
                  variant="loading"
                  message="Cargando nuestras pizzas disponibles..."
                />
              )}

              {!loading && error && (
                <StatusMessage
                  variant="error"
                  message={error}
                  onRetry={handleRetry}
                />
              )}

              {!loading && !error && pizzas.length === 0 && (
                <StatusMessage
                  variant="empty"
                  message="En este momento no hay pizzas disponibles en el catálogo."
                />
              )}

              {!loading && !error && pizzas.length > 0 && (
                <>
                  <PizzaGrid pizzas={pizzas} />
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    first={isFirst}
                    last={isLast}
                    disabled={loading}
                    onPageChange={handlePageChange}
                  />
                </>
              )}
            </div>
          </section>
        )}
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <p>Picsas &copy; {new Date().getFullYear()} — Pizzería artesanal</p>
        </div>
      </footer>
    </div>
  );
}
