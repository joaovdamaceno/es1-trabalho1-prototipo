import { useState } from 'react';
import { useData } from '../context/DataContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { Card } from '../components/ui/Card';
import { Plus, Edit, Trash2, AlertTriangle } from 'lucide-react';

export const Ingredients = () => {
  const { ingredients, addIngredient, updateIngredient, deleteIngredient } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingIngredient, setEditingIngredient] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    unit: '',
    stockQuantity: '',
    minStock: '',
    unitCost: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const stockQuantity = parseFloat(formData.stockQuantity);
    const minStock = parseFloat(formData.minStock);
    const unitCost = parseFloat(formData.unitCost);
    if (stockQuantity < 0 || minStock < 0 || unitCost < 0) {
      alert('Informe quantidades e custo unitario sem valores negativos');
      return;
    }

    const ingredientData = {
      id: editingIngredient || Date.now().toString(),
      name: formData.name,
      unit: formData.unit,
      stockQuantity,
      minStock,
      unitCost,
    };

    if (editingIngredient) {
      updateIngredient(editingIngredient, ingredientData);
    } else {
      addIngredient(ingredientData);
    }

    handleCloseModal();
  };

  const handleEdit = (id: string) => {
    const ingredient = ingredients.find(i => i.id === id);
    if (ingredient) {
      setFormData({
        name: ingredient.name,
        unit: ingredient.unit,
        stockQuantity: ingredient.stockQuantity.toString(),
        minStock: ingredient.minStock.toString(),
        unitCost: ingredient.unitCost.toString(),
      });
      setEditingIngredient(id);
      setIsModalOpen(true);
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este ingrediente?')) {
      deleteIngredient(id);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingIngredient(null);
    setFormData({
      name: '',
      unit: '',
      stockQuantity: '',
      minStock: '',
      unitCost: '',
    });
  };

  const lowStockIngredients = ingredients.filter(i => i.stockQuantity <= i.minStock);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-foreground">Ingredientes / Estoque</h1>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus className="w-4 h-4" />
          Novo Ingrediente
        </Button>
      </div>

      {lowStockIngredients.length > 0 && (
        <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-destructive mt-0.5" />
            <div>
              <h3 className="font-semibold text-destructive mb-1">Atenção: Ingredientes com estoque baixo</h3>
              <p className="text-sm text-foreground">
                {lowStockIngredients.map(i => i.name).join(', ')}
              </p>
            </div>
          </div>
        </div>
      )}

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-secondary">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Nome</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Unidade</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Estoque Atual</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Estoque Mínimo</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Custo Unitário</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Situação</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {ingredients.map((ingredient) => {
                const isLowStock = ingredient.stockQuantity <= ingredient.minStock;
                return (
                  <tr key={ingredient.id} className={`hover:bg-secondary/50 ${isLowStock ? 'bg-destructive/5' : ''}`}>
                    <td className="px-6 py-4 text-sm font-medium text-foreground">{ingredient.name}</td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{ingredient.unit}</td>
                    <td className="px-6 py-4 text-sm text-foreground">{ingredient.stockQuantity}</td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{ingredient.minStock}</td>
                    <td className="px-6 py-4 text-sm text-foreground">R$ {ingredient.unitCost.toFixed(2)}</td>
                    <td className="px-6 py-4">
                      {isLowStock ? (
                        <span className="px-2 py-1 rounded-full text-xs bg-destructive/20 text-destructive font-medium flex items-center gap-1 w-fit">
                          <AlertTriangle className="w-3 h-3" />
                          Baixo
                        </span>
                      ) : (
                        <span className="px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
                          Normal
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleEdit(ingredient.id)}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDelete(ingredient.id)}
                        >
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingIngredient ? 'Editar Ingrediente' : 'Novo Ingrediente'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Nome do Ingrediente"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
          <Input
            label="Unidade de Medida (kg, L, dúzia, etc.)"
            value={formData.unit}
            onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
            required
          />
          <Input
            label="Quantidade em Estoque"
            type="number"
            min="0"
            step="0.01"
            value={formData.stockQuantity}
            onChange={(e) => setFormData({ ...formData, stockQuantity: e.target.value })}
            required
          />
          <Input
            label="Estoque Mínimo"
            type="number"
            min="0"
            step="0.01"
            value={formData.minStock}
            onChange={(e) => setFormData({ ...formData, minStock: e.target.value })}
            required
          />
          <Input
            label="Custo Unitário (R$)"
            type="number"
            min="0"
            step="0.01"
            value={formData.unitCost}
            onChange={(e) => setFormData({ ...formData, unitCost: e.target.value })}
            required
          />
          <div className="flex gap-3 pt-4">
            <Button type="submit" className="flex-1">
              {editingIngredient ? 'Atualizar' : 'Salvar'}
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
