import { useState } from 'react';
import { useData } from '../context/useData';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Select } from '../components/ui/select';
import { Modal } from '../components/ui/Modal';
import { Card } from '../components/ui/card';
import { Plus, Edit, Trash2 } from 'lucide-react';

export const Customers = () => {
  const { customers, addCustomer, updateCustomer, deleteCustomer } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    type: 'balcao' as 'balcao' | 'atacado',
    document: '',
    phone: '',
    email: '',
    address: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const customerData = {
      id: editingCustomer || String(Math.max(0, ...customers.map(customer => Number(customer.id) || 0)) + 1),
      ...formData,
    };

    if (editingCustomer) {
      updateCustomer(editingCustomer, customerData);
    } else {
      addCustomer(customerData);
    }

    handleCloseModal();
  };

  const handleEdit = (id: string) => {
    const customer = customers.find(c => c.id === id);
    if (customer) {
      setFormData(customer);
      setEditingCustomer(id);
      setIsModalOpen(true);
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este cliente?')) {
      deleteCustomer(id);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingCustomer(null);
    setFormData({
      name: '',
      type: 'balcao',
      document: '',
      phone: '',
      email: '',
      address: '',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-foreground">Clientes</h1>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus className="w-4 h-4" />
          Novo Cliente
        </Button>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-secondary">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Nome</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Tipo</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Documento</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Telefone</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">E-mail</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {customers.map((customer) => (
                <tr key={customer.id} className="hover:bg-secondary/50">
                  <td className="px-6 py-4 text-sm font-medium text-foreground">{customer.name}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      customer.type === 'atacado'
                        ? 'bg-primary/20 text-primary'
                        : 'bg-secondary text-foreground'
                    }`}>
                      {customer.type === 'atacado' ? 'Atacado' : 'Balcão'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{customer.document || '-'}</td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{customer.phone || '-'}</td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{customer.email || '-'}</td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleEdit(customer.id)}
                        aria-label={`Editar ${customer.name}`}
                        title="Editar cliente"
                      >
                        <Edit aria-hidden="true" className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDelete(customer.id)}
                        disabled={customer.id === '1'}
                        aria-label={`Excluir ${customer.name}`}
                        title="Excluir cliente"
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
        title={editingCustomer ? 'Editar Cliente' : 'Novo Cliente'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Nome do Cliente"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
          <Select
            label="Tipo de Cliente"
            value={formData.type}
            onChange={(e) => setFormData({ ...formData, type: e.target.value as 'balcao' | 'atacado' })}
            options={[
              { value: 'balcao', label: 'Balcão' },
              { value: 'atacado', label: 'Atacado' },
            ]}
            required
          />
          <Input
            label="Documento (CPF/CNPJ)"
            value={formData.document}
            onChange={(e) => setFormData({ ...formData, document: e.target.value })}
          />
          <Input
            label="Telefone"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          />
          <Input
            label="E-mail"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          />
          <Input
            label="Endereço"
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
          />
          <div className="flex gap-3 pt-4">
            <Button type="submit" className="flex-1">
              {editingCustomer ? 'Atualizar' : 'Salvar'}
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
