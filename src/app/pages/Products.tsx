import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { Edit, Eye, Plus, Trash2 } from 'lucide-react';

import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Modal } from '../components/ui/Modal';
import { Select } from '../components/ui/select';
import { useData } from '../context/useData';

type DialogMode = 'create' | 'edit' | 'view';

interface RecipeIngredientForm {
  ingredientId: string;
  quantity: string;
}

interface CatalogForm {
  name: string;
  description: string;
  estimatedCost: string;
  salePrice: string;
  active: boolean;
  ingredients: RecipeIngredientForm[];
}

const createEmptyRecipeIngredient = (): RecipeIngredientForm => ({
  ingredientId: '',
  quantity: '',
});

const createEmptyForm = (): CatalogForm => ({
  name: '',
  description: '',
  estimatedCost: '',
  salePrice: '',
  active: true,
  ingredients: [createEmptyRecipeIngredient()],
});

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);

export const Products = () => {
  const {
    products,
    ingredients,
    recipes,
    deleteProduct,
    saveProductWithRecipe,
  } = useData();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<DialogMode>('create');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [formData, setFormData] = useState<CatalogForm>(createEmptyForm);

  const isReadOnly = dialogMode === 'view';

  const recipeFormCost = useMemo(
    () =>
      formData.ingredients.reduce((total, recipeIngredient) => {
        const ingredient = ingredients.find(
          (item) => item.id === recipeIngredient.ingredientId,
        );
        const quantity = Number(recipeIngredient.quantity);

        return total +
          (ingredient && Number.isFinite(quantity) ? ingredient.unitCost * quantity : 0);
      }, 0),
    [formData.ingredients, ingredients],
  );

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

    if (!product) {
      return;
    }

    const recipe = recipes.find((item) => item.productId === product.id);

    setDialogMode(mode);
    setSelectedProductId(product.id);
    setFormData({
      name: product.name,
      description: product.description,
      estimatedCost: product.estimatedCost.toString(),
      salePrice: product.salePrice.toString(),
      active: product.active,
      ingredients:
        recipe && recipe.ingredients.length > 0
          ? recipe.ingredients.map((item) => ({
              ingredientId: item.ingredientId,
              quantity: item.quantity.toString(),
            }))
          : [createEmptyRecipeIngredient()],
    });
    setIsDialogOpen(true);
  };

  const submitCatalog = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const estimatedCost = Number(formData.estimatedCost);
    const salePrice = Number(formData.salePrice);
    const normalizedIngredients = formData.ingredients.map((item) => ({
      ingredientId: item.ingredientId,
      quantity: Number(item.quantity),
    }));
    const hasInvalidIngredient = normalizedIngredients.some(
      (item) => !item.ingredientId || !Number.isFinite(item.quantity) || item.quantity <= 0,
    );
    const hasDuplicateIngredient =
      new Set(normalizedIngredients.map((item) => item.ingredientId)).size !==
      normalizedIngredients.length;

    if (!formData.name.trim() || !formData.description.trim()) {
      window.alert('Informe o nome e a descrição do produto.');
      return;
    }

    if (
      !Number.isFinite(estimatedCost) ||
      estimatedCost < 0 ||
      !Number.isFinite(salePrice) ||
      salePrice <= 0
    ) {
      window.alert('Informe um custo estimado válido e um preço de venda maior que zero.');
      return;
    }

    if (normalizedIngredients.length === 0 || hasInvalidIngredient) {
      window.alert('Adicione ao menos um ingrediente com quantidade maior que zero.');
      return;
    }

    if (hasDuplicateIngredient) {
      window.alert('Cada ingrediente deve aparecer apenas uma vez na receita.');
      return;
    }

    const productId = selectedProductId ?? Date.now().toString();
    const product = {
      id: productId,
      name: formData.name.trim(),
      description: formData.description.trim(),
      estimatedCost,
      salePrice,
      active: formData.active,
    };
    saveProductWithRecipe(product, normalizedIngredients);

    closeDialog();
  };

  const removeProduct = (productId: string) => {
    if (window.confirm('Tem certeza que deseja excluir este produto?')) {
      deleteProduct(productId);
    }
  };

  const addIngredientRow = () => {
    setFormData((current) => ({
      ...current,
      ingredients: [...current.ingredients, createEmptyRecipeIngredient()],
    }));
  };

  const removeIngredientRow = (index: number) => {
    setFormData((current) => ({
      ...current,
      ingredients: current.ingredients.filter((_, itemIndex) => itemIndex !== index),
    }));
  };

  const changeRecipeIngredient = (
    index: number,
    field: keyof RecipeIngredientForm,
    value: string,
  ) => {
    setFormData((current) => ({
      ...current,
      ingredients: current.ingredients.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item,
      ),
    }));
  };

  const calculateRecipeCost = (recipeId: string) => {
    const recipe = recipes.find((item) => item.id === recipeId);

    if (!recipe) {
      return 0;
    }

    return recipe.ingredients.reduce((total, recipeIngredient) => {
      const ingredient = ingredients.find(
        (item) => item.id === recipeIngredient.ingredientId,
      );

      return total + (ingredient ? ingredient.unitCost * recipeIngredient.quantity : 0);
    }, 0);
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
            Cadastre o pão e sua composição em um único fluxo.
          </p>
        </div>
        <Button onClick={openCreateDialog}>
          <Plus className="h-4 w-4" />
          Novo Produto e Receita
        </Button>
      </div>

      <section className="space-y-4" aria-labelledby="products-heading">
        <div>
          <h2 id="products-heading" className="text-xl font-semibold text-foreground">
            Produtos cadastrados
          </h2>
          <p className="text-sm text-muted-foreground">
            Dados comerciais dos pães vendidos pela padaria.
          </p>
        </div>

        <Card>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-secondary">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Nome</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Descrição</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Custo Estimado</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Preço de Venda</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Receita</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Status</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {products.map((product) => {
                  const recipe = recipes.find((item) => item.productId === product.id);

                  return (
                    <tr key={product.id} className="hover:bg-secondary/50">
                      <td className="px-6 py-4 text-sm font-medium text-foreground">{product.name}</td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">{product.description}</td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-foreground">
                        {formatCurrency(product.estimatedCost)}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-foreground">
                        {formatCurrency(product.salePrice)}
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
                            ? `${recipe.ingredients.length} ingrediente${recipe.ingredients.length === 1 ? '' : 's'}`
                            : 'Pendente'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-2 py-1 text-xs ${
                            product.active
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {product.active ? 'Ativo' : 'Inativo'}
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
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => openProductDialog(product.id, 'edit')}
                            aria-label={`Editar ${product.name} e sua receita`}
                            title="Editar produto e receita"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => removeProduct(product.id)}
                            aria-label={`Excluir ${product.name}`}
                            title="Excluir produto"
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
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
            Ingredientes e quantidades necessários para cada produto.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {recipes.map((recipe) => {
            const product = products.find((item) => item.id === recipe.productId);

            return (
              <Card key={recipe.id}>
                <CardHeader className="flex flex-row items-center justify-between gap-4">
                  <div>
                    <h3 className="font-semibold text-foreground">
                      {product?.name ?? 'Produto não encontrado'}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Custo total: {formatCurrency(calculateRecipeCost(recipe.id))}
                    </p>
                  </div>
                  {product && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => openProductDialog(product.id, 'edit')}
                    >
                      <Edit className="h-4 w-4" />
                      Editar conjunto
                    </Button>
                  )}
                </CardHeader>
                <CardContent>
                  <h4 className="mb-2 text-sm font-medium text-foreground">Ingredientes:</h4>
                  <div className="space-y-2">
                    {recipe.ingredients.map((recipeIngredient, index) => {
                      const ingredient = ingredients.find(
                        (item) => item.id === recipeIngredient.ingredientId,
                      );

                      return (
                        <div
                          key={`${recipe.id}-${recipeIngredient.ingredientId}-${index}`}
                          className="flex items-center justify-between gap-4 rounded bg-secondary p-2"
                        >
                          <span className="text-sm text-foreground">
                            {ingredient?.name ?? 'Ingrediente não encontrado'}
                          </span>
                          <span className="whitespace-nowrap text-sm text-muted-foreground">
                            {recipeIngredient.quantity} {ingredient?.unit ?? ''}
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
                Informações usadas no catálogo e nas vendas.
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
              <div className="md:col-span-2">
                <label className="mb-1.5 block text-sm text-foreground" htmlFor="product-description">
                  Descrição
                </label>
                <textarea
                  id="product-description"
                  className="w-full rounded-lg border border-border bg-input-background px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-60"
                  value={formData.description}
                  onChange={(event) => setFormData({ ...formData, description: event.target.value })}
                  rows={3}
                  disabled={isReadOnly}
                  required
                />
              </div>
              <Input
                label="Custo Estimado"
                type="number"
                min="0"
                step="0.01"
                value={formData.estimatedCost}
                onChange={(event: ChangeEvent<HTMLInputElement>) =>
                  setFormData({ ...formData, estimatedCost: event.target.value })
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
            </div>

            <div className="flex items-center gap-2">
              <input
                id="product-active"
                type="checkbox"
                checked={formData.active}
                onChange={(event) => setFormData({ ...formData, active: event.target.checked })}
                disabled={isReadOnly}
                className="h-4 w-4 rounded border-border text-primary focus:ring-ring"
              />
              <label htmlFor="product-active" className="text-sm text-foreground">
                Produto ativo
              </label>
            </div>
          </section>

          <section className="space-y-4 border-t border-border pt-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h4 className="font-semibold text-foreground">Receita do Produto</h4>
                <p className="text-sm text-muted-foreground">
                  A receita será salva junto com os dados do pão.
                </p>
              </div>
              {!isReadOnly && (
                <Button type="button" size="sm" onClick={addIngredientRow}>
                  <Plus className="h-4 w-4" />
                  Adicionar Ingrediente
                </Button>
              )}
            </div>

            <div className="space-y-3">
              {formData.ingredients.map((recipeIngredient, index) => {
                const selectedIngredient = ingredients.find(
                  (item) => item.id === recipeIngredient.ingredientId,
                );

                return (
                  <div
                    key={`${index}-${recipeIngredient.ingredientId}`}
                    className="grid grid-cols-1 items-end gap-3 rounded-lg bg-secondary/60 p-3 sm:grid-cols-[minmax(0,1fr)_9rem_auto]"
                  >
                    <Select
                      label={`Ingrediente ${index + 1}`}
                      value={recipeIngredient.ingredientId}
                      onChange={(event: ChangeEvent<HTMLSelectElement>) =>
                        changeRecipeIngredient(index, 'ingredientId', event.target.value)
                      }
                      options={[
                        { value: '', label: 'Selecione um ingrediente' },
                        ...ingredients.map((ingredient) => ({
                          value: ingredient.id,
                          label: ingredient.name,
                        })),
                      ]}
                      disabled={isReadOnly}
                      required
                    />
                    <Input
                      label={`Quantidade${selectedIngredient ? ` (${selectedIngredient.unit})` : ''}`}
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={recipeIngredient.quantity}
                      onChange={(event: ChangeEvent<HTMLInputElement>) =>
                        changeRecipeIngredient(index, 'quantity', event.target.value)
                      }
                      disabled={isReadOnly}
                      required
                    />
                    {!isReadOnly && (
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        onClick={() => removeIngredientRow(index)}
                        aria-label={`Remover ingrediente ${index + 1}`}
                        title="Remover ingrediente"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                );
              })}

              {formData.ingredients.length === 0 && (
                <p className="rounded-lg border border-dashed border-border py-6 text-center text-sm text-muted-foreground">
                  Nenhum ingrediente adicionado à receita.
                </p>
              )}
            </div>

            <div className="rounded-lg bg-accent p-4">
              <p className="text-sm font-medium text-foreground">
                Custo total estimado da receita: {formatCurrency(recipeFormCost)}
              </p>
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
                    if (selectedProductId) {
                      openProductDialog(selectedProductId, 'edit');
                    }
                  }}
                  className="flex-1"
                >
                  <Edit className="h-4 w-4" />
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
