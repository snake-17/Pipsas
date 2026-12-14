import { useEffect, useState } from 'react';
import { CatalogControls } from '../components/CatalogControls';
import { Hero } from '../components/Hero';
import { Pagination } from '../components/Pagination';
import { PizzaGrid } from '../components/PizzaGrid';
import { StatusMessage } from '../components/StatusMessage';
import { useCart } from '../context/CartContext';
import { getAvailablePizzas } from '../services/pizzaService';
import type { PageResponse, Pizza, SortDirection } from '../types/pizza';

const PAGE_SIZE = 8;

export function CatalogPage() {
  const { session, cartError, clearCartError } = useCart();
  const [page, setPage] = useState(0);
  const [sortDirection, setSortDirection] = useState<SortDirection>('ASC');
  const [catalog, setCatalog] = useState<PageResponse<Pizza> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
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
          token: session?.token,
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
  }, [session?.token, page, sortDirection, reloadTick]);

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
    <>
      <Hero />

      <section className="catalog-section" aria-label="Catálogo de pizzas">
        <div className="container">
          {cartError && (
            <div className="inline-alert" role="alert">
              <span>{cartError}</span>
              <button
                type="button"
                className="inline-alert-close"
                onClick={clearCartError}
                aria-label="Cerrar aviso"
              >
                ✕
              </button>
            </div>
          )}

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
    </>
  );
}
