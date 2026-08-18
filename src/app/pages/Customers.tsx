import { Edit, Plus, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Modal } from '../components/ui/Modal';
import { Select } from '../components/ui/select';
import { useData } from '../context/useData';

interface CustomerFormData {
  customerTypeId: string;
  name: string;
  cpf: string;
  cnpj: string;
  phone: string;
}

const createEmptyForm = (customerTypeId: string): CustomerFormData => ({
  customerTypeId,
  name: '',
  cpf: '',
  cnpj: '',
  phone: '',
});

const onlyDigits = (value: string, limit: number) =>
  value.replace(/\D/g, '').slice(0, limit);

const formatCpf = (value: string) => {
  const digits = onlyDigits(value, 11);
  if (!digits) return '-';

  return digits
    .replace(/^(\d{3})(\d)/, '$1.$2')
    .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
};

const formatCnpj = (value: string) => {
  const digits = onlyDigits(value, 14);
  if (!digits) return '-';

  return digits
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d{1,2})$/, '$1-$2');
};

export const Customers = () => {
  const {
    customers,
    customerTypes,
    customerPhones,
    addCustomer,
    updateCustomer,
    deleteCustomer,
  } = useData();
  const defaultCustomerTypeId = customerTypes[0]?.id ?? '';
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCustomerId, setEditingCustomerId] = useState<string | null>(null);
  const [formData, setFormData] = useState<CustomerFormData>(() =>
    createEmptyForm(defaultCustomerTypeId),
  );

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingCustomerId(null);
    setFormData(createEmptyForm(defaultCustomerTypeId));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const customer = {
      id:
        editingCustomerId ??
        String(Math.max(0, ...customers.map((item) => Number(item.id) || 0)) + 1),
      customerTypeId: formData.customerTypeId,
      name: formData.name.trim(),
      cpf: onlyDigits(formData.cpf, 11),
      cnpj: onlyDigits(formData.cnpj, 14),
    };

    if (editingCustomerId) {
      updateCustomer(editingCustomerId, customer, formData.phone);
    } else {
      addCustomer(customer, formData.phone);
    }

    handleCloseModal();
  };

  const handleEdit = (id: string) => {
    const customer = customers.find((item) => item.id === id);
    if (!customer) return;

    const phone = customerPhones.find((item) => item.customerId === id)?.phone ?? '';
    setFormData({
      customerTypeId: customer.customerTypeId,
      name: customer.name,
      cpf: customer.cpf,
      cnpj: customer.cnpj,
      phone,
    });
    setEditingCustomerId(id);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este cliente?')) {
      deleteCustomer(id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Clientes</h1>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus aria-hidden="true" className="h-4 w-4" />
          Novo Cliente
        </Button>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <caption className="sr-only">Clientes cadastrados</caption>
            <thead className="bg-secondary">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-sm font-semibold text-foreground">Nome</th>
                <th scope="col" className="px-6 py-3 text-left text-sm font-semibold text-foreground">Tipo</th>
                <th scope="col" className="px-6 py-3 text-left text-sm font-semibold text-foreground">CPF</th>
                <th scope="col" className="px-6 py-3 text-left text-sm font-semibold text-foreground">CNPJ</th>
                <th scope="col" className="px-6 py-3 text-left text-sm font-semibold text-foreground">Telefone</th>
                <th scope="col" className="px-6 py-3 text-left text-sm font-semibold text-foreground">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {customers.map((customer) => {
                const customerType = customerTypes.find(
                  (item) => item.id === customer.customerTypeId,
                );
                const phone = customerPhones.find(
                  (item) => item.customerId === customer.id,
                )?.phone;
                const isWholesale = customerType?.name.toLocaleLowerCase('pt-BR') === 'atacado';

                return (
                  <tr key={customer.id} className="hover:bg-secondary/50">
                    <td className="px-6 py-4 text-sm font-medium text-foreground">{customer.name}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-2 py-1 text-xs ${
                          isWholesale
                            ? 'bg-primary/20 text-primary'
                            : 'bg-secondary text-foreground'
                        }`}
                      >
                        {customerType?.name ?? 'Não informado'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{formatCpf(customer.cpf)}</td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{formatCnpj(customer.cnpj)}</td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{phone || '-'}</td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleEdit(customer.id)}
                          aria-label={`Editar ${customer.name}`}
                          title="Editar cliente"
                        >
                          <Edit aria-hidden="true" className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDelete(customer.id)}
                          disabled={customer.id === '1'}
                          aria-label={`Excluir ${customer.name}`}
                          title="Excluir cliente"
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
          {customers.length === 0 && (
            <div className="py-12 text-center">
              <p className="text-muted-foreground">Nenhum cliente cadastrado</p>
            </div>
          )}
        </div>
      </Card>

      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingCustomerId ? 'Editar Cliente' : 'Novo Cliente'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Select
            label="Tipo de Cliente"
            value={formData.customerTypeId}
            onChange={(event) =>
              setFormData((current) => ({
                ...current,
                customerTypeId: event.target.value,
              }))
            }
            options={[
              { value: '', label: 'Selecione o tipo' },
              ...customerTypes.map((item) => ({ value: item.id, label: item.name })),
            ]}
            required
          />
          <Input
            autoFocus
            label="Nome"
            value={formData.name}
            onChange={(event) =>
              setFormData((current) => ({ ...current, name: event.target.value }))
            }
            required
          />
          <Input
            label="CPF"
            inputMode="numeric"
            maxLength={11}
            pattern="[0-9]{11}"
            placeholder="Somente os 11 dígitos"
            value={formData.cpf}
            onChange={(event) =>
              setFormData((current) => ({
                ...current,
                cpf: onlyDigits(event.target.value, 11),
              }))
            }
          />
          <Input
            label="CNPJ"
            inputMode="numeric"
            maxLength={14}
            pattern="[0-9]{14}"
            placeholder="Somente os 14 dígitos"
            value={formData.cnpj}
            onChange={(event) =>
              setFormData((current) => ({
                ...current,
                cnpj: onlyDigits(event.target.value, 14),
              }))
            }
          />
          <Input
            label="Telefone"
            type="tel"
            value={formData.phone}
            onChange={(event) =>
              setFormData((current) => ({ ...current, phone: event.target.value }))
            }
          />
          <div className="flex gap-3 pt-4">
            <Button type="submit" className="flex-1">
              {editingCustomerId ? 'Atualizar' : 'Salvar'}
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
