import { useEffect } from 'react';
import { useSearchParams } from 'react-router';
import { IngredientSection } from '../components/IngredientSection';
import { OfferSection } from '../components/OfferSection';
import { SupplierSection } from '../components/SupplierSection';
import { SuppliesTabs, type SuppliesTab } from '../components/SuppliesTabs';

const DEFAULT_TAB: SuppliesTab = 'fornecedores';
const VALID_TABS = new Set<SuppliesTab>(['fornecedores', 'ingredientes', 'ofertas']);

const isSuppliesTab = (value: string | null): value is SuppliesTab =>
  value !== null && VALID_TABS.has(value as SuppliesTab);

export function SuppliesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParameter = searchParams.get('aba');
  const activeTab = isSuppliesTab(tabParameter) ? tabParameter : DEFAULT_TAB;

  useEffect(() => {
    if (isSuppliesTab(tabParameter)) return;

    setSearchParams((currentParams) => {
      const nextParams = new URLSearchParams(currentParams);
      nextParams.set('aba', DEFAULT_TAB);
      return nextParams;
    }, { replace: true });
  }, [setSearchParams, tabParameter]);

  const handleTabChange = (nextTab: SuppliesTab) => {
    setSearchParams((currentParams) => {
      const nextParams = new URLSearchParams(currentParams);
      nextParams.set('aba', nextTab);
      return nextParams;
    });
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <header>
        <p className="text-sm font-semibold uppercase tracking-wide text-primary">Suprimentos</p>
        <h1 className="mt-1 text-2xl font-bold text-foreground sm:text-3xl">
          Fornecedores, ingredientes e ofertas
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground sm:text-base">
          Gerencie fornecedores e seus vínculos comerciais em um único fluxo. O cadastro de
          ingredientes permanece disponível apenas para consulta.
        </p>
      </header>

      <SuppliesTabs
        value={activeTab}
        onValueChange={handleTabChange}
        panels={{
          fornecedores: <SupplierSection />,
          ingredientes: <IngredientSection />,
          ofertas: <OfferSection />,
        }}
      />
    </div>
  );
}

export default SuppliesPage;
