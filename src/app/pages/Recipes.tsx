import { useState } from 'react';
import { useData } from '../context/DataContext';
import { Button } from '../components/ui/Button';
import { Select } from '../components/ui/Select';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { Card, CardContent, CardHeader } from '../components/ui/Card';
import { Plus, Trash2 } from 'lucide-react';

export const Recipes = () => {
  const { products, ingredients, recipes, addRecipe, updateRecipe } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [recipeIngredients, setRecipeIngredients] = useState<{ ingredientId: string; quantity: number }[]>([]);
  const [editingRecipe, setEditingRecipe] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const hasInvalidIngredient = recipeIngredients.some(ri => !ri.ingredientId || ri.quantity <= 0);
    if (!selectedProduct || recipeIngredients.length === 0 || hasInvalidIngredient) {
      alert('Selecione um produto e informe ingredientes com quantidade maior que zero');
      return;
    }

    const recipeData = {
      id: editingRecipe || Date.now().toString(),
      productId: selectedProduct,
      ingredients: recipeIngredients,
    };

    if (editingRecipe) {
      updateRecipe(editingRecipe, recipeData);
    } else {
      addRecipe(recipeData);
    }

    handleCloseModal();
  };

  const handleAddIngredient = () => {
    setRecipeIngredients([...recipeIngredients, { ingredientId: '', quantity: 0 }]);
  };

  const handleRemoveIngredient = (index: number) => {
    setRecipeIngredients(recipeIngredients.filter((_, i) => i !== index));
  };

  const handleIngredientChange = (index: number, field: 'ingredientId' | 'quantity', value: string | number) => {
    const updated = [...recipeIngredients];
    updated[index] = { ...updated[index], [field]: value };
    setRecipeIngredients(updated);
  };

  const handleEdit = (id: string) => {
    const recipe = recipes.find(r => r.id === id);
    if (recipe) {
      setSelectedProduct(recipe.productId);
      setRecipeIngredients(recipe.ingredients);
      setEditingRecipe(id);
      setIsModalOpen(true);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingRecipe(null);
    setSelectedProduct('');
    setRecipeIngredients([]);
  };

  const calculateRecipeCost = (recipe: typeof recipes[0]) => {
    return recipe.ingredients.reduce((total, ri) => {
      const ingredient = ingredients.find(i => i.id === ri.ingredientId);
      return total + (ingredient ? ingredient.unitCost * ri.quantity : 0);
    }, 0);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-foreground">Receitas</h1>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus className="w-4 h-4" />
          Nova Receita
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {recipes.map((recipe) => {
          const product = products.find(p => p.id === recipe.productId);
          const totalCost = calculateRecipeCost(recipe);

          return (
            <Card key={recipe.id}>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <h3 className="font-semibold text-foreground">{product?.name || 'Produto não encontrado'}</h3>
                  <p className="text-sm text-muted-foreground">Custo total: R$ {totalCost.toFixed(2)}</p>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleEdit(recipe.id)}
                >
                  Editar
                </Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <h4 className="text-sm font-medium text-foreground mb-2">Ingredientes:</h4>
                  {recipe.ingredients.map((ri, index) => {
                    const ingredient = ingredients.find(i => i.id === ri.ingredientId);
                    return (
                      <div key={index} className="flex justify-between items-center p-2 bg-secondary rounded">
                        <span className="text-sm text-foreground">{ingredient?.name || 'N/A'}</span>
                        <span className="text-sm text-muted-foreground">
                          {ri.quantity} {ingredient?.unit || ''}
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
          <div className="col-span-2">
            <Card>
              <CardContent className="text-center py-12">
                <p className="text-muted-foreground">Nenhuma receita cadastrada</p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingRecipe ? 'Editar Receita' : 'Nova Receita'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Select
            label="Produto"
            value={selectedProduct}
            onChange={(e) => setSelectedProduct(e.target.value)}
            options={[
              { value: '', label: 'Selecione um produto' },
              ...products.map(p => ({ value: p.id, label: p.name })),
            ]}
            required
          />

          <div>
            <div className="flex justify-between items-center mb-3">
              <label className="block text-sm text-foreground font-medium">Ingredientes</label>
              <Button type="button" size="sm" onClick={handleAddIngredient}>
                <Plus className="w-4 h-4" />
                Adicionar
              </Button>
            </div>

            <div className="space-y-3">
              {recipeIngredients.map((ri, index) => (
                <div key={index} className="flex gap-3 items-end">
                  <div className="flex-1">
                    <Select
                      value={ri.ingredientId}
                      onChange={(e) => handleIngredientChange(index, 'ingredientId', e.target.value)}
                      options={[
                        { value: '', label: 'Selecione um ingrediente' },
                        ...ingredients.map(i => ({ value: i.id, label: i.name })),
                      ]}
                      required
                    />
                  </div>
                  <div className="w-32">
                    <Input
                      type="number"
                      min="0.01"
                      step="0.01"
                      placeholder="Quantidade"
                      value={ri.quantity || ''}
                      onChange={(e) => handleIngredientChange(index, 'quantity', parseFloat(e.target.value))}
                      required
                    />
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    onClick={() => handleRemoveIngredient(index)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}

              {recipeIngredients.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">
                  Nenhum ingrediente adicionado
                </p>
              )}
            </div>
          </div>

          {recipeIngredients.length > 0 && (
            <div className="p-4 bg-accent rounded-lg">
              <p className="text-sm font-medium text-foreground">
                Custo total estimado: R${' '}
                {recipeIngredients
                  .reduce((total, ri) => {
                    const ingredient = ingredients.find(i => i.id === ri.ingredientId);
                    return total + (ingredient ? ingredient.unitCost * ri.quantity : 0);
                  }, 0)
                  .toFixed(2)}
              </p>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <Button type="submit" className="flex-1">
              {editingRecipe ? 'Atualizar' : 'Salvar'}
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
