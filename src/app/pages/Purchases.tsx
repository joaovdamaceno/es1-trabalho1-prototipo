import { useState, type FormEvent } from 'react';
import { Plus, Trash2 } from 'lucide-react';

import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Modal } from '../components/ui/Modal';
import { Select } from '../components/ui/select';
import { useData } from '../context/useData';

interface PurchaseItemForm {
  ingredientId: string;
  quantity: string;
  unitPrice: string;
}

interface PurchaseForm {
  supplierId: string;
  date: string;
  items: PurchaseItemForm[];
}

const today = () => {
  const date = new Date();
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 10);
};

const createEmptyItem = (): PurchaseItemForm => ({
  ingredientId: '',
  quantity: '1',
  unitPrice: '',
});

const createEmptyForm = (): PurchaseForm => ({
  supplierId: '',
  date: today(),
  items: [createEmptyItem()],
});

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);

const formatDate = (value: string) => {
  const [year, month, day] = value.slice(0, 10).split('-');
  return year && month && day ? `${day}/${month}/${year}` : value;
};

export const Purchases = () => {
  const { purchases, ingredients, suppliers, addPurchase } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState<PurchaseForm>(createEmptyForm);

  const availableIngredients = formData.supplierId
    ? ingredients.filter((ingredient) => ingredient.supplierId === formData.supplierId)
    : [];

  const totalPrice = formData.items.reduce((total, item) => {
    const quantity = Number(item.quantity);
    const unitPrice = Number(item.unitPrice);
    const subtotal = quantity * unitPrice;

    return total + (
      Number.isInteger(quantity) &&
      quantity > 0 &&
      Number.isFinite(unitPrice) &&
      unitPrice > 0
        ? subtotal
        : 0
    );
  }, 0);

  const closeModal = () => {
    setIsModalOpen(false);
    setFormData(createEmptyForm());
  };

  const changeSupplier = (supplierId: string) => {
    setFormData((current) => ({
      ...current,
      supplierId,
      items: [createEmptyItem()],
    }));
  };

  const changeItem = (
    index: number,
    field: keyof PurchaseItemForm,
    value: string,
  ) => {
    setFormData((current) => ({
      ...current,
      items: current.items.map((item, itemIndex) => {
        if (itemIndex !== index) {
          return item;
        }

        if (field === 'ingredientId') {
          const ingredient = ingredients.find((candidate) => candidate.id === value);
          return {
            ...item,
            ingredientId: value,
            unitPrice: ingredient ? ingredient.referencePrice.toString() : '',
          };
        }

        return { ...item, [field]: value };
      }),
    }));
  };

  const addItem = () => {
    setFormData((current) => ({
      ...current,
      items: [...current.items, createEmptyItem()],
    }));
  };

  const removeItem = (index: number) => {
    setFormData((current) => ({
      ...current,
      items: current.items.filter((_, itemIndex) => itemIndex !== index),
    }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const normalizedItems = formData.items.map((item) => ({
      ingredientId: item.ingredientId,
      quantity: Number(item.quantity),
      unitPrice: Number(item.unitPrice),
    }));
    const hasInvalidItem = normalizedItems.some(
      (item) =>
        !item.ingredientId ||
        !Number.isInteger(item.quantity) ||
        item.quantity <= 0 ||
        !Number.isFinite(item.unitPrice) ||
        item.unitPrice <= 0,
    );

    if (!formData.supplierId || !formData.date || normalizedItems.length === 0 || hasInvalidItem) {
      window.alert(
        'Informe fornecedor, data e ao menos um ingrediente com quantidade inteira e preço unitário maiores que zero.',
      );
      return;
    }

    const purchaseId = String(
      Math.max(0, ...purchases.map((purchase) => Number(purchase.id) || 0)) + 1,
    );

    addPurchase({
      id: purchaseId,
      supplierId: formData.supplierId,
      date: formData.date,
      totalPrice: normalizedItems.reduce(
        (total, item) => total + item.quantity * item.unitPrice,
        0,
      ),
      items: normalizedItems.map((item, index) => ({
        id: `${purchaseId}-${index + 1}`,
        ...item,
      })),
    });
    closeModal();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-foreground">Compras de Ingredientes</h1>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus className="h-4 w-4" />
          Nova Compra
        </Button>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-secondary">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Data</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Fornecedor</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">
                  Itens, quantidades, preços unitários e subtotais
                </th>
                <th className="px-6 py-3 text-right text-sm font-semibold text-foreground">Preço total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {purchases.map((purchase) => {
                const supplier = suppliers.find((item) => item.id === purchase.supplierId);

                return (
                  <tr key={purchase.id} className="align-top hover:bg-secondary/50">
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-foreground">
                      {formatDate(purchase.date)}
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">
                      {supplier?.name ?? 'Fornecedor não encontrado'}
                    </td>
                    <td className="px-6 py-4">
                      <ul className="space-y-1">
                        {purchase.items.map((item) => {
                          const ingredient = ingredients.find(
                            (candidate) => candidate.id === item.ingredientId,
                          );

                          return (
                            <li
                              key={item.id}
                              className="grid gap-1 rounded-md bg-secondary/60 p-2 text-sm text-foreground sm:grid-cols-[minmax(0,1fr)_auto_auto_auto] sm:gap-4"
                            >
                              <span className="font-medium">
                                {ingredient?.name ?? 'Ingrediente não encontrado'}
                              </span>
                              <span className="whitespace-nowrap">
                                Quantidade: {item.quantity}
                              </span>
                              <span className="whitespace-nowrap">
                                Preço unitário: {formatCurrency(item.unitPrice)}
                              </span>
                              <span className="whitespace-nowrap font-medium">
                                Subtotal: {formatCurrency(item.quantity * item.unitPrice)}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-right text-sm font-medium text-primary">
                      {formatCurrency(purchase.totalPrice)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {purchases.length === 0 && (
            <div className="px-6 py-12 text-center">
              <p className="text-muted-foreground">Nenhuma compra registrada</p>
            </div>
          )}
        </div>
      </Card>

      <Modal isOpen={isModalOpen} onClose={closeModal} title="Nova Compra" size="lg">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Fornecedor"
              value={formData.supplierId}
              onChange={(event) => changeSupplier(event.target.value)}
              options={[
                { value: '', label: 'Selecione um fornecedor' },
                ...suppliers.map((supplier) => ({ value: supplier.id, label: supplier.name })),
              ]}
              required
            />
            <Input
              label="Data da Compra"
              type="date"
              value={formData.date}
              onChange={(event) => setFormData({ ...formData, date: event.target.value })}
              required
            />
          </div>

          <section className="space-y-3" aria-labelledby="purchase-items-title">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 id="purchase-items-title" className="font-semibold text-foreground">
                  Itens do pedido
                </h3>
                <p className="text-sm text-muted-foreground">
                  Informe o ingrediente, a quantidade e o preço unitário de cada item.
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                onClick={addItem}
                disabled={!formData.supplierId || availableIngredients.length === 0}
              >
                <Plus className="h-4 w-4" />
                Adicionar item
              </Button>
            </div>

            {formData.supplierId && availableIngredients.length === 0 && (
              <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                Este fornecedor não possui ingredientes cadastrados.
              </p>
            )}

            <div className="space-y-3">
              {formData.items.map((item, index) => (
                <div
                  key={index}
                  className="grid grid-cols-1 gap-3 rounded-lg border border-border p-3 sm:grid-cols-2 sm:items-end lg:grid-cols-[minmax(0,1fr)_7rem_10rem_10rem_auto]"
                >
                  <Select
                    label={`Ingrediente ${index + 1}`}
                    value={item.ingredientId}
                    onChange={(event) => changeItem(index, 'ingredientId', event.target.value)}
                    options={[
                      { value: '', label: 'Selecione um ingrediente' },
                      ...availableIngredients.map((ingredient) => ({
                        value: ingredient.id,
                        label: ingredient.name,
                      })),
                    ]}
                    disabled={!formData.supplierId || availableIngredients.length === 0}
                    required
                  />
                  <Input
                    label={`Quantidade do item ${index + 1}`}
                    type="number"
                    min="1"
                    step="1"
                    value={item.quantity}
                    onChange={(event) => changeItem(index, 'quantity', event.target.value)}
                    disabled={!item.ingredientId}
                    required
                  />
                  <Input
                    label={`Preço unitário do item ${index + 1} (R$)`}
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={item.unitPrice}
                    onChange={(event) => changeItem(index, 'unitPrice', event.target.value)}
                    disabled={!item.ingredientId}
                    required
                  />
                  <Input
                    label={`Subtotal do item ${index + 1}`}
                    value={formatCurrency(
                      Number(item.quantity) > 0 && Number(item.unitPrice) > 0
                        ? Number(item.quantity) * Number(item.unitPrice)
                        : 0,
                    )}
                    readOnly
                    tabIndex={-1}
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => removeItem(index)}
                    disabled={formData.items.length === 1}
                    aria-label={`Remover item ${index + 1}`}
                    title="Remover item"
                  >
                    <Trash2 aria-hidden="true" className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>
          </section>

          <div className="rounded-lg bg-accent p-4">
            <p className="text-sm font-medium text-foreground">
              Preço total: {formatCurrency(totalPrice)}
            </p>
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="submit" className="flex-1">
              Registrar Compra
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
