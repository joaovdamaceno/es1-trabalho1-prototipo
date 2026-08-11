import { Building2 } from 'lucide-react';
import { formatCnpj, type Supplier } from '../types';
import {
  CollectionEmpty,
  CollectionError,
  CollectionLoading,
  CollectionPagination,
  CollectionToolbar,
  type SortOption,
} from './SuppliesCollection';
import { SupplierFormDialog } from './SupplierFormDialog';
import { getErrorMessage } from './suppliesFormatting';
import { useSuppliersQuery } from './suppliesQueries';
import { useLocalCollection } from './useLocalCollection';

const compareText = (left: string, right: string) =>
  left.localeCompare(right, 'pt-BR', { sensitivity: 'base', numeric: true });

const supplierSortOptions: SortOption<Supplier>[] = [
  { value: 'name', label: 'Nome', compare: (left, right) => compareText(left.name, right.name) },
  { value: 'cnpj', label: 'CNPJ', compare: (left, right) => compareText(left.cnpj, right.cnpj) },
];

const getSupplierSearchText = (supplier: Supplier) => `${supplier.name} ${supplier.cnpj}`;

export function SupplierSection() {
  const query = useSuppliersQuery();
  const suppliers = query.data ?? [];
  const collection = useLocalCollection({
    items: suppliers,
    getSearchText: getSupplierSearchText,
    sortOptions: supplierSortOptions,
  });

  return (
    <section aria-labelledby="suppliers-section-title" className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 id="suppliers-section-title" className="text-xl font-semibold text-foreground">
            Fornecedores
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Consulte fornecedores cadastrados e inclua uma nova identificação fiscal.
          </p>
        </div>
        <SupplierFormDialog />
      </div>

      {query.isLoading ? (
        <CollectionLoading label="fornecedores" />
      ) : query.isError ? (
        <CollectionError
          message={getErrorMessage(query.error)}
          onRetry={() => void query.refetch()}
        />
      ) : suppliers.length === 0 ? (
        <CollectionEmpty
          title="Nenhum fornecedor cadastrado"
          description="Use “Novo fornecedor” para criar o primeiro cadastro."
        />
      ) : (
        <>
          <CollectionToolbar
            search={collection.search}
            onSearchChange={collection.setSearch}
            searchLabel="Buscar fornecedores"
            searchPlaceholder="Nome ou CNPJ"
            sortKey={collection.sortKey}
            onSortKeyChange={collection.setSortKey}
            sortDirection={collection.sortDirection}
            onSortDirectionChange={collection.setSortDirection}
            sortOptions={supplierSortOptions}
          />

          {collection.totalItems === 0 ? (
            <CollectionEmpty
              title="Nenhum fornecedor encontrado"
              description="Revise o termo de busca ou limpe o filtro para ver todos os fornecedores."
            />
          ) : (
            <>
              <ul className="space-y-3 md:hidden" aria-label="Fornecedores encontrados">
                {collection.pageItems.map((supplier) => (
                  <li key={supplier.id} className="rounded-xl border border-border bg-card p-4 shadow-sm">
                    <div className="flex items-start gap-3">
                      <span className="rounded-lg bg-primary/10 p-2 text-primary">
                        <Building2 aria-hidden="true" className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="break-words font-semibold text-foreground">{supplier.name}</p>
                        <p className="mt-1 font-mono text-sm text-muted-foreground">
                          {formatCnpj(supplier.cnpj)}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="hidden overflow-hidden rounded-xl border border-border bg-card md:block">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <caption className="sr-only">Fornecedores encontrados</caption>
                    <thead className="bg-secondary">
                      <tr>
                        <th scope="col" className="px-5 py-3 text-left font-semibold text-foreground">Fornecedor</th>
                        <th scope="col" className="px-5 py-3 text-left font-semibold text-foreground">CNPJ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {collection.pageItems.map((supplier) => (
                        <tr key={supplier.id} className="hover:bg-secondary/50">
                          <td className="px-5 py-4 font-medium text-foreground">{supplier.name}</td>
                          <td className="px-5 py-4 font-mono text-muted-foreground">{formatCnpj(supplier.cnpj)}</td>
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
