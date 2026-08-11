import { Wheat } from 'lucide-react';
import type { Ingredient } from '../types';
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

const ingredientSortOptions: SortOption<Ingredient>[] = [
  { value: 'name', label: 'Nome', compare: (left, right) => compareText(left.name, right.name) },
  { value: 'id', label: 'Código', compare: (left, right) => left.id - right.id },
];

const getIngredientSearchText = (ingredient: Ingredient) => `${ingredient.name} ${ingredient.id}`;

export function IngredientSection() {
  const query = useIngredientsQuery();
  const ingredients = query.data ?? [];
  const collection = useLocalCollection({
    items: ingredients,
    getSearchText: getIngredientSearchText,
    sortOptions: ingredientSortOptions,
  });

  return (
    <section aria-labelledby="ingredients-section-title" className="space-y-4">
      <div>
        <h2 id="ingredients-section-title" className="text-xl font-semibold text-foreground">
          Ingredientes
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Consulta somente leitura dos ingredientes disponíveis para vínculo com fornecedores.
        </p>
      </div>

      {query.isLoading ? (
        <CollectionLoading label="ingredientes" />
      ) : query.isError ? (
        <CollectionError
          message={getErrorMessage(query.error)}
          onRetry={() => void query.refetch()}
        />
      ) : ingredients.length === 0 ? (
        <CollectionEmpty
          title="Nenhum ingrediente disponível"
          description="O cadastro de ingredientes ainda não possui registros para consulta."
        />
      ) : (
        <>
          <CollectionToolbar
            search={collection.search}
            onSearchChange={collection.setSearch}
            searchLabel="Buscar ingredientes"
            searchPlaceholder="Nome ou código"
            sortKey={collection.sortKey}
            onSortKeyChange={collection.setSortKey}
            sortDirection={collection.sortDirection}
            onSortDirectionChange={collection.setSortDirection}
            sortOptions={ingredientSortOptions}
          />

          {collection.totalItems === 0 ? (
            <CollectionEmpty
              title="Nenhum ingrediente encontrado"
              description="Revise o termo de busca ou limpe o filtro para ver todos os ingredientes."
            />
          ) : (
            <>
              <ul className="space-y-3 md:hidden" aria-label="Ingredientes encontrados">
                {collection.pageItems.map((ingredient) => (
                  <li key={ingredient.id} className="rounded-xl border border-border bg-card p-4 shadow-sm">
                    <div className="flex items-center gap-3">
                      <span className="rounded-lg bg-primary/10 p-2 text-primary">
                        <Wheat aria-hidden="true" className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="break-words font-semibold text-foreground">{ingredient.name}</p>
                        <p className="mt-1 text-sm text-muted-foreground">Código #{ingredient.id}</p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="hidden overflow-hidden rounded-xl border border-border bg-card md:block">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <caption className="sr-only">Ingredientes encontrados</caption>
                    <thead className="bg-secondary">
                      <tr>
                        <th scope="col" className="w-32 px-5 py-3 text-left font-semibold text-foreground">Código</th>
                        <th scope="col" className="px-5 py-3 text-left font-semibold text-foreground">Ingrediente</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {collection.pageItems.map((ingredient) => (
                        <tr key={ingredient.id} className="hover:bg-secondary/50">
                          <td className="px-5 py-4 text-muted-foreground">#{ingredient.id}</td>
                          <td className="px-5 py-4 font-medium text-foreground">{ingredient.name}</td>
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
