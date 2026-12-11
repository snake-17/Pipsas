import type { Pizza } from '../types/pizza';
import { PizzaCard } from './PizzaCard';

interface PizzaGridProps {
  pizzas: Pizza[];
}

export function PizzaGrid({ pizzas }: PizzaGridProps) {
  return (
    <div className="pizza-grid">
      {pizzas.map((pizza) => (
        <PizzaCard key={pizza.idPizza} pizza={pizza} />
      ))}
    </div>
  );
}
