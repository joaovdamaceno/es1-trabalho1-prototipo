import { useState } from 'react';
import { useData } from '../context/useData';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Select } from '../components/ui/select';
import { Modal } from '../components/ui/Modal';
import { Card, CardHeader } from '../components/ui/card';
import { Plus, Edit, Trash2 } from 'lucide-react';

export const Losses = () => {
  const { losses, products, lossTypes, addLoss, updateLoss, deleteLoss } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLoss, setEditingLoss] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().slice(0, 10),
    productId: '',
    quantity: '',
    lossTypeId: '',
    observation: '',
  });

  const totalLosses = losses.reduce((sum, loss) => sum + loss.quantity, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const quantity = parseFloat(formData.quantity);
    if (!formData.productId || !formData.lossTypeId || quantity <= 0) {
      alert('Informe produto, tipo de perda e quantidade perdida maior que zero');
      return;
    }

    const lossData = {
      id: editingLoss || String(Math.max(0, ...losses.map(loss => Number(loss.id) || 0)) + 1),
      date: formData.date,
      productId: formData.productId,
      quantity,
      lossTypeId: formData.lossTypeId,
      observation: formData.observation,
    };

    if (editingLoss) {
      updateLoss(editingLoss, lossData);
    } else {
      addLoss(lossData);
    }

    handleCloseModal();
  };

  const handleEdit = (id: string) => {
    const loss = losses.find(l => l.id === id);
    if (loss) {
      setFormData({
        date: loss.date,
        productId: loss.productId,
        quantity: loss.quantity.toString(),
        lossTypeId: loss.lossTypeId,
        observation: loss.observation,
      });
      setEditingLoss(id);
      setIsModalOpen(true);
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este registro de perda?')) {
      deleteLoss(id);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingLoss(null);
    setFormData({
      date: new Date().toISOString().slice(0, 10),
      productId: '',
      quantity: '',
      lossTypeId: '',
      observation: '',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-foreground">Perdas de Produtos</h1>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus className="w-4 h-4" />
          Nova Perda
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <h3 className="font-semibold text-foreground">Resumo de Perdas</h3>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Total de Perdas no Período</p>
              <p className="text-2xl font-bold text-destructive">{totalLosses} unidades</p>
            </div>
          </div>
        </CardHeader>
      </Card>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-secondary">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Data</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Produto</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Quantidade</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Tipo de Perda</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Observação</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {losses.map((loss) => {
                const product = products.find(p => p.id === loss.productId);
                const lossType = lossTypes.find(lt => lt.id === loss.lossTypeId);
                return (
                  <tr key={loss.id} className="hover:bg-secondary/50">
                    <td className="px-6 py-4 text-sm text-foreground">
                      {new Date(loss.date).toLocaleDateString('pt-BR')}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-foreground">{product?.name || 'N/A'}</td>
                    <td className="px-6 py-4 text-sm text-destructive font-medium">{loss.quantity}</td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{lossType?.name || 'N/A'}</td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{loss.observation}</td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleEdit(loss.id)}
                          aria-label={`Editar perda de ${product?.name ?? 'produto'}`}
                          title="Editar perda"
                        >
                          <Edit aria-hidden="true" className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDelete(loss.id)}
                          aria-label={`Excluir perda de ${product?.name ?? 'produto'}`}
                          title="Excluir perda"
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
          {losses.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Nenhuma perda registrada</p>
            </div>
          )}
        </div>
      </Card>

      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingLoss ? 'Editar Perda' : 'Nova Perda'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Data da Perda"
            type="date"
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            required
          />
          <Select
            label="Produto"
            value={formData.productId}
            onChange={(e) => setFormData({ ...formData, productId: e.target.value })}
            options={[
              { value: '', label: 'Selecione um produto' },
              ...products.map(p => ({ value: p.id, label: p.name })),
            ]}
            required
          />
          <Input
            label="Quantidade Perdida"
            type="number"
            min="0.01"
            step="0.01"
            value={formData.quantity}
            onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
            required
          />
          <Select
            label="Tipo de Perda"
            value={formData.lossTypeId}
            onChange={(e) => setFormData({ ...formData, lossTypeId: e.target.value })}
            options={[
              { value: '', label: 'Selecione um tipo' },
              ...lossTypes.filter(lt => lt.active).map(lt => ({ value: lt.id, label: lt.name })),
            ]}
            required
          />
          <div>
            <label className="mb-1.5 block text-sm text-foreground" htmlFor="loss-observation">
              Observação
            </label>
            <textarea
              id="loss-observation"
              className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring"
              value={formData.observation}
              onChange={(e) => setFormData({ ...formData, observation: e.target.value })}
              rows={3}
            />
          </div>
          <div className="flex gap-3 pt-4">
            <Button type="submit" className="flex-1">
              {editingLoss ? 'Atualizar' : 'Salvar'}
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
