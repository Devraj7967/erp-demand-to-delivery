import { Children } from 'react';
import { FiSearch, FiSliders } from 'react-icons/fi';

const FilterToolbar = ({
  searchValue,
  onSearchChange,
  onSearch,
  searchPlaceholder = 'Search records',
  children,
  action,
  summary
}) => {
  const activeFilterCount = Children.count(children);

  return (
    <div className="page-shell mb-6">
      <div className="relative z-[1] flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="section-kicker">Search and Filters</p>
            <h3 className="mt-2 text-xl font-extrabold tracking-tight text-slate-950">
              Refine Operational Data
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Narrow the current workspace with search terms, scoped filters, and quick actions.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="stat-pill">
              <FiSliders className="text-brand-700" />
              {activeFilterCount} active filter control{activeFilterCount === 1 ? '' : 's'}
            </span>
            {summary ? <span className="stat-pill">{summary}</span> : null}
          </div>
        </div>

        <div className="grid gap-4 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_auto] xl:items-end">
          <div className="min-w-0">
            <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
              Search Workspace
            </label>
            <div className="relative min-w-0">
              <FiSearch className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                className="field pl-11"
                placeholder={searchPlaceholder}
                value={searchValue}
                onChange={(event) => onSearchChange(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    onSearch();
                  }
                }}
              />
            </div>
          </div>

          <div className="flex flex-1 flex-col gap-3 md:flex-row md:flex-wrap">{children}</div>

          <div className="flex flex-wrap gap-3 xl:justify-end">
            <button type="button" className="btn-secondary min-w-[120px]" onClick={onSearch}>
              Search
            </button>
            {action}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FilterToolbar;
