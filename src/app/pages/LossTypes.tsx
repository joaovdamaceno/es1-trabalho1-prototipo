import { useState, type FormEvent } from 'react';
import { Edit, Plus, Trash2 } from 'lucide-react';

import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Modal } from '../components/ui/Modal';
import { useData } from '../context/useData';

export const LossTypes = () => {
  const { lossTypes, addLossType, updateLossType, deleteLossType } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLossType, setEditingLossType] = useState<string | null>(null);
  const [name, setName] = useState('');

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingLossType(null);
    setName('');
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const normalizedName = name.trim();
    if (!normalizedName) {
      window.alert('Informe o nome do tipo de perda.');
      return;
    }

    const lossType = {
      id:
        editingLossType ??
        String(Math.max(0, ...lossTypes.map((item) => Number(item.id) || 0)) + 1),
      name: normalizedName,
    };

    if (editingLossType) {
      updateLossType(editingLossType, lossType);
    } else {
      addLossType(lossType);
    }

    closeModal();
  };

  const editLossType = (id: string) => {
    const lossType = lossTypes.find((item) => item.id === id);
    if (!lossType) {
      return;
    }

    setName(lossType.name);
    setEditingLossType(id);
    setIsModalOpen(true);
  };

  const removeLossType = (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este tipo de perda?')) {
      deleteLossType(id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-foreground">Tipos de Perda</h1>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus className="h-4 w-4" />
          Novo Tipo de Perda
        </Button>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-secondary">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Nome</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {lossTypes.map((lossType) => (
                <tr key={lossType.id} className="hover:bg-secondary/50">
                  <td className="px-6 py-4 text-sm font-medium text-foreground">{lossType.name}</td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => editLossType(lossType.id)}
                        aria-label={`Editar ${lossType.name}`}
                        title="Editar tipo de perda"
                      >
                        <Edit aria-hidden="true" className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => removeLossType(lossType.id)}
                        aria-label={`Excluir ${lossType.name}`}
                        title="Excluir tipo de perda"
                      >
                        <Trash2 aria-hidden="true" className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {lossTypes.length === 0 && (
            <div className="px-6 py-12 text-center">
              <p className="text-muted-foreground">Nenhum tipo de perda cadastrado</p>
            </div>
          )}
        </div>
      </Card>

      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={editingLossType ? 'Editar Tipo de Perda' : 'Novo Tipo de Perda'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Nome do Tipo de Perda"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
          <div className="flex gap-3 pt-4">
            <Button type="submit" className="flex-1">
              {editingLossType ? 'Atualizar' : 'Salvar'}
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
