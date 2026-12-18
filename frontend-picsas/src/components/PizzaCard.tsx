import { useEffect, useState } from "react";
import { useCart } from "../context/CartContext";
import type { Pizza } from "../types/pizza";

interface PizzaCardProps {
  pizza: Pizza;
}

const priceFormatter = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
});

export function PizzaCard({ pizza }: PizzaCardProps) {
  const { addToCart, mutatingPizzaId, status } = useCart();
  const [addedFeedback, setAddedFeedback] = useState(false);

  const isVegetarian = Boolean(pizza.vegetarian);
  const isVegan = Boolean(pizza.vegan);
  const isAdding = mutatingPizzaId === pizza.idPizza;
  const isPendingPayment = status !== "CART";

  useEffect(() => {
    if (!addedFeedback) {
      return;
    }
    const timer = window.setTimeout(() => {
      setAddedFeedback(false);
    }, 2000);
    return () => {
      window.clearTimeout(timer);
    };
  }, [addedFeedback]);

  const handleAddClick = async () => {
    const added = await addToCart(pizza);
    if (added) {
      setAddedFeedback(true);
    }
  };

  return (
    <article className="pizza-card">
      <div className="pizza-visual" aria-hidden="true">
        <svg
          className="pizza-illustration"
          viewBox="0 0 240 150"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect width="240" height="150" rx="12" fill="#F5E9DA" />
          <circle cx="120" cy="75" r="54" fill="#D98A4E" />
          <circle cx="120" cy="75" r="45" fill="#C93F27" />
          <circle cx="120" cy="75" r="40" fill="#F6C978" />
          <circle cx="102" cy="60" r="7" fill="#B83B24" />
          <circle cx="138" cy="64" r="6.5" fill="#B83B24" />
          <circle cx="114" cy="92" r="7" fill="#B83B24" />
          <circle cx="139" cy="90" r="5.5" fill="#B83B24" />
          <ellipse
            cx="121"
            cy="74"
            rx="5"
            ry="3"
            transform="rotate(-25 121 74)"
            fill="#4B7F46"
          />
          <ellipse
            cx="97"
            cy="81"
            rx="5"
            ry="3"
            transform="rotate(20 97 81)"
            fill="#4B7F46"
          />
          <ellipse
            cx="127"
            cy="52"
            rx="4.5"
            ry="2.8"
            transform="rotate(15 127 52)"
            fill="#4B7F46"
          />
        </svg>

        {(isVegetarian || isVegan) && (
          <div className="pizza-badges">
            {isVegetarian && (
              <span className="badge badge-vegetarian">Vegetariana</span>
            )}
            {isVegan && <span className="badge badge-vegan">Vegana</span>}
          </div>
        )}
      </div>

      <div className="pizza-body">
        <div className="pizza-header">
          <h2 className="pizza-name">{pizza.name}</h2>
          <span className="pizza-price">
            {priceFormatter.format(pizza.price)}
          </span>
        </div>
        <p className="pizza-description">{pizza.description}</p>

        <div className="pizza-actions">
          <button
            type="button"
            className={`add-cart-btn${addedFeedback ? " is-added" : ""}`}
            disabled={isAdding || !pizza.available || isPendingPayment}
            onClick={() => {
              void handleAddClick();
            }}
          >
            {isPendingPayment
              ? "Pago pendiente"
              : isAdding
                ? "Agregando..."
                : addedFeedback
                  ? "¡Agregada al carrito!"
                  : "Agregar al carrito"}
          </button>
        </div>
      </div>
    </article>
  );
}
