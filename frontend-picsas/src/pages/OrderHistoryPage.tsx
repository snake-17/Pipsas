import { useCallback, useEffect, useState } from 'react';
import { OrderHistoryCard } from '../components/OrderHistoryCard';
import { StatusMessage } from '../components/StatusMessage';
import { useCart } from '../context/CartContext';
import { cancelPendingOrder, getCustomerOrders } from '../services/orderService';
import { mapOrderHistoryDto, type OrderHistory } from '../types/order';

interface OrderHistoryPageProps {
  onBackToCatalog: () => void;
}

export function OrderHistoryPage({ onBackToCatalog }: OrderHistoryPageProps) {
  const { session, openAuth } = useCart();
  const [orders, setOrders] = useState<OrderHistory[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cancellingOrderId, setCancellingOrderId] = useState<number | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const reload = useCallback(() => {
    setReloadTick((prev) => prev + 1);
  }, []);

  const handleCancel = useCallback(
    async (orderId: number) => {
      if (!session) return;
      setCancellingOrderId(orderId);
      setError(null);
      try {
        await cancelPendingOrder(orderId, session.token);
        reload();
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : 'No se pudo cancelar el pedido.';
        setError(message);
        reload();
      } finally {
        setCancellingOrderId(null);
      }
    },
    [session, reload],
  );

  useEffect(() => {
    if (!session) {
      setOrders(null);
      setError(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    getCustomerOrders(session.token)
      .then((dtos) => {
        if (cancelled) return;
        const mapped = dtos
          .map(mapOrderHistoryDto)
          .sort((a, b) => b.idOrder - a.idOrder);
        setOrders(mapped);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const message =
          err instanceof Error
            ? err.message
            : 'No se pudo recuperar tu historial de pedidos.';
        setError(message);
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [session?.token, reloadTick]);

  return (
    <section className="order-history-section">
      <div className="container">
        <div className="order-history-header">
          <h1 className="order-history-title">Mis pedidos</h1>
          <button
            type="button"
            className="back-catalog-btn"
            onClick={onBackToCatalog}
          >
            ← Volver al catálogo
          </button>
        </div>

        {!session ? (
          <div className="status-box">
            <p className="status-text">
              Inicia sesión para ver tu historial de pedidos.
            </p>
            <button
              type="button"
              className="retry-btn"
              onClick={() => openAuth('Inicia sesión para ver tus pedidos.')}
            >
              Iniciar sesión
            </button>
          </div>
        ) : loading ? (
          <StatusMessage
            variant="loading"
            message="Cargando tu historial..."
          />
        ) : error ? (
          <StatusMessage variant="error" message={error} onRetry={reload} />
        ) : orders && orders.length === 0 ? (
          <div className="status-box">
            <p className="status-text">Aún no tienes pedidos registrados.</p>
            <button
              type="button"
              className="retry-btn"
              onClick={onBackToCatalog}
            >
              Ir al catálogo
            </button>
          </div>
        ) : orders ? (
          <div className="order-history-list">
            {orders.map((order) => (
              <OrderHistoryCard
                key={order.idOrder}
                order={order}
                isCancelling={cancellingOrderId === order.idOrder}
                onCancel={handleCancel}
              />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
