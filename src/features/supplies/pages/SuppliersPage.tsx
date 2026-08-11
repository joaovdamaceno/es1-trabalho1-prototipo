import * as Tabs from '@radix-ui/react-tabs';
import { Handshake, PackageSearch } from 'lucide-react';
import { useEffect } from 'react';
import { useSearchParams } from 'react-router';
import { OfferSection } from '../components/OfferSection';
import { SupplierSection } from '../components/SupplierSection';

type SupplierTab = 'fornecedores' | 'ofertas';

const isSupplierTab = (value: string | null): value is SupplierTab =>
  value === 'fornecedores' || value === 'ofertas';

export function SuppliersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParameter = searchParams.get('aba');
  const activeTab: SupplierTab = isSupplierTab(tabParameter) ? tabParameter : 'fornecedores';

  useEffect(() => {
    if (isSupplierTab(tabParameter)) return;
    setSearchParams({ aba: 'fornecedores' }, { replace: true });
  }, [setSearchParams, tabParameter]);

  const changeTab = (value: string) => {
    if (isSupplierTab(value)) setSearchParams({ aba: value });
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
          value="ofertas"
        >
          <PackageSearch aria-hidden="true" className="h-4 w-4" />
          Ofertas
        </Tabs.Trigger>
      </Tabs.List>

      <Tabs.Content className="outline-none" value="fornecedores">
        <SupplierSection />
      </Tabs.Content>
      <Tabs.Content className="outline-none" value="ofertas">
        <OfferSection />
      </Tabs.Content>
    </Tabs.Root>
  );
}
