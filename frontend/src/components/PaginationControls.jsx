const PaginationControls = ({ pagination, onPageChange }) => {
  if (!pagination) {
    return null;
  }

  const {
    page = 1,
    totalPages = 1,
    total = 0,
    hasNextPage = false,
    hasPreviousPage = false
  } = pagination;

  return (
    <div className="panel-surface mt-4 flex flex-col gap-4 px-4 py-4 text-sm text-slate-600 md:flex-row md:items-center md:justify-between">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.24em] text-slate-400">Server Pagination</p>
        <p className="mt-2">
          Showing page <span className="font-bold text-slate-950">{page}</span> of{' '}
          <span className="font-semibold text-slate-900">{totalPages}</span> with{' '}
          <span className="font-semibold text-slate-900">{total}</span> total records
        </p>
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          className="btn-secondary px-3 py-2"
          disabled={!hasPreviousPage}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </button>
        <button
          type="button"
          className="btn-secondary px-3 py-2"
          disabled={!hasNextPage}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default PaginationControls;
