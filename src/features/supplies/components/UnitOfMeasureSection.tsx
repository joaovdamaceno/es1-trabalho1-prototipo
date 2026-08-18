import { Ruler } from 'lucide-react';
import type { UnitOfMeasure } from '../types';
import {
  CollectionEmpty,
  CollectionError,
  CollectionLoading,
  CollectionPagination,
  CollectionToolbar,
  type SortOption,
} from './SuppliesCollection';
import { UnitOfMeasureFormDialog } from './UnitOfMeasureFormDialog';
import { getErrorMessage } from './suppliesFormatting';
import { useUnitsOfMeasureQuery } from './suppliesQueries';
import { useLocalCollection } from './useLocalCollection';

const compareText = (left: string, right: string) =>
  left.localeCompare(right, 'pt-BR', { sensitivity: 'base', numeric: true });

const unitOfMeasureSortOptions: SortOption<UnitOfMeasure>[] = [
  { value: 'name', label: 'Nome', compare: (left, right) => compareText(left.name, right.name) },
  {
    value: 'abbreviation',
    label: 'Sigla',
    compare: (left, right) => compareText(left.abbreviation, right.abbreviation),
  },
  { value: 'id', label: 'Código', compare: (left, right) => left.id - right.id },
];

const getUnitOfMeasureSearchText = (unit: UnitOfMeasure) =>
  `${unit.name} ${unit.abbreviation} ${unit.id}`;

export function UnitOfMeasureSection() {
  const query = useUnitsOfMeasureQuery();
  const units = query.data ?? [];
  const collection = useLocalCollection({
    items: units,
    getSearchText: getUnitOfMeasureSearchText,
    sortOptions: unitOfMeasureSortOptions,
  });

  return (
    <section aria-labelledby="units-of-measure-section-title" className="space-y-4">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <h2
            id="units-of-measure-section-title"
            className="text-xl font-semibold text-foreground"
          >
            Unidades de medida
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Consulte e cadastre as unidades usadas no estoque e nas receitas da padaria.
          </p>
        </div>
        <UnitOfMeasureFormDialog />
      </div>

      {query.isLoading ? (
        <CollectionLoading label="unidades de medida" />
      ) : query.isError ? (
        <CollectionError
          message={getErrorMessage(query.error)}
          onRetry={() => void query.refetch()}
        />
      ) : units.length === 0 ? (
        <CollectionEmpty
          title="Nenhuma unidade de medida cadastrada"
          description="Use “Nova unidade de medida” para criar o primeiro cadastro."
        />
      ) : (
        <>
          <CollectionToolbar
            search={collection.search}
            onSearchChange={collection.setSearch}
            searchLabel="Buscar unidades de medida"
            searchPlaceholder="Nome, sigla ou código"
            sortKey={collection.sortKey}
            onSortKeyChange={collection.setSortKey}
            sortDirection={collection.sortDirection}
            onSortDirectionChange={collection.setSortDirection}
            sortOptions={unitOfMeasureSortOptions}
          />

          {collection.totalItems === 0 ? (
            <CollectionEmpty
              title="Nenhuma unidade de medida encontrada"
              description="Revise o termo de busca ou limpe o filtro para ver todos os registros."
            />
          ) : (
            <>
              <ul className="space-y-3 xl:hidden" aria-label="Unidades de medida encontradas">
                {collection.pageItems.map((unit) => (
                  <li
                    key={unit.id}
                    className="rounded-xl border border-border bg-card p-4 shadow-sm"
                  >
                    <div className="flex items-start gap-3">
                      <span className="rounded-lg bg-primary/10 p-2 text-primary">
                        <Ruler aria-hidden="true" className="h-5 w-5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="break-words font-semibold text-foreground">{unit.name}</p>
                        <p className="mt-1 text-sm text-muted-foreground">Código #{unit.id}</p>
                      </div>
                      <span className="rounded-md bg-secondary px-2.5 py-1 text-sm font-semibold text-primary">
                        {unit.abbreviation}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="hidden overflow-hidden rounded-xl border border-border bg-card xl:block">
                <table className="w-full text-sm">
                  <caption className="sr-only">Unidades de medida encontradas</caption>
                  <thead className="bg-secondary">
                    <tr>
                      <th
                        scope="col"
                        className="w-28 px-5 py-3 text-left font-semibold text-foreground"
                      >
                        Código
                      </th>
                      <th
                        scope="col"
                        className="px-5 py-3 text-left font-semibold text-foreground"
                      >
                        Unidade de medida
                      </th>
                      <th
                        scope="col"
                        className="w-40 px-5 py-3 text-left font-semibold text-foreground"
                      >
                        Sigla
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {collection.pageItems.map((unit) => (
                      <tr key={unit.id} className="hover:bg-secondary/50">
                        <td className="px-5 py-4 text-muted-foreground">#{unit.id}</td>
                        <td className="px-5 py-4 font-medium text-foreground">{unit.name}</td>
                        <td className="px-5 py-4 font-semibold text-primary">
                          {unit.abbreviation}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          <CollectionPagination
            page={collection.page}
            totalPages={collection.totalPages}
            totalItems={collection.totalItems}
            firstItemNumber={collection.firstItemNumber}
            lastItemNumber={collection.lastItemNumber}
            onPageChange={collection.setPage}
          />
        </>
      )}
    </section>
  );
}
