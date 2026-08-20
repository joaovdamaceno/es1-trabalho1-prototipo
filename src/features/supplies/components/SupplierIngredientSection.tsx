import { PackageCheck } from 'lucide-react';
import type { Ingredient } from '../types';
import { IngredientFormDialog } from './IngredientFormDialog';
import {
  CollectionEmpty,
  CollectionError,
  CollectionLoading,
  CollectionPagination,
  CollectionToolbar,
  type SortOption,
} from './SuppliesCollection';
import { getErrorMessage } from './suppliesFormatting';
import { useIngredientsQuery } from './suppliesQueries';
import { useLocalCollection } from './useLocalCollection';

const compareText = (left: string, right: string) =>
    left.localeCompare(right, 'pt-BR', { sensitivity: 'base', numeric: true });

const formatCurrency = (value: number) =>
    new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);

const ingredientSortOptions: SortOption<Ingredient>[] = [
  { value: 'name', label: 'Nome comercial', compare: (left, right) => compareText(left.name, right.name) },
  {
    value: 'supplier',
    label: 'Fornecedor',
    compare: (left, right) => compareText(left.supplier.name, right.supplier.name),
  },
  {
    value: 'type',
    label: 'Tipo de ingrediente',
    compare: (left, right) => compareText(left.ingredientType.name, right.ingredientType.name),
  },
  {
    value: 'referencePrice',
    label: 'Preço de referência',
    compare: (left, right) => left.referencePrice - right.referencePrice,
  },
  { value: 'id', label: 'Código', compare: (left, right) => left.id - right.id },
];

const getIngredientSearchText = (ingredient: Ingredient) =>
    `${ingredient.name} ${ingredient.id} ${ingredient.supplier.name} ${ingredient.supplier.cnpj} ${ingredient.ingredientType.name} ${ingredient.referencePrice}`;

export function SupplierIngredientSection() {
  const query = useIngredientsQuery();
  const ingredients = query.data ?? [];
  const collection = useLocalCollection({
    items: ingredients,
    getSearchText: getIngredientSearchText,
    sortOptions: ingredientSortOptions,
    pageSize: 6,
  });

  return (
      <section aria-labelledby="supplier-ingredients-section-title" className="space-y-4">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-start xl:justify-between">
          <div>
            <h2
                id="supplier-ingredients-section-title"
                className="text-xl font-semibold text-foreground"
            >
              Ingredientes por fornecedor
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Consulte os nomes comerciais, preços de referência e seus vínculos com fornecedor e tipo de ingrediente.
            </p>
          </div>
          <IngredientFormDialog />
        </div>

        {query.isLoading ? (
            <CollectionLoading label="ingredientes por fornecedor" />
        ) : query.isError ? (
            <CollectionError
                message={getErrorMessage(query.error)}
                onRetry={() => void query.refetch()}
            />
        ) : ingredients.length === 0 ? (
            <CollectionEmpty
                title="Nenhum ingrediente comercial cadastrado"
                description="Use “Novo ingrediente” para criar o primeiro vínculo com um fornecedor."
            />
        ) : (
            <>
              <CollectionToolbar
                  search={collection.search}
                  onSearchChange={collection.setSearch}
                  searchLabel="Buscar ingredientes por fornecedor"
                  searchPlaceholder="Nome, fornecedor, CNPJ ou tipo"
                  sortKey={collection.sortKey}
                  onSortKeyChange={collection.setSortKey}
                  sortDirection={collection.sortDirection}
                  onSortDirectionChange={collection.setSortDirection}
                  sortOptions={ingredientSortOptions}
              />

              {collection.totalItems === 0 ? (
                  <CollectionEmpty
                      title="Nenhum ingrediente encontrado"
                      description="Revise o termo de busca ou limpe o filtro para ver todos os registros."
                  />
              ) : (
                  <>
                    <ul
                        className="space-y-3 xl:hidden"
                        aria-label="Ingredientes por fornecedor encontrados"
                    >
                      {collection.pageItems.map((ingredient) => (
                          <li
                              key={ingredient.id}
                              className="rounded-xl border border-border bg-card p-4 shadow-sm"
                          >
                            <div className="flex items-start gap-3">
                      <span className="rounded-lg bg-primary/10 p-2 text-primary">
                        <PackageCheck aria-hidden="true" className="h-5 w-5" />
                      </span>
                              <div className="min-w-0 flex-1">
                                <p className="break-words font-semibold text-foreground">
                                  {ingredient.name}
                                </p>
                                <p className="mt-1 text-sm text-muted-foreground">
                                  Código #{ingredient.id}
                                </p>
                              </div>
                            </div>
                            <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-3 text-sm">
                              <div>
                                <dt className="text-xs text-muted-foreground">Fornecedor</dt>
                                <dd className="mt-1 break-words font-medium text-foreground">
                                  {ingredient.supplier.name}
                                </dd>
                              </div>
                              <div>
                                <dt className="text-xs text-muted-foreground">Tipo de ingrediente</dt>
                                <dd className="mt-1 break-words font-medium text-foreground">
                                  {ingredient.ingredientType.name}
                                </dd>
                              </div>
                              <div>
                                <dt className="text-xs text-muted-foreground">Preço de referência</dt>
                                <dd className="mt-1 font-semibold text-primary">
                                  {formatCurrency(ingredient.referencePrice)}
                                </dd>
                              </div>
                            </dl>
                          </li>
                      ))}
                    </ul>

                    <div className="hidden overflow-hidden rounded-xl border border-border bg-card xl:block">
                      <table className="w-full text-sm">
                        <caption className="sr-only">Ingredientes por fornecedor encontrados</caption>
                        <thead className="bg-secondary">
                        <tr>
                          <th scope="col" className="w-28 px-5 py-3 text-left font-semibold text-foreground">
                            Código
                          </th>
                          <th scope="col" className="px-5 py-3 text-left font-semibold text-foreground">
                            Nome comercial
                          </th>
                          <th scope="col" className="px-5 py-3 text-left font-semibold text-foreground">
                            Tipo de ingrediente
                          </th>
                          <th scope="col" className="px-5 py-3 text-left font-semibold text-foreground">
                            Fornecedor
                          </th>
                          <th scope="col" className="px-5 py-3 text-right font-semibold text-foreground">
                            Preço de referência
                          </th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                        {collection.pageItems.map((ingredient) => (
                            <tr key={ingredient.id} className="hover:bg-secondary/50">
                              <td className="px-5 py-4 text-muted-foreground">#{ingredient.id}</td>
                              <td className="px-5 py-4 font-medium text-foreground">{ingredient.name}</td>
                              <td className="px-5 py-4 text-muted-foreground">
                                {ingredient.ingredientType.name}
                              </td>
                              <td className="px-5 py-4 text-muted-foreground">
                                {ingredient.supplier.name}
                              </td>
                              <td className="whitespace-nowrap px-5 py-4 text-right font-semibold text-primary">
                                {formatCurrency(ingredient.referencePrice)}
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