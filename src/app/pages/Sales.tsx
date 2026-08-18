import { Plus, Trash2 } from 'lucide-react';
import { useRef, useState, type FormEvent } from 'react';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Modal } from '../components/ui/Modal';
import { Select } from '../components/ui/select';
import type { SaleItem } from '../context/DataContext';
import { calculateSaleTotal } from '../context/domainCalculations';
import { useData } from '../context/useData';

const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

const getToday = () => {
  const date = new Date();
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 10);
};

const formatDate = (value: string) =>
  new Date(`${value}T00:00:00`).toLocaleDateString('pt-BR');

export const Sales = () => {
  const { sales, products, customers, customerTypes, addSale } = useData();
  const defaultCustomerId = customers[0]?.id ?? '';
  const draftItemCounter = useRef(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    date: getToday(),
    customerId: defaultCustomerId,
  });
  const [saleItems, setSaleItems] = useState<SaleItem[]>([]);

  const handleAddItem = () => {
    draftItemCounter.current += 1;
    setSaleItems((current) => [
      ...current,
      {
        id: `draft-${draftItemCounter.current}`,
        productId: '',
        quantity: 1,
        unitPrice: 0,
      },
    ]);
  };

  const handleRemoveItem = (id: string) => {
    setSaleItems((current) => current.filter((item) => item.id !== id));
  };

  const handleItemChange = (
    id: string,
    field: 'productId' | 'quantity' | 'unitPrice',
    value: string,
  ) => {
    setSaleItems((current) =>
      current.map((item) => {
        if (item.id !== id) return item;

        if (field === 'productId') {
          const product = products.find((candidate) => candidate.id === value);
          return { ...item, productId: value, unitPrice: product?.salePrice ?? 0 };
        }

        const numericValue = Number(value);
        return field === 'quantity'
          ? { ...item, quantity: numericValue }
          : { ...item, unitPrice: numericValue };
      }),
    );
  };

  const total = calculateSaleTotal({ items: saleItems });

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setFormData({ date: getToday(), customerId: defaultCustomerId });
    setSaleItems([]);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const hasInvalidItem = saleItems.some(
      (item) =>
        !item.productId ||
        !Number.isInteger(item.quantity) ||
        item.quantity <= 0 ||
        !Number.isFinite(item.unitPrice) ||
        item.unitPrice < 0,
    );

    if (saleItems.length === 0 || hasInvalidItem) {
      window.alert(
        'Adicione pelo menos um produto com quantidade inteira positiva e preço unitário válido.',
      );
      return;
    }

    if (!formData.customerId) {
      window.alert('Selecione o cliente da venda.');
      return;
    }

    const nextSaleId = Math.max(0, ...sales.map((sale) => Number(sale.id) || 0)) + 1;
    const firstItemId =
      Math.max(
        0,
        ...sales.flatMap((sale) => sale.items.map((item) => Number(item.id) || 0)),
      ) + 1;

    addSale({
      id: String(nextSaleId),
      date: formData.date,
      customerId: formData.customerId,
      items: saleItems.map((item, index) => ({
        id: String(firstItemId + index),
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
      })),
    });
    handleCloseModal();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Vendas</h1>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus aria-hidden="true" className="h-4 w-4" />
          Nova Venda
        </Button>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <caption className="sr-only">Vendas registradas</caption>
            <thead className="bg-secondary">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-sm font-semibold text-foreground">Data</th>
                <th scope="col" className="px-6 py-3 text-left text-sm font-semibold text-foreground">Tipo</th>
                <th scope="col" className="px-6 py-3 text-left text-sm font-semibold text-foreground">Cliente</th>
                <th scope="col" className="px-6 py-3 text-left text-sm font-semibold text-foreground">Itens</th>
                <th scope="col" className="px-6 py-3 text-left text-sm font-semibold text-foreground">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {sales.map((sale) => {
                const customer = customers.find((item) => item.id === sale.customerId);
                const customerType = customerTypes.find(
                  (item) => item.id === customer?.customerTypeId,
                );
                const isWholesale = customerType?.name.toLocaleLowerCase('pt-BR') === 'atacado';

                return (
                  <tr key={sale.id} className="hover:bg-secondary/50">
                    <td className="px-6 py-4 text-sm text-foreground">{formatDate(sale.date)}</td>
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
                    <td className="px-6 py-4 text-sm text-muted-foreground">
                      {customer?.name ?? 'Cliente não encontrado'}
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">
                      {sale.items.length} {sale.items.length === 1 ? 'item' : 'itens'}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-primary">
                      {currencyFormatter.format(calculateSaleTotal(sale))}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {sales.length === 0 && (
            <div className="py-12 text-center">
              <p className="text-muted-foreground">Nenhuma venda registrada</p>
            </div>
          )}
        </div>
      </Card>

      <Modal isOpen={isModalOpen} onClose={handleCloseModal} title="Nova Venda" size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            autoFocus
            label="Data da Venda"
            type="date"
            value={formData.date}
            onChange={(event) =>
              setFormData((current) => ({ ...current, date: event.target.value }))
            }
            required
          />
          <Select
            label="Cliente"
            value={formData.customerId}
            onChange={(event) =>
              setFormData((current) => ({ ...current, customerId: event.target.value }))
            }
            options={[
              { value: '', label: 'Selecione um cliente' },
              ...customers.map((customer) => ({ value: customer.id, label: customer.name })),
            ]}
            required
          />

          <div>
            <div className="mb-3 flex items-center justify-between">
              <p className="block text-sm font-medium text-foreground">Produtos</p>
              <Button type="button" size="sm" onClick={handleAddItem}>
                <Plus aria-hidden="true" className="h-4 w-4" />
                Adicionar
              </Button>
            </div>

            <div className="space-y-3">
              {saleItems.map((item, index) => (
                <div key={item.id} className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_7rem_9rem_auto] sm:items-end">
                  <Select
                    label={`Produto ${index + 1}`}
                    value={item.productId}
                    onChange={(event) =>
                      handleItemChange(item.id, 'productId', event.target.value)
                    }
                    options={[
                      { value: '', label: 'Selecione um produto' },
                      ...products.map((product) => ({ value: product.id, label: product.name })),
                    ]}
                    required
                  />
                  <Input
                    label={`Quantidade ${index + 1}`}
                    type="number"
                    min="1"
                    step="1"
                    value={item.quantity || ''}
                    onChange={(event) =>
                      handleItemChange(item.id, 'quantity', event.target.value)
                    }
                    required
                  />
                  <Input
                    label={`Preço unitário ${index + 1}`}
                    type="number"
                    min="0"
                    step="0.01"
                    value={item.unitPrice || ''}
                    onChange={(event) =>
                      handleItemChange(item.id, 'unitPrice', event.target.value)
                    }
                    required
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    onClick={() => handleRemoveItem(item.id)}
                    aria-label={`Remover produto ${index + 1}`}
                    title="Remover produto"
                    className="mb-0.5"
                  >
                    <Trash2 aria-hidden="true" className="h-4 w-4" />
                  </Button>
                </div>
              ))}

              {saleItems.length === 0 && (
                <p className="py-4 text-center text-sm text-muted-foreground">
                  Nenhum produto adicionado
                </p>
              )}
            </div>
          </div>

          {saleItems.length > 0 && (
            <div className="rounded-lg bg-primary/10 p-4">
              <p className="text-lg font-bold text-primary">
                Total: {currencyFormatter.format(total)}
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
