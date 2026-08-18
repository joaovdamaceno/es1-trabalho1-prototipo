import * as Tabs from '@radix-ui/react-tabs';
import { Boxes, Ruler } from 'lucide-react';
import { useEffect } from 'react';
import { useSearchParams } from 'react-router';
import { IngredientSection } from '../components/IngredientSection';
import { UnitOfMeasureSection } from '../components/UnitOfMeasureSection';

type IngredientTab = 'tipos' | 'unidades';

const isIngredientTab = (value: string | null): value is IngredientTab =>
  value === 'tipos' || value === 'unidades';

export function IngredientsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParameter = searchParams.get('aba');
  const activeTab: IngredientTab = isIngredientTab(tabParameter) ? tabParameter : 'tipos';

  useEffect(() => {
    if (isIngredientTab(tabParameter)) return;

    const nextSearchParams = new URLSearchParams(searchParams);
    nextSearchParams.set('aba', 'tipos');
    setSearchParams(nextSearchParams, { replace: true });
  }, [searchParams, setSearchParams, tabParameter]);

  const changeTab = (value: string) => {
    if (!isIngredientTab(value)) return;

    const nextSearchParams = new URLSearchParams(searchParams);
    nextSearchParams.set('aba', value);
    setSearchParams(nextSearchParams);
  };

  return (
    <Tabs.Root className="space-y-5" onValueChange={changeTab} value={activeTab}>
      <Tabs.List
        aria-label="Cadastros de ingredientes"
        className="inline-flex w-full gap-1 rounded-lg border border-border bg-secondary p-1 sm:w-auto"
      >
        <Tabs.Trigger
          className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-medium text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[state=active]:bg-card data-[state=active]:text-primary data-[state=active]:shadow-sm"
          value="tipos"
        >
          <Boxes aria-hidden="true" className="h-4 w-4" />
          Tipos de ingrediente
        </Tabs.Trigger>
        <Tabs.Trigger
          className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-medium text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[state=active]:bg-card data-[state=active]:text-primary data-[state=active]:shadow-sm"
          value="unidades"
        >
          <Ruler aria-hidden="true" className="h-4 w-4" />
          Unidades de medida
        </Tabs.Trigger>
      </Tabs.List>

      <Tabs.Content className="outline-none" value="tipos">
        <IngredientSection />
      </Tabs.Content>
      <Tabs.Content className="outline-none" value="unidades">
        <UnitOfMeasureSection />
      </Tabs.Content>
    </Tabs.Root>
  );
}
