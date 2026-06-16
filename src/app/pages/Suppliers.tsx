import { useState } from 'react';
import { useData } from '../context/DataContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { Card } from '../components/ui/Card';
import { Plus, Edit, Trash2 } from 'lucide-react';

export const Suppliers = () => {
  const { suppliers, addSupplier, updateSupplier, deleteSupplier, ingredients } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    cnpj: '',
    phone: '',
    email: '',
    address: '',
    ingredients: [] as string[],
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const supplierData = {
      id: editingSupplier || Date.now().toString(),
      ...formData,
    };

    if (editingSupplier) {
      updateSupplier(editingSupplier, supplierData);
    } else {
      addSupplier(supplierData);
    }

    handleCloseModal();
  };

  const handleEdit = (id: string) => {
    const supplier = suppliers.find(s => s.id === id);
    if (supplier) {
      setFormData(supplier);
      setEditingSupplier(id);
      setIsModalOpen(true);
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este fornecedor?')) {
      deleteSupplier(id);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingSupplier(null);
    setFormData({
      name: '',
      cnpj: '',
      phone: '',
      email: '',
      address: '',
      ingredients: [],
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-foreground">Fornecedores</h1>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus className="w-4 h-4" />
          Novo Fornecedor
        </Button>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-secondary">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Nome</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">CNPJ</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Telefone</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">E-mail</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {suppliers.map((supplier) => (
                <tr key={supplier.id} className="hover:bg-secondary/50">
                  <td className="px-6 py-4 text-sm font-medium text-foreground">{supplier.name}</td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{supplier.cnpj}</td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{supplier.phone}</td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{supplier.email}</td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleEdit(supplier.id)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDelete(supplier.id)}
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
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
        title={editingSupplier ? 'Editar Fornecedor' : 'Novo Fornecedor'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Nome do Fornecedor"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
          <Input
            label="CNPJ"
            value={formData.cnpj}
            onChange={(e) => setFormData({ ...formData, cnpj: e.target.value })}
            required
          />
          <Input
            label="Telefone"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            required
          />
          <Input
            label="E-mail"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
          />
          <Input
            label="Endereço"
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            required
          />
          <div>
            <label className="block text-sm mb-2 text-foreground font-medium">Ingredientes Fornecidos</label>
            <div className="max-h-40 overflow-y-auto border border-border rounded-lg p-3 space-y-2">
              {ingredients.map((ingredient) => (
                <div key={ingredient.id} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id={`ingredient-${ingredient.id}`}
                    checked={formData.ingredients.includes(ingredient.id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setFormData({ ...formData, ingredients: [...formData.ingredients, ingredient.id] });
                      } else {
                        setFormData({ ...formData, ingredients: formData.ingredients.filter(id => id !== ingredient.id) });
                      }
                    }}
                    className="w-4 h-4 text-primary border-border rounded focus:ring-ring"
                  />
                  <label htmlFor={`ingredient-${ingredient.id}`} className="text-sm text-foreground">
                    {ingredient.name}
                  </label>
                </div>
              ))}
            </div>
          </div>
          <div className="flex gap-3 pt-4">
            <Button type="submit" className="flex-1">
              {editingSupplier ? 'Atualizar' : 'Salvar'}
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
