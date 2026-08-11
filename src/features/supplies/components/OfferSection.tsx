import { PackageCheck } from 'lucide-react';
import type { SupplierIngredient } from '../types';
import { OfferFormDialog } from './OfferFormDialog';
import {
  CollectionEmpty,
  CollectionError,
  CollectionLoading,
  CollectionPagination,
  CollectionToolbar,
  type SortOption,
} from './SuppliesCollection';
import {
  formatCurrency,
  formatQuantity,
  getErrorMessage,
} from './suppliesFormatting';
import { useSupplierIngredientsQuery } from './suppliesQueries';
import { useLocalCollection } from './useLocalCollection';

const compareText = (left: string, right: string) =>
  left.localeCompare(right, 'pt-BR', { sensitivity: 'base', numeric: true });

const offerSortOptions: SortOption<SupplierIngredient>[] = [
  { value: 'name', label: 'Nome da oferta', compare: (left, right) => compareText(left.name, right.name) },
  { value: 'supplier', label: 'Fornecedor', compare: (left, right) => compareText(left.supplier.name, right.supplier.name) },
  { value: 'ingredient', label: 'Ingrediente', compare: (left, right) => compareText(left.ingredient.name, right.ingredient.name) },
  { value: 'price', label: 'Preço', compare: (left, right) => left.price - right.price },
];

const getOfferSearchText = (offer: SupplierIngredient) =>
  `${offer.name} ${offer.supplier.name} ${offer.ingredient.name} ${offer.unitOfMeasure.name}`;

export function OfferSection() {
  const query = useSupplierIngredientsQuery();
  const offers = query.data ?? [];
  const collection = useLocalCollection({
    items: offers,
    getSearchText: getOfferSearchText,
    sortOptions: offerSortOptions,
    pageSize: 6,
  });

  return (
    <section aria-labelledby="offers-section-title" className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 id="offers-section-title" className="text-xl font-semibold text-foreground">
            Ofertas de fornecedores
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Consulte apresentações, quantidades e preços vinculados a cada ingrediente.
          </p>
        </div>
        <OfferFormDialog />
      </div>

      {query.isLoading ? (
        <CollectionLoading label="ofertas" />
      ) : query.isError ? (
        <CollectionError
          message={getErrorMessage(query.error)}
          onRetry={() => void query.refetch()}
        />
      ) : offers.length === 0 ? (
        <CollectionEmpty
          title="Nenhuma oferta vinculada"
          description="Use “Nova oferta” para relacionar um fornecedor a um ingrediente."
        />
      ) : (
        <>
          <CollectionToolbar
            search={collection.search}
            onSearchChange={collection.setSearch}
            searchLabel="Buscar ofertas"
            searchPlaceholder="Oferta, fornecedor ou ingrediente"
            sortKey={collection.sortKey}
            onSortKeyChange={collection.setSortKey}
            sortDirection={collection.sortDirection}
            onSortDirectionChange={collection.setSortDirection}
            sortOptions={offerSortOptions}
          />

          {collection.totalItems === 0 ? (
            <CollectionEmpty
              title="Nenhuma oferta encontrada"
              description="Revise o termo de busca ou limpe o filtro para ver todas as ofertas."
            />
          ) : (
            <>
              <ul className="space-y-3 md:hidden" aria-label="Ofertas encontradas">
                {collection.pageItems.map((offer) => (
                  <li key={offer.id} className="rounded-xl border border-border bg-card p-4 shadow-sm">
                    <div className="flex items-start gap-3">
                      <span className="rounded-lg bg-primary/10 p-2 text-primary">
                        <PackageCheck aria-hidden="true" className="h-5 w-5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="break-words font-semibold text-foreground">{offer.name}</p>
                        <p className="mt-1 text-sm text-muted-foreground">{offer.ingredient.name}</p>
                      </div>
                      <p className="shrink-0 font-bold text-primary">{formatCurrency(offer.price)}</p>
                    </div>
                    <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-3 text-sm">
                      <div>
                        <dt className="text-xs text-muted-foreground">Fornecedor</dt>
                        <dd className="mt-1 break-words font-medium text-foreground">{offer.supplier.name}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-muted-foreground">Apresentação</dt>
                        <dd className="mt-1 font-medium text-foreground">
                          {formatQuantity(offer.quantity)} {offer.unitOfMeasure.name}
                        </dd>
                      </div>
                    </dl>
                  </li>
                ))}
              </ul>

              <div className="hidden overflow-hidden rounded-xl border border-border bg-card md:block">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <caption className="sr-only">Ofertas de fornecedores encontradas</caption>
                    <thead className="bg-secondary">
                      <tr>
                        <th scope="col" className="px-5 py-3 text-left font-semibold text-foreground">Oferta</th>
                        <th scope="col" className="px-5 py-3 text-left font-semibold text-foreground">Ingrediente</th>
                        <th scope="col" className="px-5 py-3 text-left font-semibold text-foreground">Fornecedor</th>
                        <th scope="col" className="px-5 py-3 text-left font-semibold text-foreground">Apresentação</th>
                        <th scope="col" className="px-5 py-3 text-right font-semibold text-foreground">Preço</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {collection.pageItems.map((offer) => (
                        <tr key={offer.id} className="hover:bg-secondary/50">
                          <td className="px-5 py-4 font-medium text-foreground">{offer.name}</td>
                          <td className="px-5 py-4 text-muted-foreground">{offer.ingredient.name}</td>
                          <td className="px-5 py-4 text-muted-foreground">{offer.supplier.name}</td>
                          <td className="whitespace-nowrap px-5 py-4 text-muted-foreground">
                            {formatQuantity(offer.quantity)} {offer.unitOfMeasure.name}
                          </td>
                          <td className="whitespace-nowrap px-5 py-4 text-right font-semibold text-primary">
                            {formatCurrency(offer.price)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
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
