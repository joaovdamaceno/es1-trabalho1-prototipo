import { useState } from 'react';
import { useData } from '../context/useData';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Select } from '../components/ui/select';
import { Modal } from '../components/ui/Modal';
import { Card } from '../components/ui/card';
import { Plus } from 'lucide-react';

export const Purchases = () => {
  const { purchases, ingredients, suppliers, addPurchase } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().slice(0, 10),
    ingredientId: '',
    quantity: '',
    unitCost: '',
    supplierId: '',
  });

  const calculateTotal = () => {
    const quantity = parseFloat(formData.quantity) || 0;
    const unitCost = parseFloat(formData.unitCost) || 0;
    return quantity * unitCost;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const quantity = parseFloat(formData.quantity);
    const unitCost = parseFloat(formData.unitCost);
    if (!formData.ingredientId || !formData.supplierId || quantity <= 0 || unitCost < 0) {
      alert('Informe ingrediente, fornecedor, quantidade maior que zero e custo unitario valido');
      return;
    }

    const purchaseData = {
      id: String(Math.max(0, ...purchases.map(purchase => Number(purchase.id) || 0)) + 1),
      date: formData.date,
      ingredientId: formData.ingredientId,
      quantity,
      unitCost,
      supplierId: formData.supplierId,
      total: calculateTotal(),
    };

    addPurchase(purchaseData);
    handleCloseModal();
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setFormData({
      date: new Date().toISOString().slice(0, 10),
      ingredientId: '',
      quantity: '',
      unitCost: '',
      supplierId: '',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-foreground">Compras de Ingredientes</h1>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus className="w-4 h-4" />
          Nova Compra
        </Button>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-secondary">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Data</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Ingrediente</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Quantidade</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Custo Unitário</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Fornecedor</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {purchases.map((purchase) => {
                const ingredient = ingredients.find(i => i.id === purchase.ingredientId);
                const supplier = suppliers.find(s => s.id === purchase.supplierId);
                return (
                  <tr key={purchase.id} className="hover:bg-secondary/50">
                    <td className="px-6 py-4 text-sm text-foreground">
                      {new Date(purchase.date).toLocaleDateString('pt-BR')}
                    </td>
                    <td className="px-6 py-4 text-sm text-foreground">{ingredient?.name || 'N/A'}</td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">
                      {purchase.quantity} {ingredient?.unit || ''}
                    </td>
                    <td className="px-6 py-4 text-sm text-foreground">R$ {purchase.unitCost.toFixed(2)}</td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{supplier?.name || 'N/A'}</td>
                    <td className="px-6 py-4 text-sm font-medium text-primary">
                      R$ {purchase.total.toFixed(2)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {purchases.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Nenhuma compra registrada</p>
            </div>
          )}
        </div>
      </Card>

      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title="Nova Compra"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Data da Compra"
            type="date"
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            required
          />
          <Select
            label="Ingrediente"
            value={formData.ingredientId}
            onChange={(e) => setFormData({ ...formData, ingredientId: e.target.value })}
            options={[
              { value: '', label: 'Selecione um ingrediente' },
              ...ingredients.map(i => ({ value: i.id, label: `${i.name} (${i.unit})` })),
            ]}
            required
          />
          <Input
            label="Quantidade Comprada"
            type="number"
            min="0.01"
            step="0.01"
            value={formData.quantity}
            onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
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
          <Select
            label="Fornecedor"
            value={formData.supplierId}
            onChange={(e) => setFormData({ ...formData, supplierId: e.target.value })}
            options={[
              { value: '', label: 'Selecione um fornecedor' },
              ...suppliers.map(s => ({ value: s.id, label: s.name })),
            ]}
            required
          />
          <div className="p-4 bg-accent rounded-lg">
            <p className="text-sm font-medium text-foreground">
              Valor Total: R$ {calculateTotal().toFixed(2)}
            </p>
          </div>
          <div className="flex gap-3 pt-4">
            <Button type="submit" className="flex-1">
              Registrar Compra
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
