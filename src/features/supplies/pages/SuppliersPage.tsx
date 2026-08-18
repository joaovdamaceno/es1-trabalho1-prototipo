import * as Tabs from '@radix-ui/react-tabs';
import { Handshake, PackageSearch } from 'lucide-react';
import { useEffect } from 'react';
import { useSearchParams } from 'react-router';
import { SupplierSection } from '../components/SupplierSection';
import { SupplierIngredientSection } from '../components/SupplierIngredientSection';

type SupplierTab = 'fornecedores' | 'ingredientes';

const isSupplierTab = (value: string | null): value is SupplierTab =>
  value === 'fornecedores' || value === 'ingredientes';

export function SuppliersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParameter = searchParams.get('aba');
  const activeTab: SupplierTab = tabParameter === 'ofertas'
    ? 'ingredientes'
    : isSupplierTab(tabParameter)
      ? tabParameter
      : 'fornecedores';

  useEffect(() => {
    if (isSupplierTab(tabParameter)) return;

    const nextSearchParams = new URLSearchParams(searchParams);
    nextSearchParams.set('aba', tabParameter === 'ofertas' ? 'ingredientes' : 'fornecedores');
    setSearchParams(nextSearchParams, { replace: true });
  }, [searchParams, setSearchParams, tabParameter]);

  const changeTab = (value: string) => {
    if (!isSupplierTab(value)) return;

    const nextSearchParams = new URLSearchParams(searchParams);
    nextSearchParams.set('aba', value);
    setSearchParams(nextSearchParams);
  };

  return (
    <Tabs.Root className="space-y-5" onValueChange={changeTab} value={activeTab}>
      <Tabs.List
        aria-label="Dados de fornecedores"
        className="inline-flex w-full gap-1 rounded-lg border border-border bg-secondary p-1 sm:w-auto"
      >
        <Tabs.Trigger
          className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-medium text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[state=active]:bg-card data-[state=active]:text-primary data-[state=active]:shadow-sm"
          value="fornecedores"
        >
          <Handshake aria-hidden="true" className="h-4 w-4" />
          Fornecedores
        </Tabs.Trigger>
        <Tabs.Trigger
          className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-medium text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[state=active]:bg-card data-[state=active]:text-primary data-[state=active]:shadow-sm"
          value="ingredientes"
        >
          <PackageSearch aria-hidden="true" className="h-4 w-4" />
          Ingredientes por fornecedor
        </Tabs.Trigger>
      </Tabs.List>

      <Tabs.Content className="outline-none" value="fornecedores">
        <SupplierSection />
      </Tabs.Content>
      <Tabs.Content className="outline-none" value="ingredientes">
        <SupplierIngredientSection />
      </Tabs.Content>
    </Tabs.Root>
  );
}
