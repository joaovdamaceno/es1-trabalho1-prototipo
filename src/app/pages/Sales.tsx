import { useState } from 'react';
import { useData } from '../context/useData';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Select } from '../components/ui/select';
import { Modal } from '../components/ui/Modal';
import { Card } from '../components/ui/card';
import { Plus, Trash2 } from 'lucide-react';

interface SaleItem {
  productId: string;
  quantity: number;
  unitPrice: number;
}

export const Sales = () => {
  const { sales, products, customers, addSale } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().slice(0, 10),
    customerType: 'balcao' as 'balcao' | 'atacado',
    customerId: '',
  });
  const [saleItems, setSaleItems] = useState<SaleItem[]>([]);

  const handleAddItem = () => {
    setSaleItems([...saleItems, { productId: '', quantity: 0, unitPrice: 0 }]);
  };

  const handleRemoveItem = (index: number) => {
    setSaleItems(saleItems.filter((_, i) => i !== index));
  };

  const handleItemChange = (index: number, field: keyof SaleItem, value: string | number) => {
    const updated = [...saleItems];
    const currentItem = updated[index];
    if (!currentItem) return;

    if (field === 'productId') {
      const productId = String(value);
      const product = products.find(p => p.id === productId);
      updated[index] = { ...currentItem, productId, unitPrice: product?.salePrice || 0 };
    } else {
      const numericValue = typeof value === 'string' ? parseFloat(value) : value;
      updated[index] = field === 'quantity'
        ? { ...currentItem, quantity: numericValue }
        : { ...currentItem, unitPrice: numericValue };
    }
    setSaleItems(updated);
  };

  const calculateTotal = () => {
    return saleItems.reduce((total, item) => total + (item.quantity * item.unitPrice), 0);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const hasInvalidItem = saleItems.some(item => !item.productId || item.quantity <= 0 || item.unitPrice < 0);

    if (saleItems.length === 0 || hasInvalidItem) {
      alert('Adicione pelo menos um produto com quantidade maior que zero e valor unitario valido');
      return;
    }

    if (formData.customerType === 'atacado' && !formData.customerId) {
      alert('Selecione o cliente atacadista');
      return;
    }

    const saleData = {
      id: String(Math.max(0, ...sales.map(sale => Number(sale.id) || 0)) + 1),
      date: formData.date,
      customerType: formData.customerType,
      customerId: formData.customerType === 'atacado' ? formData.customerId : undefined,
      items: saleItems,
      total: calculateTotal(),
    };

    addSale(saleData);
    handleCloseModal();
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setFormData({
      date: new Date().toISOString().slice(0, 10),
      customerType: 'balcao',
      customerId: '',
    });
    setSaleItems([]);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-foreground">Vendas</h1>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus className="w-4 h-4" />
          Nova Venda
        </Button>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-secondary">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Data</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Tipo</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Cliente</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Itens</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {sales.map((sale) => {
                const customer = customers.find(c => c.id === sale.customerId);
                return (
                  <tr key={sale.id} className="hover:bg-secondary/50">
                    <td className="px-6 py-4 text-sm text-foreground">
                      {new Date(sale.date).toLocaleDateString('pt-BR')}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        sale.customerType === 'atacado'
                          ? 'bg-primary/20 text-primary'
                          : 'bg-secondary text-foreground'
                      }`}>
                        {sale.customerType === 'atacado' ? 'Atacado' : 'Balcão'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">
                      {customer?.name || 'Cliente Balcão'}
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{sale.items.length} produto(s)</td>
                    <td className="px-6 py-4 text-sm font-medium text-primary">
                      R$ {sale.total.toFixed(2)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {sales.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Nenhuma venda registrada</p>
            </div>
          )}
        </div>
      </Card>

      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title="Nova Venda"
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Data da Venda"
            type="date"
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            required
          />
          <Select
            label="Tipo de Cliente"
            value={formData.customerType}
            onChange={(e) => setFormData({ ...formData, customerType: e.target.value as 'balcao' | 'atacado' })}
            options={[
              { value: 'balcao', label: 'Cliente Balcão' },
              { value: 'atacado', label: 'Atacado' },
            ]}
            required
          />
          {formData.customerType === 'atacado' && (
            <Select
              label="Cliente"
              value={formData.customerId}
              onChange={(e) => setFormData({ ...formData, customerId: e.target.value })}
              options={[
                { value: '', label: 'Selecione um cliente' },
                ...customers.filter(c => c.type === 'atacado').map(c => ({ value: c.id, label: c.name })),
              ]}
              required
            />
          )}

          <div>
            <div className="flex justify-between items-center mb-3">
              <p className="block text-sm font-medium text-foreground">Produtos</p>
              <Button type="button" size="sm" onClick={handleAddItem}>
                <Plus className="w-4 h-4" />
                Adicionar
              </Button>
            </div>

            <div className="space-y-3">
              {saleItems.map((item, index) => (
                <div key={index} className="flex gap-3 items-end">
                  <div className="flex-1">
                    <Select
                      value={item.productId}
                      onChange={(e) => handleItemChange(index, 'productId', e.target.value)}
                      options={[
                        { value: '', label: 'Selecione um produto' },
                        ...products.map(p => ({ value: p.id, label: p.name })),
                      ]}
                      required
                    />
                  </div>
                  <div className="w-24">
                    <Input
                      type="number"
                      min="0.01"
                      step="0.01"
                      placeholder="Qtd."
                      value={item.quantity || ''}
                      onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                      required
                    />
                  </div>
                  <div className="w-32">
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="Preço"
                      value={item.unitPrice || ''}
                      onChange={(e) => handleItemChange(index, 'unitPrice', e.target.value)}
                      required
                    />
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    onClick={() => handleRemoveItem(index)}
                    aria-label={`Remover produto ${index + 1}`}
                    title="Remover produto"
                  >
                    <Trash2 aria-hidden="true" className="w-4 h-4" />
                  </Button>
                </div>
              ))}

              {saleItems.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">
                  Nenhum produto adicionado
                </p>
              )}
            </div>
          </div>

          {saleItems.length > 0 && (
            <div className="p-4 bg-primary/10 rounded-lg">
              <p className="text-lg font-bold text-primary">
                Total: R$ {calculateTotal().toFixed(2)}
              </p>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <Button type="submit" className="flex-1">
              Registrar Venda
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
