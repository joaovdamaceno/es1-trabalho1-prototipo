import { useState } from 'react';
import { useData } from '../context/useData';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Select } from '../components/ui/select';
import { Modal } from '../components/ui/Modal';
import { Card } from '../components/ui/card';
import { Plus, AlertTriangle, Edit, Trash2 } from 'lucide-react';

export const Production = () => {
  const { productions, products, recipes, ingredients, addProduction, updateProduction, deleteProduction } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduction, setEditingProduction] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().slice(0, 10),
    productId: '',
    quantity: '',
    employee: '',
  });
  const [insufficientIngredients, setInsufficientIngredients] = useState<string[]>([]);

  const checkIngredients = (productId: string, quantity: number) => {
    const recipe = recipes.find(r => r.productId === productId);
    if (!recipe) return [];

    const insufficient: string[] = [];
    recipe.ingredients.forEach(ri => {
      const ingredient = ingredients.find(i => i.id === ri.ingredientId);
      if (ingredient && ingredient.stockQuantity < ri.quantity * quantity) {
        insufficient.push(ingredient.name);
      }
    });

    return insufficient;
  };

  const handleProductChange = (productId: string) => {
    setFormData({ ...formData, productId });
    if (productId && formData.quantity) {
      setInsufficientIngredients(checkIngredients(productId, parseFloat(formData.quantity)));
    }
  };

  const handleQuantityChange = (quantity: string) => {
    setFormData({ ...formData, quantity });
    if (formData.productId && quantity) {
      setInsufficientIngredients(checkIngredients(formData.productId, parseFloat(quantity)));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const quantity = parseFloat(formData.quantity);

    if (!formData.productId || !quantity || quantity <= 0) {
      alert('Informe um produto e uma quantidade produzida maior que zero');
      return;
    }

    if (insufficientIngredients.length > 0) {
      if (!window.confirm('Existem ingredientes insuficientes. Deseja continuar mesmo assim?')) {
        return;
      }
    }

    const productionData = {
      id: editingProduction || String(Math.max(0, ...productions.map(production => Number(production.id) || 0)) + 1),
      date: formData.date,
      productId: formData.productId,
      quantity,
      employee: formData.employee,
    };

    if (editingProduction) {
      updateProduction(editingProduction, productionData);
    } else {
      addProduction(productionData);
    }

    handleCloseModal();
  };

  const handleEdit = (id: string) => {
    const production = productions.find(p => p.id === id);
    if (production) {
      setFormData({
        date: production.date,
        productId: production.productId,
        quantity: production.quantity.toString(),
        employee: production.employee,
      });
      setEditingProduction(id);
      setInsufficientIngredients(checkIngredients(production.productId, production.quantity));
      setIsModalOpen(true);
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este registro de producao?')) {
      deleteProduction(id);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingProduction(null);
    setFormData({
      date: new Date().toISOString().slice(0, 10),
      productId: '',
      quantity: '',
      employee: '',
    });
    setInsufficientIngredients([]);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-foreground">Produção</h1>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus className="w-4 h-4" />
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
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Funcionário</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {productions.map((production) => {
                const product = products.find(p => p.id === production.productId);
                return (
                  <tr key={production.id} className="hover:bg-secondary/50">
                    <td className="px-6 py-4 text-sm text-foreground">
                      {new Date(production.date).toLocaleDateString('pt-BR')}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-foreground">{product?.name || 'N/A'}</td>
                    <td className="px-6 py-4 text-sm text-primary font-medium">{production.quantity}</td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{production.employee}</td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <Button
                          aria-label={`Editar produção de ${product?.name ?? 'produto'}`}
                          onClick={() => handleEdit(production.id)}
                          size="sm"
                          title="Editar produção"
                          variant="ghost"
                        >
                          <Edit aria-hidden="true" className="w-4 h-4" />
                        </Button>
                        <Button
                          aria-label={`Excluir produção de ${product?.name ?? 'produto'}`}
                          onClick={() => handleDelete(production.id)}
                          size="sm"
                          title="Excluir produção"
                          variant="ghost"
                        >
                          <Trash2 aria-hidden="true" className="w-4 h-4 text-destructive" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {productions.length === 0 && (
            <div className="text-center py-12">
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
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            required
          />
          <Select
            label="Produto Produzido"
            value={formData.productId}
            onChange={(e) => handleProductChange(e.target.value)}
            options={[
              { value: '', label: 'Selecione um produto' },
              ...products.map(p => ({ value: p.id, label: p.name })),
            ]}
            required
          />
          <Input
            label="Quantidade Produzida"
            type="number"
            min="0.01"
            step="0.01"
            value={formData.quantity}
            onChange={(e) => handleQuantityChange(e.target.value)}
            required
          />
          <Input
            label="Funcionário Responsável"
            value={formData.employee}
            onChange={(e) => setFormData({ ...formData, employee: e.target.value })}
            required
          />

          {insufficientIngredients.length > 0 && (
            <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-destructive mt-0.5" />
                <div>
                  <h3 className="font-semibold text-destructive mb-1">Ingredientes Insuficientes</h3>
                  <p className="text-sm text-foreground">
                    {insufficientIngredients.join(', ')}
                  </p>
                </div>
              </div>
            </div>
          )}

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
