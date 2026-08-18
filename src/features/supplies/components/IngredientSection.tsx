import { Boxes, Scale } from 'lucide-react';
import type { IngredientType } from '../types';
import { IngredientTypeFormDialog } from './IngredientTypeFormDialog';
import {
  CollectionEmpty,
  CollectionError,
  CollectionLoading,
  CollectionPagination,
  CollectionToolbar,
  type SortOption,
} from './SuppliesCollection';
import { formatQuantity, getErrorMessage } from './suppliesFormatting';
import { useIngredientTypesQuery } from './suppliesQueries';
import { useLocalCollection } from './useLocalCollection';

const compareText = (left: string, right: string) =>
  left.localeCompare(right, 'pt-BR', { sensitivity: 'base', numeric: true });

const compareStock = (left: number | null, right: number | null) => {
  if (left === null) return right === null ? 0 : 1;
  if (right === null) return -1;
  return left - right;
};

const ingredientTypeSortOptions: SortOption<IngredientType>[] = [
  { value: 'name', label: 'Nome', compare: (left, right) => compareText(left.name, right.name) },
  {
    value: 'stock',
    label: 'Quantidade em estoque',
    compare: (left, right) => compareStock(left.stockQuantity, right.stockQuantity),
  },
  {
    value: 'unit',
    label: 'Unidade de medida',
    compare: (left, right) => compareText(left.unitOfMeasure.name, right.unitOfMeasure.name),
  },
  { value: 'id', label: 'Código', compare: (left, right) => left.id - right.id },
];

const getIngredientTypeSearchText = (ingredientType: IngredientType) =>
  `${ingredientType.name} ${ingredientType.id} ${ingredientType.unitOfMeasure.name} ${ingredientType.unitOfMeasure.abbreviation}`;

const formatStock = (ingredientType: IngredientType) => {
  if (ingredientType.stockQuantity === null) return 'Não informado';

  const abbreviation = ingredientType.unitOfMeasure.abbreviation.trim();
  return `${formatQuantity(ingredientType.stockQuantity)}${abbreviation ? ` ${abbreviation}` : ''}`;
};

export function IngredientSection() {
  const query = useIngredientTypesQuery();
  const ingredientTypes = query.data ?? [];
  const collection = useLocalCollection({
    items: ingredientTypes,
    getSearchText: getIngredientTypeSearchText,
    sortOptions: ingredientTypeSortOptions,
  });

  return (
    <section aria-labelledby="ingredient-types-section-title" className="space-y-4">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <h2 id="ingredient-types-section-title" className="text-xl font-semibold text-foreground">
            Tipos de ingrediente
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Consulte os tipos usados pela padaria e acompanhe o estoque na unidade cadastrada.
          </p>
        </div>
        <IngredientTypeFormDialog />
      </div>

      {query.isLoading ? (
        <CollectionLoading label="tipos de ingrediente" />
      ) : query.isError ? (
        <CollectionError
          message={getErrorMessage(query.error)}
          onRetry={() => void query.refetch()}
        />
      ) : ingredientTypes.length === 0 ? (
        <CollectionEmpty
          title="Nenhum tipo de ingrediente cadastrado"
          description="Use “Novo tipo de ingrediente” para criar o primeiro cadastro."
        />
      ) : (
        <>
          <CollectionToolbar
            search={collection.search}
            onSearchChange={collection.setSearch}
            searchLabel="Buscar tipos de ingrediente"
            searchPlaceholder="Nome, código ou unidade"
            sortKey={collection.sortKey}
            onSortKeyChange={collection.setSortKey}
            sortDirection={collection.sortDirection}
            onSortDirectionChange={collection.setSortDirection}
            sortOptions={ingredientTypeSortOptions}
          />

          {collection.totalItems === 0 ? (
            <CollectionEmpty
              title="Nenhum tipo de ingrediente encontrado"
              description="Revise o termo de busca ou limpe o filtro para ver todos os registros."
            />
          ) : (
            <>
              <ul className="space-y-3 xl:hidden" aria-label="Tipos de ingrediente encontrados">
                {collection.pageItems.map((ingredientType) => (
                  <li
                    key={ingredientType.id}
                    className="rounded-xl border border-border bg-card p-4 shadow-sm"
                  >
                    <div className="flex items-start gap-3">
                      <span className="rounded-lg bg-primary/10 p-2 text-primary">
                        <Boxes aria-hidden="true" className="h-5 w-5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="break-words font-semibold text-foreground">
                          {ingredientType.name}
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                          Código #{ingredientType.id}
                        </p>
                      </div>
                    </div>
                    <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-3 text-sm">
                      <div>
                        <dt className="text-xs text-muted-foreground">Estoque atual</dt>
                        <dd className="mt-1 font-semibold text-primary">
                          {formatStock(ingredientType)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-muted-foreground">Unidade</dt>
                        <dd className="mt-1 break-words font-medium text-foreground">
                          {ingredientType.unitOfMeasure.name}
                        </dd>
                      </div>
                    </dl>
                  </li>
                ))}
              </ul>

              <div className="hidden overflow-hidden rounded-xl border border-border bg-card xl:block">
                <table className="w-full text-sm">
                  <caption className="sr-only">Tipos de ingrediente encontrados</caption>
                  <thead className="bg-secondary">
                    <tr>
                      <th scope="col" className="w-28 px-5 py-3 text-left font-semibold text-foreground">
                        Código
                      </th>
                      <th scope="col" className="px-5 py-3 text-left font-semibold text-foreground">
                        Tipo de ingrediente
                      </th>
                      <th scope="col" className="px-5 py-3 text-left font-semibold text-foreground">
                        Unidade
                      </th>
                      <th scope="col" className="px-5 py-3 text-right font-semibold text-foreground">
                        Estoque
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {collection.pageItems.map((ingredientType) => (
                      <tr key={ingredientType.id} className="hover:bg-secondary/50">
                        <td className="px-5 py-4 text-muted-foreground">#{ingredientType.id}</td>
                        <td className="px-5 py-4 font-medium text-foreground">
                          {ingredientType.name}
                        </td>
                        <td className="px-5 py-4 text-muted-foreground">
                          <span className="inline-flex items-center gap-2">
                            <Scale aria-hidden="true" className="h-4 w-4" />
                            {ingredientType.unitOfMeasure.name}
                            {ingredientType.unitOfMeasure.abbreviation && (
                              <span className="font-medium text-foreground">
                                ({ingredientType.unitOfMeasure.abbreviation})
                              </span>
                            )}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-right font-semibold text-primary">
                          {formatStock(ingredientType)}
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
