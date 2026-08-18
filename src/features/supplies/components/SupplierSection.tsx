import { Building2, Phone } from 'lucide-react';
import { useCallback, useMemo } from 'react';
import { formatCnpj, formatPhone, isValidPhone, type Supplier } from '../types';
import {
  CollectionEmpty,
  CollectionError,
  CollectionLoading,
  CollectionPagination,
  CollectionToolbar,
  type SortOption,
} from './SuppliesCollection';
import { SupplierFormDialog } from './SupplierFormDialog';
import { SupplierPhoneFormDialog } from './SupplierPhoneFormDialog';
import { getErrorMessage } from './suppliesFormatting';
import { useSupplierPhonesQuery, useSuppliersQuery } from './suppliesQueries';
import { useLocalCollection } from './useLocalCollection';

const compareText = (left: string, right: string) =>
  left.localeCompare(right, 'pt-BR', { sensitivity: 'base', numeric: true });

const formatStoredPhone = (phone: string) =>
  isValidPhone(phone) ? formatPhone(phone) : phone;

const supplierSortOptions: SortOption<Supplier>[] = [
  { value: 'name', label: 'Nome', compare: (left, right) => compareText(left.name, right.name) },
  { value: 'cnpj', label: 'CNPJ', compare: (left, right) => compareText(left.cnpj, right.cnpj) },
  { value: 'id', label: 'Código', compare: (left, right) => left.id - right.id },
];

export function SupplierSection() {
  const suppliersQuery = useSuppliersQuery();
  const phonesQuery = useSupplierPhonesQuery();
  const suppliers = suppliersQuery.data ?? [];
  const phonesBySupplier = useMemo(() => {
    const groupedPhones = new Map<number, string[]>();

    for (const supplierPhone of phonesQuery.data ?? []) {
      const currentPhones = groupedPhones.get(supplierPhone.supplier.id) ?? [];
      currentPhones.push(supplierPhone.phone);
      groupedPhones.set(supplierPhone.supplier.id, currentPhones);
    }

    for (const supplierPhones of groupedPhones.values()) {
      supplierPhones.sort((left, right) => compareText(left, right));
    }

    return groupedPhones;
  }, [phonesQuery.data]);
  const getSupplierSearchText = useCallback(
    (supplier: Supplier) =>
      `${supplier.name} ${supplier.cnpj} ${supplier.id} ${(phonesBySupplier.get(supplier.id) ?? []).join(' ')}`,
    [phonesBySupplier],
  );
  const collection = useLocalCollection({
    items: suppliers,
    getSearchText: getSupplierSearchText,
    sortOptions: supplierSortOptions,
  });
  const isLoading = suppliersQuery.isLoading || phonesQuery.isLoading;
  const queryError = suppliersQuery.error ?? phonesQuery.error;

  return (
    <section aria-labelledby="suppliers-section-title" className="space-y-4">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <h2 id="suppliers-section-title" className="text-xl font-semibold text-foreground">
            Fornecedores
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Consulte fornecedores, seus CNPJs e os telefones vinculados a cada cadastro.
          </p>
        </div>
        <div className="flex flex-col gap-2 min-[430px]:flex-row sm:justify-end">
          <SupplierPhoneFormDialog />
          <SupplierFormDialog />
        </div>
      </div>

      {isLoading ? (
        <CollectionLoading label="fornecedores e telefones" />
      ) : queryError ? (
        <CollectionError
          message={getErrorMessage(queryError)}
          onRetry={() => {
            void suppliersQuery.refetch();
            void phonesQuery.refetch();
          }}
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
            searchPlaceholder="Nome, CNPJ, código ou telefone"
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
              <ul className="space-y-3 xl:hidden" aria-label="Fornecedores encontrados">
                {collection.pageItems.map((supplier) => {
                  const supplierPhones = phonesBySupplier.get(supplier.id) ?? [];

                  return (
                    <li
                      key={supplier.id}
                      className="rounded-xl border border-border bg-card p-4 shadow-sm"
                    >
                      <div className="flex items-start gap-3">
                        <span className="rounded-lg bg-primary/10 p-2 text-primary">
                          <Building2 aria-hidden="true" className="h-5 w-5" />
                        </span>
                        <div className="min-w-0">
                          <p className="break-words font-semibold text-foreground">{supplier.name}</p>
                          <p className="mt-1 font-mono text-sm text-muted-foreground">
                            {formatCnpj(supplier.cnpj)}
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground">Código #{supplier.id}</p>
                        </div>
                      </div>
                      <div className="mt-4 border-t border-border pt-3">
                        <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                          <Phone aria-hidden="true" className="h-3.5 w-3.5" />
                          Telefones
                        </p>
                        {supplierPhones.length === 0 ? (
                          <p className="mt-2 text-sm text-muted-foreground">
                            Nenhum telefone cadastrado.
                          </p>
                        ) : (
                          <ul
                            aria-label={`Telefones de ${supplier.name}`}
                            className="mt-2 flex flex-wrap gap-2"
                          >
                            {supplierPhones.map((phone) => (
                              <li
                                key={phone}
                                className="rounded-full bg-secondary px-3 py-1 font-mono text-sm text-foreground"
                              >
                                {formatStoredPhone(phone)}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="hidden overflow-hidden rounded-xl border border-border bg-card xl:block">
                <table className="w-full text-sm">
                  <caption className="sr-only">Fornecedores encontrados</caption>
                  <thead className="bg-secondary">
                    <tr>
                      <th scope="col" className="w-28 px-5 py-3 text-left font-semibold text-foreground">
                        Código
                      </th>
                      <th scope="col" className="px-5 py-3 text-left font-semibold text-foreground">
                        Fornecedor
                      </th>
                      <th scope="col" className="px-5 py-3 text-left font-semibold text-foreground">
                        CNPJ
                      </th>
                      <th scope="col" className="px-5 py-3 text-left font-semibold text-foreground">
                        Telefones
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {collection.pageItems.map((supplier) => {
                      const supplierPhones = phonesBySupplier.get(supplier.id) ?? [];

                      return (
                        <tr key={supplier.id} className="align-top hover:bg-secondary/50">
                          <td className="px-5 py-4 text-muted-foreground">#{supplier.id}</td>
                          <td className="px-5 py-4 font-medium text-foreground">{supplier.name}</td>
                          <td className="px-5 py-4 font-mono text-muted-foreground">
                            {formatCnpj(supplier.cnpj)}
                          </td>
                          <td className="px-5 py-4">
                            {supplierPhones.length === 0 ? (
                              <span className="text-muted-foreground">Nenhum telefone</span>
                            ) : (
                              <ul aria-label={`Telefones de ${supplier.name}`} className="space-y-1">
                                {supplierPhones.map((phone) => (
                                  <li key={phone} className="font-mono text-foreground">
                                    {formatStoredPhone(phone)}
                                  </li>
                                ))}
                              </ul>
                            )}
                          </td>
                        </tr>
                      );
                    })}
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
