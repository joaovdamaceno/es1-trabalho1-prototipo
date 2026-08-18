import { AlertTriangle, Edit, Plus, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';

import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Modal } from '../components/ui/Modal';
import { Select } from '../components/ui/select';
import { useData } from '../context/useData';

const today = () => {
  const date = new Date();
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 10);
};

const createEmptyForm = () => ({
  date: today(),
  productId: '',
  quantity: '',
});

const formatDate = (value: string) => {
  const [year, month, day] = value.slice(0, 10).split('-');
  return year && month && day ? `${day}/${month}/${year}` : value;
};

export const Production = () => {
  const {
    productions,
    products,
    recipes,
    ingredientTypes,
    addProduction,
    updateProduction,
    deleteProduction,
  } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduction, setEditingProduction] = useState<string | null>(null);
  const [formData, setFormData] = useState(createEmptyForm);
  const [insufficientIngredients, setInsufficientIngredients] = useState<string[]>([]);

  const checkIngredients = (productId: string, quantity: number) => {
    const recipe = recipes.find((item) => item.productId === productId);
    if (!recipe || !Number.isInteger(quantity) || quantity <= 0) return [];

    return recipe.items.flatMap((recipeItem) => {
      const ingredientType = ingredientTypes.find(
        (item) => item.id === recipeItem.ingredientTypeId,
      );
      const neededQuantity = recipeItem.quantity * quantity;

      if (ingredientType && ingredientType.quantity < neededQuantity) {
        return [ingredientType.name];
      }

      return [];
    });
  };

  const updateAvailability = (productId: string, quantityValue: string) => {
    const quantity = Number(quantityValue);
    setInsufficientIngredients(checkIngredients(productId, quantity));
  };

  const handleProductChange = (productId: string) => {
    setFormData((current) => ({ ...current, productId }));
    updateAvailability(productId, formData.quantity);
  };

  const handleQuantityChange = (quantity: string) => {
    setFormData((current) => ({ ...current, quantity }));
    updateAvailability(formData.productId, quantity);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const quantity = Number(formData.quantity);

    if (
      !formData.productId ||
      !Number.isFinite(quantity) ||
      !Number.isInteger(quantity) ||
      quantity <= 0
    ) {
      window.alert('Informe um produto e uma quantidade inteira maior que zero.');
      return;
    }

    const currentInsufficientIngredients = checkIngredients(formData.productId, quantity);
    setInsufficientIngredients(currentInsufficientIngredients);

    if (
      currentInsufficientIngredients.length > 0 &&
      !window.confirm('Existem ingredientes insuficientes. Deseja continuar mesmo assim?')
    ) {
      return;
    }

    const productionData = {
      id:
        editingProduction ??
        String(
          Math.max(0, ...productions.map((production) => Number(production.id) || 0)) + 1,
        ),
      date: formData.date,
      productId: formData.productId,
      quantity,
    };

    if (editingProduction) {
      updateProduction(editingProduction, productionData);
    } else {
      addProduction(productionData);
    }

    handleCloseModal();
  };

  const handleEdit = (id: string) => {
    const production = productions.find((item) => item.id === id);
    if (!production) return;

    setFormData({
      date: production.date,
      productId: production.productId,
      quantity: production.quantity.toString(),
    });
    setEditingProduction(id);
    setInsufficientIngredients(
      checkIngredients(production.productId, production.quantity),
    );
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este registro de produção?')) {
      deleteProduction(id);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingProduction(null);
    setFormData(createEmptyForm());
    setInsufficientIngredients([]);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Produção</h1>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus aria-hidden="true" className="h-4 w-4" />
          Nova Produção
        </Button>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-secondary">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Data</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Produto</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Quantidade</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {productions.map((production) => {
                const product = products.find((item) => item.id === production.productId);

                return (
                  <tr key={production.id} className="hover:bg-secondary/50">
                    <td className="px-6 py-4 text-sm text-foreground">
                      {formatDate(production.date)}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-foreground">
                      {product?.name ?? 'N/A'}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-primary">
                      {production.quantity}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <Button
                          aria-label={`Editar produção de ${product?.name ?? 'produto'}`}
                          onClick={() => handleEdit(production.id)}
                          size="sm"
                          title="Editar produção"
                          variant="ghost"
                        >
                          <Edit aria-hidden="true" className="h-4 w-4" />
                        </Button>
                        <Button
                          aria-label={`Excluir produção de ${product?.name ?? 'produto'}`}
                          onClick={() => handleDelete(production.id)}
                          size="sm"
                          title="Excluir produção"
                          variant="ghost"
                        >
                          <Trash2 aria-hidden="true" className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {productions.length === 0 && (
            <div className="py-12 text-center">
              <p className="text-muted-foreground">Nenhuma produção registrada</p>
            </div>
          )}
        </div>
      </Card>

      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingProduction ? 'Editar Produção' : 'Nova Produção'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Data da Produção"
            type="date"
            value={formData.date}
            onChange={(event) => setFormData({ ...formData, date: event.target.value })}
            required
          />
          <Select
            label="Produto Produzido"
            value={formData.productId}
            onChange={(event) => handleProductChange(event.target.value)}
            options={[
              { value: '', label: 'Selecione um produto' },
              ...products.map((product) => ({ value: product.id, label: product.name })),
            ]}
            required
          />
          <Input
            label="Quantidade Produzida"
            type="number"
            min="1"
            step="1"
            value={formData.quantity}
            onChange={(event) => handleQuantityChange(event.target.value)}
            required
          />

          {insufficientIngredients.length > 0 && (
            <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle aria-hidden="true" className="mt-0.5 h-5 w-5 text-destructive" />
                <div>
                  <h2 className="mb-1 font-semibold text-destructive">
                    Ingredientes Insuficientes
                  </h2>
                  <p className="text-sm text-foreground">
                    {insufficientIngredients.join(', ')}
                  </p>
                </div>
              </div>
            </div>
          )}

          <p className="text-xs text-muted-foreground">
            Este registro não altera automaticamente as quantidades dos ingredientes.
          </p>

          <div className="flex gap-3 pt-4">
            <Button type="submit" className="flex-1">
              {editingProduction ? 'Atualizar' : 'Registrar Produção'}
            </Button>
            <Button type="button" variant="secondary" onClick={handleCloseModal} className="flex-1">
              Cancelar
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
