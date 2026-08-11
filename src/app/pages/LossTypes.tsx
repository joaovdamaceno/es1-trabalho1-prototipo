import { useState } from 'react';
import { useData } from '../context/useData';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Modal } from '../components/ui/Modal';
import { Card } from '../components/ui/card';
import { Plus, Edit, Trash2 } from 'lucide-react';

export const LossTypes = () => {
  const { lossTypes, addLossType, updateLossType, deleteLossType } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLossType, setEditingLossType] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    active: true,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const lossTypeData = {
      id: editingLossType || String(Math.max(0, ...lossTypes.map(lossType => Number(lossType.id) || 0)) + 1),
      ...formData,
    };

    if (editingLossType) {
      updateLossType(editingLossType, lossTypeData);
    } else {
      addLossType(lossTypeData);
    }

    handleCloseModal();
  };

  const handleEdit = (id: string) => {
    const lossType = lossTypes.find(lt => lt.id === id);
    if (lossType) {
      setFormData(lossType);
      setEditingLossType(id);
      setIsModalOpen(true);
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este tipo de perda?')) {
      deleteLossType(id);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingLossType(null);
    setFormData({
      name: '',
      description: '',
      active: true,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-foreground">Tipos de Perda</h1>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus className="w-4 h-4" />
          Novo Tipo de Perda
        </Button>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-secondary">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Nome</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Descrição</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Status</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {lossTypes.map((lossType) => (
                <tr key={lossType.id} className="hover:bg-secondary/50">
                  <td className="px-6 py-4 text-sm font-medium text-foreground">{lossType.name}</td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{lossType.description}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      lossType.active
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {lossType.active ? 'Ativo' : 'Inativo'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleEdit(lossType.id)}
                        aria-label={`Editar ${lossType.name}`}
                        title="Editar tipo de perda"
                      >
                        <Edit aria-hidden="true" className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDelete(lossType.id)}
                        aria-label={`Excluir ${lossType.name}`}
                        title="Excluir tipo de perda"
                      >
                        <Trash2 aria-hidden="true" className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingLossType ? 'Editar Tipo de Perda' : 'Novo Tipo de Perda'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Nome do Tipo de Perda"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
          <div>
            <label className="mb-1.5 block text-sm text-foreground" htmlFor="loss-type-description">
              Descrição
            </label>
            <textarea
              id="loss-type-description"
              className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
              required
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="active"
              checked={formData.active}
              onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
              className="w-4 h-4 text-primary border-border rounded focus:ring-ring"
            />
            <label htmlFor="active" className="text-sm text-foreground">Tipo ativo</label>
          </div>
          <div className="flex gap-3 pt-4">
            <Button type="submit" className="flex-1">
              {editingLossType ? 'Atualizar' : 'Salvar'}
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
