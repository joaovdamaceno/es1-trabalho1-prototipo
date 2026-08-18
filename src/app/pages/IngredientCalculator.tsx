import { AlertTriangle, Calculator, CheckCircle } from 'lucide-react';
import { useState } from 'react';

import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Select } from '../components/ui/select';
import { useData } from '../context/useData';

interface CalculationResult {
  ingredientType: string;
  needed: number;
  available: number;
  unit: string;
  sufficient: boolean;
}

export const IngredientCalculator = () => {
  const { products, recipes, ingredientTypes, unitsOfMeasure } = useData();
  const [selectedProduct, setSelectedProduct] = useState('');
  const [estimatedQuantity, setEstimatedQuantity] = useState('');
  const [calculationResult, setCalculationResult] = useState<CalculationResult[] | null>(null);

  const handleCalculate = () => {
    const quantity = Number(estimatedQuantity);

    if (!selectedProduct || !Number.isInteger(quantity) || quantity <= 0) {
      window.alert('Selecione um produto e informe uma quantidade inteira maior que zero.');
      return;
    }

    const recipe = recipes.find((item) => item.productId === selectedProduct);
    if (!recipe) {
      window.alert('Este produto não possui receita cadastrada.');
      return;
    }

    const results = recipe.items.map((recipeItem) => {
      const ingredientType = ingredientTypes.find(
        (item) => item.id === recipeItem.ingredientTypeId,
      );
      const unit = unitsOfMeasure.find(
        (item) => item.id === recipeItem.unitOfMeasureId,
      );
      const needed = recipeItem.quantity * quantity;
      const available = ingredientType?.quantity ?? 0;

      return {
        ingredientType: ingredientType?.name ?? 'Tipo de ingrediente não encontrado',
        needed,
        available,
        unit: unit?.name ?? '',
        sufficient: available >= needed,
      };
    });

    setCalculationResult(results);
  };

  const handleClear = () => {
    setSelectedProduct('');
    setEstimatedQuantity('');
    setCalculationResult(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="mb-2 text-2xl font-bold text-foreground">
          Consulta de Ingredientes Necessários
        </h1>
        <p className="text-muted-foreground">
          Simule uma produção e consulte as quantidades necessárias, sem alterar os dados cadastrados.
        </p>
      </div>

      <Card>
        <CardHeader>
          <h2 className="flex items-center gap-2 font-semibold text-foreground">
            <Calculator aria-hidden="true" className="h-5 w-5" />
            Calcular Ingredientes
          </h2>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="md:col-span-2">
              <Select
                label="Produto"
                value={selectedProduct}
                onChange={(event) => setSelectedProduct(event.target.value)}
                options={[
                  { value: '', label: 'Selecione um produto' },
                  ...products.map((product) => ({ value: product.id, label: product.name })),
                ]}
              />
            </div>
            <Input
              label="Quantidade Estimada"
              type="number"
              min="1"
              step="1"
              placeholder="Ex.: 1000"
              value={estimatedQuantity}
              onChange={(event) => setEstimatedQuantity(event.target.value)}
            />
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button onClick={handleCalculate}>
              <Calculator aria-hidden="true" className="h-4 w-4" />
              Calcular Ingredientes
            </Button>
            <Button variant="secondary" onClick={handleClear}>
              Limpar
            </Button>
          </div>
        </CardContent>
      </Card>

      {calculationResult && (
        <Card>
          <CardHeader>
            <h2 className="font-semibold text-foreground">Resultado da Simulação</h2>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-secondary">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">
                      Tipo de Ingrediente
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">
                      Quantidade Necessária
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">
                      Quantidade Disponível
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">
                      Situação
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {calculationResult.map((result, index) => (
                    <tr
                      key={`${result.ingredientType}-${index}`}
                      className={`${!result.sufficient ? 'bg-destructive/5' : ''} hover:bg-secondary/50`}
                    >
                      <td className="px-6 py-4 text-sm font-medium text-foreground">
                        {result.ingredientType}
                      </td>
                      <td className="px-6 py-4 text-sm text-foreground">
                        {result.needed.toFixed(3)} {result.unit}
                      </td>
                      <td className="px-6 py-4 text-sm text-foreground">
                        {result.available.toFixed(3)} {result.unit}
                      </td>
                      <td className="px-6 py-4">
                        {result.sufficient ? (
                          <span className="flex items-center gap-2 text-green-700">
                            <CheckCircle aria-hidden="true" className="h-4 w-4" />
                            Suficiente
                          </span>
                        ) : (
                          <span className="flex items-center gap-2 font-medium text-destructive">
                            <AlertTriangle aria-hidden="true" className="h-4 w-4" />
                            Em falta ({(result.needed - result.available).toFixed(3)} {result.unit})
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {calculationResult.some((result) => !result.sufficient) && (
              <div className="mt-6 rounded-lg border border-destructive/20 bg-destructive/10 p-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle aria-hidden="true" className="mt-0.5 h-5 w-5 text-destructive" />
                  <div>
                    <h3 className="mb-1 font-semibold text-destructive">
                      Atenção: Ingredientes Insuficientes
                    </h3>
                    <p className="text-sm text-foreground">
                      Alguns tipos de ingrediente não possuem quantidade suficiente para a produção estimada.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {calculationResult.length > 0 &&
              calculationResult.every((result) => result.sufficient) && (
                <div className="mt-6 rounded-lg border border-green-200 bg-green-50 p-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle aria-hidden="true" className="mt-0.5 h-5 w-5 text-green-700" />
                    <div>
                      <h3 className="mb-1 font-semibold text-green-700">Tudo certo!</h3>
                      <p className="text-sm text-green-900">
                        Há ingredientes suficientes para realizar a produção estimada.
                      </p>
                    </div>
                  </div>
                </div>
              )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};
