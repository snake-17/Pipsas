interface PaginationProps {
  currentPage: number;
  totalPages: number;
  first: boolean;
  last: boolean;
  disabled: boolean;
  onPageChange: (page: number) => void;
}

export function Pagination({
  currentPage,
  totalPages,
  first,
  last,
  disabled,
  onPageChange,
}: PaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  const pageNumbers = Array.from({ length: totalPages }, (_, index) => index);

  return (
    <nav className="pagination" aria-label="Paginación del catálogo">
      <button
        type="button"
        className="page-btn"
        disabled={disabled || first}
        onClick={() => onPageChange(currentPage - 1)}
      >
        Anterior
      </button>

      <div className="page-numbers">
        {pageNumbers.map((pageIndex) => {
          const isActive = pageIndex === currentPage;
          return (
            <button
              key={pageIndex}
              type="button"
              className={`page-btn page-number${isActive ? ' is-active' : ''}`}
              disabled={disabled || isActive}
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onPageChange(pageIndex)}
            >
              {pageIndex + 1}
            </button>
          );
        })}
      </div>

      <span className="page-indicator">
        Página {currentPage + 1} de {totalPages}
      </span>

      <button
        type="button"
        className="page-btn"
        disabled={disabled || last}
        onClick={() => onPageChange(currentPage + 1)}
      >
        Siguiente
      </button>
    </nav>
  );
}
