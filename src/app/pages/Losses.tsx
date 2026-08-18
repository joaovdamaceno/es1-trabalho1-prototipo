import { useState, type FormEvent } from 'react';
import { Edit, Plus, Trash2 } from 'lucide-react';

import { Button } from '../components/ui/button';
import { Card, CardHeader } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Modal } from '../components/ui/Modal';
import { Select } from '../components/ui/select';
import { useData } from '../context/useData';

interface LossForm {
  date: string;
  productId: string;
  quantity: string;
  lossTypeId: string;
}

const today = () => {
  const date = new Date();
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 10);
};

const createEmptyForm = (): LossForm => ({
  date: today(),
  productId: '',
  quantity: '',
  lossTypeId: '',
});

const formatDate = (value: string) => {
  const [year, month, day] = value.slice(0, 10).split('-');
  return year && month && day ? `${day}/${month}/${year}` : value;
};

export const Losses = () => {
  const { losses, products, lossTypes, addLoss, updateLoss, deleteLoss } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLoss, setEditingLoss] = useState<string | null>(null);
  const [formData, setFormData] = useState<LossForm>(createEmptyForm);

  const totalLosses = losses.reduce((total, loss) => total + loss.quantity, 0);

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingLoss(null);
    setFormData(createEmptyForm());
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const quantity = Number(formData.quantity);
    if (
      !formData.date ||
      !formData.productId ||
      !formData.lossTypeId ||
      !Number.isInteger(quantity) ||
      quantity <= 0
    ) {
      window.alert('Informe data, produto, tipo de perda e uma quantidade inteira maior que zero.');
      return;
    }

    const loss = {
      id:
        editingLoss ??
        String(Math.max(0, ...losses.map((item) => Number(item.id) || 0)) + 1),
      date: formData.date,
      productId: formData.productId,
      quantity,
      lossTypeId: formData.lossTypeId,
    };

    if (editingLoss) {
      updateLoss(editingLoss, loss);
    } else {
      addLoss(loss);
    }

    closeModal();
  };

  const editLoss = (id: string) => {
    const loss = losses.find((item) => item.id === id);
    if (!loss) {
      return;
    }

    setFormData({
      date: loss.date,
      productId: loss.productId,
      quantity: loss.quantity.toString(),
      lossTypeId: loss.lossTypeId,
    });
    setEditingLoss(id);
    setIsModalOpen(true);
  };

  const removeLoss = (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este registro de perda?')) {
      deleteLoss(id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-foreground">Perdas de Produtos</h1>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus className="h-4 w-4" />
          Nova Perda
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-semibold text-foreground">Resumo de Perdas</h2>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Total de perdas no período</p>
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
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Tipo de perda</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {losses.map((loss) => {
                const product = products.find((item) => item.id === loss.productId);
                const lossType = lossTypes.find((item) => item.id === loss.lossTypeId);

                return (
                  <tr key={loss.id} className="hover:bg-secondary/50">
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-foreground">
                      {formatDate(loss.date)}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-foreground">
                      {product?.name ?? 'Produto não encontrado'}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-destructive">
                      {loss.quantity}
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">
                      {lossType?.name ?? 'Tipo não encontrado'}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => editLoss(loss.id)}
                          aria-label={`Editar perda de ${product?.name ?? 'produto'}`}
                          title="Editar perda"
                        >
                          <Edit aria-hidden="true" className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => removeLoss(loss.id)}
                          aria-label={`Excluir perda de ${product?.name ?? 'produto'}`}
                          title="Excluir perda"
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

          {losses.length === 0 && (
            <div className="px-6 py-12 text-center">
              <p className="text-muted-foreground">Nenhuma perda registrada</p>
            </div>
          )}
        </div>
      </Card>

      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={editingLoss ? 'Editar Perda' : 'Nova Perda'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Data da Perda"
            type="date"
            value={formData.date}
            onChange={(event) => setFormData({ ...formData, date: event.target.value })}
            required
          />
          <Select
            label="Produto"
            value={formData.productId}
            onChange={(event) => setFormData({ ...formData, productId: event.target.value })}
            options={[
              { value: '', label: 'Selecione um produto' },
              ...products.map((product) => ({ value: product.id, label: product.name })),
            ]}
            required
          />
          <Input
            label="Quantidade Perdida"
            type="number"
            min="1"
            step="1"
            value={formData.quantity}
            onChange={(event) => setFormData({ ...formData, quantity: event.target.value })}
            required
          />
          <Select
            label="Tipo de Perda"
            value={formData.lossTypeId}
            onChange={(event) => setFormData({ ...formData, lossTypeId: event.target.value })}
            options={[
              { value: '', label: 'Selecione um tipo' },
              ...lossTypes.map((lossType) => ({ value: lossType.id, label: lossType.name })),
            ]}
            required
          />
          <div className="flex gap-3 pt-4">
            <Button type="submit" className="flex-1">
              {editingLoss ? 'Atualizar' : 'Salvar'}
            </Button>
            <Button type="button" variant="secondary" onClick={closeModal} className="flex-1">
              Cancelar
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
