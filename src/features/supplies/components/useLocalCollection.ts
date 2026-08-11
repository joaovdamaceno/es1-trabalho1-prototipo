import { useMemo, useState } from 'react';
import type { SortOption } from './SuppliesCollection';
import { normalizeSearchText } from './suppliesFormatting';

interface UseLocalCollectionOptions<T> {
  items: T[];
  getSearchText: (item: T) => string;
  sortOptions: SortOption<T>[];
  pageSize?: number;
}

export function useLocalCollection<T>({
  items,
  getSearchText,
  sortOptions,
  pageSize = 8,
}: UseLocalCollectionOptions<T>) {
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState(sortOptions[0]?.value ?? '');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [requestedPage, setRequestedPage] = useState(1);

  const filteredAndSortedItems = useMemo(() => {
    const normalizedSearch = normalizeSearchText(search);
    const selectedSort = sortOptions.find((option) => option.value === sortKey);
    const result = items.filter((item) =>
      normalizeSearchText(getSearchText(item)).includes(normalizedSearch),
    );

    if (!selectedSort) return result;

    return [...result].sort((left, right) => {
      const comparison = selectedSort.compare(left, right);
      return sortDirection === 'asc' ? comparison : -comparison;
    });
  }, [getSearchText, items, search, sortDirection, sortKey, sortOptions]);

  const totalItems = filteredAndSortedItems.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const page = Math.min(requestedPage, totalPages);
  const firstItemIndex = (page - 1) * pageSize;

  return {
    search,
    setSearch: (value: string) => {
      setSearch(value);
      setRequestedPage(1);
    },
    sortKey,
    setSortKey: (value: string) => {
      setSortKey(value);
      setRequestedPage(1);
    },
    sortDirection,
    setSortDirection: (value: 'asc' | 'desc') => {
      setSortDirection(value);
      setRequestedPage(1);
    },
    page,
    setPage: setRequestedPage,
    pageItems: filteredAndSortedItems.slice(firstItemIndex, firstItemIndex + pageSize),
    totalItems,
    totalPages,
    firstItemNumber: totalItems === 0 ? 0 : firstItemIndex + 1,
    lastItemNumber: Math.min(firstItemIndex + pageSize, totalItems),
  };
}
