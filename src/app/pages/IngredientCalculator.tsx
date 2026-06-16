import { useState } from 'react';
import { useData } from '../context/DataContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Card, CardContent, CardHeader } from '../components/ui/Card';
import { Calculator, AlertTriangle, CheckCircle } from 'lucide-react';

export const IngredientCalculator = () => {
  const { products, recipes, ingredients } = useData();
  const [selectedProduct, setSelectedProduct] = useState('');
  const [estimatedQuantity, setEstimatedQuantity] = useState('');
  const [calculationResult, setCalculationResult] = useState<{
    ingredient: string;
    needed: number;
    available: number;
    unit: string;
    sufficient: boolean;
  }[] | null>(null);

  const handleCalculate = () => {
    const quantity = parseFloat(estimatedQuantity);
    if (!selectedProduct || !quantity || quantity <= 0) {
      alert('Selecione um produto e informe uma quantidade estimada maior que zero');
      return;
    }

    const recipe = recipes.find(r => r.productId === selectedProduct);
    if (!recipe) {
      alert('Este produto não possui receita cadastrada');
      return;
    }

    const results = recipe.ingredients.map(ri => {
      const ingredient = ingredients.find(i => i.id === ri.ingredientId);
      const needed = ri.quantity * quantity;
      return {
        ingredient: ingredient?.name || 'N/A',
        needed,
        available: ingredient?.stockQuantity || 0,
        unit: ingredient?.unit || '',
        sufficient: (ingredient?.stockQuantity || 0) >= needed,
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
        <h1 className="text-2xl font-bold text-foreground mb-2">Consulta de Ingredientes Necessários</h1>
        <p className="text-muted-foreground">
          Simule uma produção estimada e verifique se há ingredientes suficientes em estoque
        </p>
      </div>

      <Card>
        <CardHeader>
          <h3 className="font-semibold text-foreground flex items-center gap-2">
            <Calculator className="w-5 h-5" />
            Calcular Ingredientes
          </h3>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <Select
                label="Produto"
                value={selectedProduct}
                onChange={(e) => setSelectedProduct(e.target.value)}
                options={[
                  { value: '', label: 'Selecione um produto' },
                  ...products.map(p => ({ value: p.id, label: p.name })),
                ]}
              />
            </div>
            <Input
              label="Quantidade Estimada"
              type="number"
              min="0.01"
              step="0.01"
              placeholder="Ex: 1000"
              value={estimatedQuantity}
              onChange={(e) => setEstimatedQuantity(e.target.value)}
            />
          </div>
          <div className="flex gap-3 mt-6">
            <Button onClick={handleCalculate}>
              <Calculator className="w-4 h-4" />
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
            <h3 className="font-semibold text-foreground">Resultado da Simulação</h3>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-secondary">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Ingrediente</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Quantidade Necessária</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Quantidade Disponível</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Situação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {calculationResult.map((result, index) => (
                    <tr 
                      key={index} 
                      className={`${!result.sufficient ? 'bg-destructive/5' : ''} hover:bg-secondary/50`}
                    >
                      <td className="px-6 py-4 text-sm font-medium text-foreground">{result.ingredient}</td>
                      <td className="px-6 py-4 text-sm text-foreground">
                        {result.needed.toFixed(2)} {result.unit}
                      </td>
                      <td className="px-6 py-4 text-sm text-foreground">
                        {result.available.toFixed(2)} {result.unit}
                      </td>
                      <td className="px-6 py-4">
                        {result.sufficient ? (
                          <span className="flex items-center gap-2 text-green-700">
                            <CheckCircle className="w-4 h-4" />
                            Suficiente
                          </span>
                        ) : (
                          <span className="flex items-center gap-2 text-destructive font-medium">
                            <AlertTriangle className="w-4 h-4" />
                            Em falta ({(result.needed - result.available).toFixed(2)} {result.unit})
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {calculationResult.some(r => !r.sufficient) && (
              <div className="mt-6 bg-destructive/10 border border-destructive/20 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-destructive mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-destructive mb-1">Atenção: Ingredientes Insuficientes</h4>
                    <p className="text-sm text-foreground">
                      Alguns ingredientes não possuem estoque suficiente para a produção estimada. 
                      Considere realizar compras antes de iniciar a produção.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {calculationResult.every(r => r.sufficient) && (
              <div className="mt-6 bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-700 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-green-700 mb-1">Tudo certo!</h4>
                    <p className="text-sm text-green-900">
                      Há ingredientes suficientes em estoque para realizar a produção estimada.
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
