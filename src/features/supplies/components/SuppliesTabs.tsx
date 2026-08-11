import * as Tabs from '@radix-ui/react-tabs';
import { Boxes, Handshake, PackageSearch } from 'lucide-react';
import type { ReactNode } from 'react';

export type SuppliesTab = 'fornecedores' | 'ingredientes' | 'ofertas';

interface SuppliesTabsProps {
  value: SuppliesTab;
  onValueChange: (value: SuppliesTab) => void;
  panels: Record<SuppliesTab, ReactNode>;
}

const tabItems = [
  { value: 'fornecedores' as const, label: 'Fornecedores', icon: Handshake },
  { value: 'ingredientes' as const, label: 'Ingredientes', icon: Boxes },
  { value: 'ofertas' as const, label: 'Ofertas', icon: PackageSearch },
];

export function SuppliesTabs({ value, onValueChange, panels }: SuppliesTabsProps) {
  return (
    <Tabs.Root
      value={value}
      onValueChange={(nextValue) => onValueChange(nextValue as SuppliesTab)}
      className="space-y-5"
    >
      <div>
        <Tabs.List
          aria-label="Áreas de suprimentos"
          className="grid w-full grid-cols-3 gap-0.5 rounded-xl border border-border bg-secondary p-1 sm:gap-1 sm:w-fit"
        >
          {tabItems.map((item) => {
            const Icon = item.icon;
            return (
              <Tabs.Trigger
                key={item.value}
                value={item.value}
                className="inline-flex min-h-10 min-w-0 items-center justify-center gap-1 whitespace-nowrap rounded-lg px-1 py-2 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[state=active]:bg-card data-[state=active]:text-primary data-[state=active]:shadow-sm sm:gap-2 sm:px-4 sm:text-sm"
              >
                <Icon aria-hidden="true" className="h-4 w-4" />
                {item.label}
              </Tabs.Trigger>
            );
          })}
        </Tabs.List>
      </div>

      {tabItems.map((item) => (
        <Tabs.Content key={item.value} value={item.value} className="outline-none">
          {panels[item.value]}
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}
