import { useMemo, useState } from 'react';
import {
  FiArrowDown,
  FiArrowUp,
  FiChevronsDown,
  FiDatabase,
  FiDownload,
  FiSearch
} from 'react-icons/fi';

const pageSizeOptions = [10, 20, 50];

const normalizeValue = (value) => {
  if (value == null) {
    return '';
  }

  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }

  return JSON.stringify(value);
};

const defaultSortDirection = (value) => (typeof value === 'number' ? 'desc' : 'asc');

const DataTable = ({
  columns,
  rows,
  emptyMessage = 'No records found.',
  title = 'Operational dataset',
  description = 'Filter, sort, export, and scan records from a single enterprise table.',
  searchable = true,
  exportable = true,
  internalPagination = true
}) => {
  const [query, setQuery] = useState('');
  const [sortState, setSortState] = useState({ key: '', direction: 'asc' });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(pageSizeOptions[0]);

  const filteredRows = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    if (!normalizedQuery) {
      return rows;
    }

    return rows.filter((row) =>
      columns.some((column) => {
        const candidate = column.searchValue ? column.searchValue(row) : row[column.key];
        return normalizeValue(candidate).toLowerCase().includes(normalizedQuery);
      })
    );
  }, [columns, query, rows]);

  const sortedRows = useMemo(() => {
    if (!sortState.key) {
      return filteredRows;
    }

    const activeColumn = columns.find((column) => column.key === sortState.key);

    if (!activeColumn) {
      return filteredRows;
    }

    const directionMultiplier = sortState.direction === 'asc' ? 1 : -1;

    return [...filteredRows].sort((leftRow, rightRow) => {
      const leftValue = activeColumn.sortValue
        ? activeColumn.sortValue(leftRow)
        : leftRow[activeColumn.key];
      const rightValue = activeColumn.sortValue
        ? activeColumn.sortValue(rightRow)
        : rightRow[activeColumn.key];

      if (typeof leftValue === 'number' && typeof rightValue === 'number') {
        return (leftValue - rightValue) * directionMultiplier;
      }

      return normalizeValue(leftValue).localeCompare(normalizeValue(rightValue)) * directionMultiplier;
    });
  }, [columns, filteredRows, sortState]);

  const paginatedRows = useMemo(() => {
    if (!internalPagination) {
      return sortedRows;
    }

    const startIndex = (page - 1) * pageSize;
    return sortedRows.slice(startIndex, startIndex + pageSize);
  }, [internalPagination, page, pageSize, sortedRows]);

  const totalPages = internalPagination ? Math.max(1, Math.ceil(sortedRows.length / pageSize)) : 1;

  const handleSort = (column) => {
    if (column.sortable === false || column.key === 'actions') {
      return;
    }

    const sampleRow = rows[0];
    const sampleValue = sampleRow
      ? column.sortValue
        ? column.sortValue(sampleRow)
        : sampleRow[column.key]
      : '';

    setSortState((current) => {
      if (current.key !== column.key) {
        return {
          key: column.key,
          direction: defaultSortDirection(sampleValue)
        };
      }

      if (current.direction === 'asc') {
        return { key: column.key, direction: 'desc' };
      }

      return { key: '', direction: 'asc' };
    });
  };

  const exportCsv = () => {
    const exportableColumns = columns.filter((column) => column.exportable !== false && column.key !== 'actions');
    const headerRow = exportableColumns.map((column) => column.header).join(',');
    const dataRows = sortedRows.map((row) =>
      exportableColumns
        .map((column) => {
          const rawValue = column.exportValue
            ? column.exportValue(row)
            : column.searchValue
              ? column.searchValue(row)
              : row[column.key];
          const escapedValue = normalizeValue(rawValue).replace(/"/g, '""');
          return `"${escapedValue}"`;
        })
        .join(',')
    );

    const csvContent = [headerRow, ...dataRows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'erp-export.csv');
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="panel-surface overflow-hidden">
      <div className="relative border-b border-slate-200/80 px-4 py-4 sm:px-5">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <p className="section-kicker">Data Grid</p>
            <h3 className="mt-2 text-xl font-extrabold tracking-tight text-slate-950">{title}</h3>
            <p className="mt-2 text-sm font-medium text-slate-600">{description}</p>
          </div>

          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            {searchable ? (
              <div className="relative min-w-[240px]">
                <FiSearch className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  className="field py-2.5 pl-10"
                  placeholder="Search visible records"
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setPage(1);
                  }}
                />
              </div>
            ) : null}

            {exportable ? (
              <button type="button" className="btn-secondary" onClick={exportCsv}>
                <FiDownload />
                Export
              </button>
            ) : null}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <span className="stat-pill">
            {sortedRows.length} visible record{sortedRows.length === 1 ? '' : 's'}
          </span>
          <span className="stat-pill">Sticky header enabled</span>
          {internalPagination ? <span className="stat-pill">Client pagination</span> : null}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full border-separate border-spacing-0">
          <thead className="sticky top-0 z-[1] bg-slate-50/95 backdrop-blur-sm">
            <tr>
              {columns.map((column) => {
                const isSorted = sortState.key === column.key;

                return (
                  <th
                    key={column.key}
                    className="border-b border-slate-200/80 px-4 py-4 text-left text-[11px] font-bold uppercase tracking-[0.24em] text-slate-600 sm:px-5"
                  >
                    <button
                      type="button"
                      onClick={() => handleSort(column)}
                      className={`inline-flex items-center gap-2 ${column.sortable === false || column.key === 'actions' ? 'cursor-default' : 'transition hover:text-slate-900'}`}
                    >
                      <span>{column.header}</span>
                      {column.sortable === false || column.key === 'actions' ? null : isSorted ? (
                        sortState.direction === 'asc' ? (
                          <FiArrowUp />
                        ) : (
                          <FiArrowDown />
                        )
                      ) : (
                        <FiChevronsDown className="text-slate-300" />
                      )}
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="bg-white/80">
            {paginatedRows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-14 text-center sm:px-5">
                  <div className="flex flex-col items-center justify-center gap-3 text-center">
                    <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-4 text-slate-400">
                      <FiDatabase className="text-xl" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800">{emptyMessage}</p>
                      <p className="mt-1 text-sm font-medium text-slate-600">
                        Adjust search terms or filters to surface a matching operational record.
                      </p>
                    </div>
                  </div>
                </td>
              </tr>
            ) : (
              paginatedRows.map((row, index) => (
                <tr
                  key={row._id || row.id || index}
                  className={`transition hover:bg-brand-50/30 ${
                    index % 2 === 0 ? 'bg-white/70' : 'bg-slate-50/70'
                  }`}
                >
                  {columns.map((column) => (
                    <td key={column.key} className="border-b border-slate-100/80 px-4 py-4 align-top text-sm font-medium text-slate-700 sm:px-5">
                      {column.render ? column.render(row) : row[column.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {internalPagination ? (
        <div className="flex flex-col gap-3 border-t border-slate-200/80 px-4 py-4 text-sm text-slate-600 md:flex-row md:items-center md:justify-between sm:px-5">
          <div>
            Showing page <span className="font-bold text-slate-950">{page}</span> of{' '}
            <span className="font-semibold text-slate-900">{totalPages}</span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <select
              className="field w-auto min-w-[110px] py-2.5"
              value={pageSize}
              onChange={(event) => {
                setPageSize(Number(event.target.value));
                setPage(1);
              }}
            >
              {pageSizeOptions.map((option) => (
                <option key={option} value={option}>
                  {option} / page
                </option>
              ))}
            </select>
            <div className="flex gap-2">
              <button
                type="button"
                className="btn-secondary px-3 py-2"
                disabled={page === 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
              >
                Previous
              </button>
              <button
                type="button"
                className="btn-secondary px-3 py-2"
                disabled={page === totalPages}
                onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default DataTable;
