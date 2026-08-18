import {
  AlertCircle,
  ArrowDownAZ,
  ArrowUpAZ,
  ChevronLeft,
  ChevronRight,
  Inbox,
  RefreshCw,
  Search,
} from 'lucide-react';

export interface SortOption<T> {
  value: string;
  label: string;
  compare: (left: T, right: T) => number;
}

interface CollectionToolbarProps<T> {
  search: string;
  onSearchChange: (value: string) => void;
  searchLabel: string;
  searchPlaceholder: string;
  sortKey: string;
  onSortKeyChange: (value: string) => void;
  sortDirection: 'asc' | 'desc';
  onSortDirectionChange: (value: 'asc' | 'desc') => void;
  sortOptions: SortOption<T>[];
}

export function CollectionToolbar<T>({
  search,
  onSearchChange,
  searchLabel,
  searchPlaceholder,
  sortKey,
  onSortKeyChange,
  sortDirection,
  onSortDirectionChange,
  sortOptions,
}: CollectionToolbarProps<T>) {
  const searchId = `supplies-search-${searchLabel.toLowerCase().replace(/\s+/g, '-')}`;
  const sortId = `supplies-sort-${searchLabel.toLowerCase().replace(/\s+/g, '-')}`;

  return (
    <div className="grid gap-3 rounded-xl border border-border bg-card p-3 xl:grid-cols-[minmax(0,1fr)_minmax(12rem,auto)_auto] xl:items-end">
      <div>
        <label htmlFor={searchId} className="mb-1.5 block text-sm font-medium text-foreground">
          {searchLabel}
        </label>
        <div className="relative">
          <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            id={searchId}
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={searchPlaceholder}
            className="min-h-10 w-full rounded-lg border border-border bg-input-background py-2 pl-9 pr-3 text-sm text-foreground outline-none transition-shadow placeholder:text-muted-foreground focus:ring-2 focus:ring-ring"
          />
        </div>
      </div>

      <div>
        <label htmlFor={sortId} className="mb-1.5 block text-sm font-medium text-foreground">
          Ordenar por
        </label>
        <select
          id={sortId}
          value={sortKey}
          onChange={(event) => onSortKeyChange(event.target.value)}
          className="min-h-10 w-full rounded-lg border border-border bg-input-background px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring"
        >
          {sortOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <button
        type="button"
        aria-label={sortDirection === 'asc' ? 'Ordenação crescente; alterar para decrescente' : 'Ordenação decrescente; alterar para crescente'}
        title={sortDirection === 'asc' ? 'Crescente' : 'Decrescente'}
        onClick={() => onSortDirectionChange(sortDirection === 'asc' ? 'desc' : 'asc')}
        className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {sortDirection === 'asc' ? (
          <ArrowDownAZ aria-hidden="true" className="h-4 w-4" />
        ) : (
          <ArrowUpAZ aria-hidden="true" className="h-4 w-4" />
        )}
        <span className="xl:hidden">{sortDirection === 'asc' ? 'Crescente' : 'Decrescente'}</span>
      </button>
    </div>
  );
}

interface CollectionPaginationProps {
  page: number;
  totalPages: number;
  totalItems: number;
  firstItemNumber: number;
  lastItemNumber: number;
  onPageChange: (page: number) => void;
}

export function CollectionPagination({
  page,
  totalPages,
  totalItems,
  firstItemNumber,
  lastItemNumber,
  onPageChange,
}: CollectionPaginationProps) {
  if (totalItems === 0) return null;

  return (
    <nav aria-label="Paginação da lista" className="flex flex-col gap-3 rounded-xl border border-border bg-card px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-muted-foreground" aria-live="polite">
        Mostrando {firstItemNumber}–{lastItemNumber} de {totalItems}
      </p>
      <div className="flex items-center justify-between gap-2 sm:justify-end">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-sm font-medium text-foreground hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ChevronLeft aria-hidden="true" className="h-4 w-4" />
          Anterior
        </button>
        <span className="min-w-20 text-center text-sm text-muted-foreground">
          {page} de {totalPages}
        </span>
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-sm font-medium text-foreground hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
        >
          Próxima
          <ChevronRight aria-hidden="true" className="h-4 w-4" />
        </button>
      </div>
    </nav>
  );
}

export function CollectionLoading({ label }: { label: string }) {
  return (
    <div role="status" aria-live="polite" aria-busy="true" className="space-y-3 rounded-xl border border-border bg-card p-4">
      <span className="sr-only">Carregando {label}</span>
      {[0, 1, 2, 3].map((item) => (
        <div key={item} aria-hidden="true" className="h-14 animate-pulse rounded-lg bg-secondary" />
      ))}
    </div>
  );
}

interface CollectionErrorProps {
  message: string;
  onRetry: () => void;
}

export function CollectionError({ message, onRetry }: CollectionErrorProps) {
  return (
    <div role="alert" className="flex flex-col items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <AlertCircle aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
        <div>
          <p className="font-semibold text-destructive">Não foi possível carregar os dados</p>
          <p className="mt-1 text-sm text-foreground">{message}</p>
        </div>
      </div>
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-destructive/30 bg-card px-4 py-2 text-sm font-semibold text-destructive hover:bg-destructive/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <RefreshCw aria-hidden="true" className="h-4 w-4" />
        Tentar novamente
      </button>
    </div>
  );
}

interface CollectionEmptyProps {
  title: string;
  description: string;
}

export function CollectionEmpty({ title, description }: CollectionEmptyProps) {
  return (
    <div role="status" className="rounded-xl border border-dashed border-border bg-card px-5 py-12 text-center">
      <Inbox aria-hidden="true" className="mx-auto h-10 w-10 text-muted-foreground" />
      <p className="mt-3 font-semibold text-foreground">{title}</p>
      <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">{description}</p>
    </div>
  );
}
