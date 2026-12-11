import type { SortDirection } from '../types/pizza';

interface CatalogControlsProps {
  totalElements: number;
  visibleCount: number;
  sortDirection: SortDirection;
  disabled: boolean;
  onSortDirectionChange: (direction: SortDirection) => void;
}

export function CatalogControls({
  totalElements,
  visibleCount,
  sortDirection,
  disabled,
  onSortDirectionChange,
}: CatalogControlsProps) {
  return (
    <div className="catalog-controls">
      <p className="catalog-summary">
        {totalElements > 0
          ? `Mostrando ${visibleCount} de ${totalElements} ${
              totalElements === 1 ? 'pizza disponible' : 'pizzas disponibles'
            }`
          : 'Catálogo de pizzas disponibles'}
      </p>

      <div className="sort-control">
        <label htmlFor="price-sort" className="sort-label">
          Ordenar por precio:
        </label>
        <select
          id="price-sort"
          className="sort-select"
          value={sortDirection}
          disabled={disabled}
          onChange={(event) =>
            onSortDirectionChange(event.target.value as SortDirection)
          }
        >
          <option value="ASC">Menor a mayor</option>
          <option value="DESC">Mayor a menor</option>
        </select>
      </div>
    </div>
  );
}
