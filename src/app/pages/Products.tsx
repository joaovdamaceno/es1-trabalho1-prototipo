import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Edit, Eye, Plus, Trash2 } from 'lucide-react';

import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Modal } from '../components/ui/Modal';
import { Select } from '../components/ui/select';
import { useData } from '../context/useData';

type DialogMode = 'create' | 'edit' | 'view';

interface RecipeItemForm {
  ingredientTypeId: string;
  unitOfMeasureId: string;
  quantity: string;
}

interface CatalogForm {
  name: string;
  costPrice: string;
  salePrice: string;
  currentStock: string;
  instructions: string;
  items: RecipeItemForm[];
}

const createEmptyRecipeItem = (): RecipeItemForm => ({
  ingredientTypeId: '',
  unitOfMeasureId: '',
  quantity: '',
});

const createEmptyForm = (): CatalogForm => ({
  name: '',
  costPrice: '',
  salePrice: '',
  currentStock: '',
  instructions: '',
  items: [createEmptyRecipeItem()],
});

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);

export const Products = () => {
  const {
    products,
    ingredientTypes,
    unitsOfMeasure,
    recipes,
    deleteProduct,
    saveProductWithRecipe,
  } = useData();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<DialogMode>('create');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [formData, setFormData] = useState<CatalogForm>(createEmptyForm);

  const isReadOnly = dialogMode === 'view';

  const closeDialog = () => {
    setIsDialogOpen(false);
    setDialogMode('create');
    setSelectedProductId(null);
    setFormData(createEmptyForm());
  };

  const openCreateDialog = () => {
    setDialogMode('create');
    setSelectedProductId(null);
    setFormData(createEmptyForm());
    setIsDialogOpen(true);
  };

  const openProductDialog = (
    productId: string,
    mode: Exclude<DialogMode, 'create'>,
  ) => {
    const product = products.find((item) => item.id === productId);

    if (!product) return;

    const recipe = recipes.find((item) => item.productId === product.id);

    setDialogMode(mode);
    setSelectedProductId(product.id);
    setFormData({
      name: product.name,
      costPrice: product.costPrice.toString(),
      salePrice: product.salePrice.toString(),
      currentStock: product.currentStock.toString(),
      instructions: product.instructions,
      items:
        recipe && recipe.items.length > 0
          ? recipe.items.map((item) => ({
              ingredientTypeId: item.ingredientTypeId,
              unitOfMeasureId: item.unitOfMeasureId,
              quantity: item.quantity.toString(),
            }))
          : [createEmptyRecipeItem()],
    });
    setIsDialogOpen(true);
  };

  const submitCatalog = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const costPrice = Number(formData.costPrice);
    const salePrice = Number(formData.salePrice);
    const currentStock = Number(formData.currentStock);
    const normalizedItems = formData.items.map((item) => ({
      ingredientTypeId: item.ingredientTypeId,
      unitOfMeasureId: item.unitOfMeasureId,
      quantity: Number(item.quantity),
    }));
    const hasInvalidItem = normalizedItems.some(
      (item) =>
        !item.ingredientTypeId ||
        !item.unitOfMeasureId ||
        !Number.isFinite(item.quantity) ||
        item.quantity <= 0,
    );
    const itemKeys = normalizedItems.map(
      (item) => `${item.ingredientTypeId}:${item.unitOfMeasureId}`,
    );
    const hasDuplicateItem = new Set(itemKeys).size !== itemKeys.length;

    if (!formData.name.trim() || !formData.instructions.trim()) {
      window.alert('Informe o nome e as instruções do produto.');
      return;
    }

    if (
      !Number.isFinite(costPrice) ||
      costPrice < 0 ||
      !Number.isFinite(salePrice) ||
      salePrice <= 0
    ) {
      window.alert('Informe um preço de custo válido e um preço de venda maior que zero.');
      return;
    }

    if (
      !formData.currentStock.trim() ||
      !Number.isInteger(currentStock) ||
      currentStock < 0
    ) {
      window.alert('Informe um estoque atual inteiro e não negativo.');
      return;
    }

    if (normalizedItems.length === 0 || hasInvalidItem) {
      window.alert(
        'Adicione ao menos um item com tipo de ingrediente, unidade e quantidade maior que zero.',
      );
      return;
    }

    if (hasDuplicateItem) {
      window.alert('Cada combinação de tipo de ingrediente e unidade deve aparecer apenas uma vez.');
      return;
    }

    const productId = selectedProductId ?? Date.now().toString();
    saveProductWithRecipe(
      {
        id: productId,
        name: formData.name.trim(),
        costPrice,
        salePrice,
        currentStock,
        instructions: formData.instructions.trim(),
      },
      normalizedItems,
    );

    closeDialog();
  };

  const removeProduct = (productId: string) => {
    if (window.confirm('Tem certeza que deseja excluir este produto?')) {
      deleteProduct(productId);
    }
  };

  const addRecipeItem = () => {
    setFormData((current) => ({
      ...current,
      items: [...current.items, createEmptyRecipeItem()],
    }));
  };

  const removeRecipeItem = (index: number) => {
    setFormData((current) => ({
      ...current,
      items: current.items.filter((_, itemIndex) => itemIndex !== index),
    }));
  };

  const changeRecipeItem = (
    index: number,
    field: keyof RecipeItemForm,
    value: string,
  ) => {
    setFormData((current) => ({
      ...current,
      items: current.items.map((item, itemIndex) => {
        if (itemIndex !== index) return item;

        if (field === 'ingredientTypeId') {
          const ingredientType = ingredientTypes.find((type) => type.id === value);
          return {
            ...item,
            ingredientTypeId: value,
            unitOfMeasureId: ingredientType?.unitOfMeasureId ?? item.unitOfMeasureId,
          };
        }

        return { ...item, [field]: value };
      }),
    }));
  };

  const dialogTitle =
    dialogMode === 'view'
      ? 'Detalhes do Produto e da Receita'
      : dialogMode === 'edit'
        ? 'Editar Produto e Receita'
        : 'Novo Produto e Receita';

  return (
    <div className="space-y-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Produtos e Receitas</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Cadastre o produto e sua receita em um único fluxo.
          </p>
        </div>
        <Button onClick={openCreateDialog}>
          <Plus aria-hidden="true" className="h-4 w-4" />
          Novo Produto e Receita
        </Button>
      </div>

      <section className="space-y-4" aria-labelledby="products-heading">
        <div>
          <h2 id="products-heading" className="text-xl font-semibold text-foreground">
            Produtos cadastrados
          </h2>
          <p className="text-sm text-muted-foreground">
            Dados de custo, venda e preparo dos produtos da padaria.
          </p>
        </div>

        <Card>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-secondary">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Nome</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Preço de Custo</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Preço de Venda</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Estoque Atual</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Instruções</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Receita</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {products.map((product) => {
                  const recipe = recipes.find((item) => item.productId === product.id);

                  return (
                    <tr key={product.id} className="hover:bg-secondary/50">
                      <td className="px-6 py-4 text-sm font-medium text-foreground">{product.name}</td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-foreground">
                        {formatCurrency(product.costPrice)}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-foreground">
                        {formatCurrency(product.salePrice)}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-foreground">
                        {product.currentStock}
                      </td>
                      <td className="max-w-xs px-6 py-4 text-sm text-muted-foreground">
                        <span className="line-clamp-2">{product.instructions}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`whitespace-nowrap rounded-full px-2 py-1 text-xs ${
                            recipe
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {recipe
                            ? `${recipe.items.length} item${recipe.items.length === 1 ? '' : 's'}`
                            : 'Pendente'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => openProductDialog(product.id, 'view')}
                            aria-label={`Visualizar ${product.name} e sua receita`}
                            title="Visualizar produto e receita"
                          >
                            <Eye aria-hidden="true" className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => openProductDialog(product.id, 'edit')}
                            aria-label={`Editar ${product.name} e sua receita`}
                            title="Editar produto e receita"
                          >
                            <Edit aria-hidden="true" className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => removeProduct(product.id)}
                            aria-label={`Excluir ${product.name}`}
                            title="Excluir produto"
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

            {products.length === 0 && (
              <div className="px-6 py-12 text-center text-sm text-muted-foreground">
                Nenhum produto cadastrado.
              </div>
            )}
          </div>
        </Card>
      </section>

      <section className="space-y-4" aria-labelledby="recipes-heading">
        <div>
          <h2 id="recipes-heading" className="text-xl font-semibold text-foreground">
            Receitas cadastradas
          </h2>
          <p className="text-sm text-muted-foreground">
            Tipos de ingrediente, unidades e quantidades necessários para cada produto.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {recipes.map((recipe) => {
            const product = products.find((item) => item.id === recipe.productId);

            return (
              <Card key={recipe.id}>
                <CardHeader className="flex flex-row items-center justify-between gap-4">
                  <h3 className="font-semibold text-foreground">
                    {product?.name ?? 'Produto não encontrado'}
                  </h3>
                  {product && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => openProductDialog(product.id, 'edit')}
                    >
                      <Edit aria-hidden="true" className="h-4 w-4" />
                      Editar conjunto
                    </Button>
                  )}
                </CardHeader>
                <CardContent>
                  <h4 className="mb-2 text-sm font-medium text-foreground">Itens da receita:</h4>
                  <div className="space-y-2">
                    {recipe.items.map((recipeItem, index) => {
                      const ingredientType = ingredientTypes.find(
                        (item) => item.id === recipeItem.ingredientTypeId,
                      );
                      const unit = unitsOfMeasure.find(
                        (item) => item.id === recipeItem.unitOfMeasureId,
                      );

                      return (
                        <div
                          key={`${recipe.id}-${recipeItem.ingredientTypeId}-${recipeItem.unitOfMeasureId}-${index}`}
                          className="flex items-center justify-between gap-4 rounded bg-secondary p-2"
                        >
                          <span className="text-sm text-foreground">
                            {ingredientType?.name ?? 'Tipo de ingrediente não encontrado'}
                          </span>
                          <span className="whitespace-nowrap text-sm text-muted-foreground">
                            {recipeItem.quantity} {unit?.abbreviation ?? ''}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            );
          })}

          {recipes.length === 0 && (
            <Card className="lg:col-span-2">
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground">Nenhuma receita cadastrada.</p>
              </CardContent>
            </Card>
          )}
        </div>
      </section>

      <Modal isOpen={isDialogOpen} onClose={closeDialog} title={dialogTitle} size="xl">
        <form onSubmit={submitCatalog} className="space-y-6">
          <section className="space-y-4">
            <div>
              <h4 className="font-semibold text-foreground">Dados do Produto</h4>
              <p className="text-sm text-muted-foreground">
                Informações comerciais e instruções de preparo.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Input
                label="Nome do Produto"
                value={formData.name}
                onChange={(event: ChangeEvent<HTMLInputElement>) =>
                  setFormData({ ...formData, name: event.target.value })
                }
                disabled={isReadOnly}
                required
              />
              <Input
                label="Preço de Custo"
                type="number"
                min="0"
                step="0.01"
                value={formData.costPrice}
                onChange={(event: ChangeEvent<HTMLInputElement>) =>
                  setFormData({ ...formData, costPrice: event.target.value })
                }
                disabled={isReadOnly}
                required
              />
              <Input
                label="Preço de Venda"
                type="number"
                min="0.01"
                step="0.01"
                value={formData.salePrice}
                onChange={(event: ChangeEvent<HTMLInputElement>) =>
                  setFormData({ ...formData, salePrice: event.target.value })
                }
                disabled={isReadOnly}
                required
              />
              <Input
                label="Estoque Atual"
                type="number"
                min="0"
                step="1"
                value={formData.currentStock}
                onChange={(event: ChangeEvent<HTMLInputElement>) =>
                  setFormData({ ...formData, currentStock: event.target.value })
                }
                disabled={isReadOnly}
                required
              />
              <div className="md:col-span-2">
                <label className="mb-1.5 block text-sm text-foreground" htmlFor="product-instructions">
                  Instruções
                </label>
                <textarea
                  id="product-instructions"
                  className="w-full rounded-lg border border-border bg-input-background px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-60"
                  value={formData.instructions}
                  onChange={(event) =>
                    setFormData({ ...formData, instructions: event.target.value })
                  }
                  rows={4}
                  disabled={isReadOnly}
                  required
                />
              </div>
            </div>
          </section>

          <section className="space-y-4 border-t border-border pt-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h4 className="font-semibold text-foreground">Receita do Produto</h4>
                <p className="text-sm text-muted-foreground">
                  A receita será salva junto com os dados do produto.
                </p>
              </div>
              {!isReadOnly && (
                <Button type="button" size="sm" onClick={addRecipeItem}>
                  <Plus aria-hidden="true" className="h-4 w-4" />
                  Adicionar Item
                </Button>
              )}
            </div>

            <div className="space-y-3">
              {formData.items.map((recipeItem, index) => (
                <div
                  key={`${index}-${recipeItem.ingredientTypeId}-${recipeItem.unitOfMeasureId}`}
                  className="grid grid-cols-1 items-end gap-3 rounded-lg bg-secondary/60 p-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,0.7fr)_8rem_auto]"
                >
                  <Select
                    label={`Tipo de Ingrediente ${index + 1}`}
                    value={recipeItem.ingredientTypeId}
                    onChange={(event: ChangeEvent<HTMLSelectElement>) =>
                      changeRecipeItem(index, 'ingredientTypeId', event.target.value)
                    }
                    options={[
                      { value: '', label: 'Selecione um tipo' },
                      ...ingredientTypes.map((ingredientType) => ({
                        value: ingredientType.id,
                        label: ingredientType.name,
                      })),
                    ]}
                    disabled={isReadOnly}
                    required
                  />
                  <Select
                    label={`Unidade ${index + 1}`}
                    value={recipeItem.unitOfMeasureId}
                    onChange={(event: ChangeEvent<HTMLSelectElement>) =>
                      changeRecipeItem(index, 'unitOfMeasureId', event.target.value)
                    }
                    options={[
                      { value: '', label: 'Selecione' },
                      ...unitsOfMeasure.map((unit) => ({
                        value: unit.id,
                        label: `${unit.name} (${unit.abbreviation})`,
                      })),
                    ]}
                    disabled={isReadOnly}
                    required
                  />
                  <Input
                    label={`Quantidade ${index + 1}`}
                    type="number"
                    min="0.001"
                    step="0.001"
                    value={recipeItem.quantity}
                    onChange={(event: ChangeEvent<HTMLInputElement>) =>
                      changeRecipeItem(index, 'quantity', event.target.value)
                    }
                    disabled={isReadOnly}
                    required
                  />
                  {!isReadOnly && (
                    <Button
                      type="button"
                      size="sm"
                      variant="destructive"
                      onClick={() => removeRecipeItem(index)}
                      aria-label={`Remover item ${index + 1}`}
                      title="Remover item"
                    >
                      <Trash2 aria-hidden="true" className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}

              {formData.items.length === 0 && (
                <p className="rounded-lg border border-dashed border-border py-6 text-center text-sm text-muted-foreground">
                  Nenhum item adicionado à receita.
                </p>
              )}
            </div>
          </section>

          <div className="flex flex-col-reverse gap-3 border-t border-border pt-4 sm:flex-row">
            {isReadOnly ? (
              <>
                <Button type="button" variant="secondary" onClick={closeDialog} className="flex-1">
                  Fechar
                </Button>
                <Button
                  type="button"
                  onClick={() => {
                    if (selectedProductId) openProductDialog(selectedProductId, 'edit');
                  }}
                  className="flex-1"
                >
                  <Edit aria-hidden="true" className="h-4 w-4" />
                  Editar Produto e Receita
                </Button>
              </>
            ) : (
              <>
                <Button type="button" variant="secondary" onClick={closeDialog} className="flex-1">
                  Cancelar
                </Button>
                <Button type="submit" className="flex-1">
                  {dialogMode === 'edit'
                    ? 'Atualizar Produto e Receita'
                    : 'Salvar Produto e Receita'}
                </Button>
              </>
            )}
          </div>
        </form>
      </Modal>
    </div>
  );
};
