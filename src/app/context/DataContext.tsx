import React, { createContext, useContext, useState, ReactNode } from 'react';

// Tipos
export interface Product {
  id: string;
  name: string;
  description: string;
  estimatedCost: number;
  salePrice: number;
  active: boolean;
}

export interface Ingredient {
  id: string;
  name: string;
  unit: string;
  stockQuantity: number;
  minStock: number;
  unitCost: number;
}

export interface Recipe {
  id: string;
  productId: string;
  ingredients: {
    ingredientId: string;
    quantity: number;
  }[];
}

export interface Supplier {
  id: string;
  name: string;
  cnpj: string;
  phone: string;
  email: string;
  address: string;
  ingredients: string[];
}

export interface Customer {
  id: string;
  name: string;
  type: 'balcao' | 'atacado';
  document: string;
  phone: string;
  email: string;
  address: string;
}

export interface Sale {
  id: string;
  date: string;
  customerType: 'balcao' | 'atacado';
  customerId?: string;
  items: {
    productId: string;
    quantity: number;
    unitPrice: number;
  }[];
  total: number;
}

export interface Purchase {
  id: string;
  date: string;
  ingredientId: string;
  quantity: number;
  unitCost: number;
  supplierId: string;
  total: number;
}

export interface Production {
  id: string;
  date: string;
  productId: string;
  quantity: number;
  employee: string;
}

export interface LossType {
  id: string;
  name: string;
  description: string;
  active: boolean;
}

export interface Loss {
  id: string;
  date: string;
  productId: string;
  quantity: number;
  lossTypeId: string;
  observation: string;
}

interface DataContextType {
  products: Product[];
  ingredients: Ingredient[];
  recipes: Recipe[];
  suppliers: Supplier[];
  customers: Customer[];
  sales: Sale[];
  purchases: Purchase[];
  productions: Production[];
  lossTypes: LossType[];
  losses: Loss[];
  addProduct: (product: Product) => void;
  updateProduct: (id: string, product: Product) => void;
  deleteProduct: (id: string) => void;
  addIngredient: (ingredient: Ingredient) => void;
  updateIngredient: (id: string, ingredient: Ingredient) => void;
  deleteIngredient: (id: string) => void;
  addRecipe: (recipe: Recipe) => void;
  updateRecipe: (id: string, recipe: Recipe) => void;
  addSupplier: (supplier: Supplier) => void;
  updateSupplier: (id: string, supplier: Supplier) => void;
  deleteSupplier: (id: string) => void;
  addCustomer: (customer: Customer) => void;
  updateCustomer: (id: string, customer: Customer) => void;
  deleteCustomer: (id: string) => void;
  addSale: (sale: Sale) => void;
  addPurchase: (purchase: Purchase) => void;
  addProduction: (production: Production) => void;
  updateProduction: (id: string, production: Production) => void;
  deleteProduction: (id: string) => void;
  addLossType: (lossType: LossType) => void;
  updateLossType: (id: string, lossType: LossType) => void;
  deleteLossType: (id: string) => void;
  addLoss: (loss: Loss) => void;
  updateLoss: (id: string, loss: Loss) => void;
  deleteLoss: (id: string) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData deve ser usado dentro de DataProvider');
  }
  return context;
};

export const DataProvider = ({ children }: { children: ReactNode }) => {
  const [products, setProducts] = useState<Product[]>([
    { id: '1', name: 'Pão Francês', description: 'Pão tradicional francês', estimatedCost: 0.50, salePrice: 0.80, active: true },
    { id: '2', name: 'Pão Integral', description: 'Pão integral saudável', estimatedCost: 0.70, salePrice: 1.20, active: true },
    { id: '3', name: 'Pão de Queijo', description: 'Pão de queijo mineiro', estimatedCost: 0.40, salePrice: 0.90, active: true },
    { id: '4', name: 'Broa de Milho', description: 'Broa tradicional de milho', estimatedCost: 0.60, salePrice: 1.00, active: true },
    { id: '5', name: 'Pão Doce', description: 'Pão doce recheado', estimatedCost: 0.80, salePrice: 1.50, active: true },
  ]);

  const [ingredients, setIngredients] = useState<Ingredient[]>([
    { id: '1', name: 'Farinha de trigo', unit: 'kg', stockQuantity: 500, minStock: 100, unitCost: 4.50 },
    { id: '2', name: 'Fermento', unit: 'kg', stockQuantity: 50, minStock: 20, unitCost: 12.00 },
    { id: '3', name: 'Sal', unit: 'kg', stockQuantity: 80, minStock: 20, unitCost: 2.50 },
    { id: '4', name: 'Açúcar', unit: 'kg', stockQuantity: 150, minStock: 50, unitCost: 3.50 },
    { id: '5', name: 'Leite', unit: 'L', stockQuantity: 100, minStock: 30, unitCost: 4.00 },
    { id: '6', name: 'Ovos', unit: 'dúzia', stockQuantity: 40, minStock: 15, unitCost: 8.00 },
    { id: '7', name: 'Queijo', unit: 'kg', stockQuantity: 30, minStock: 10, unitCost: 25.00 },
    { id: '8', name: 'Milho', unit: 'kg', stockQuantity: 60, minStock: 20, unitCost: 5.00 },
  ]);

  const [recipes, setRecipes] = useState<Recipe[]>([
    {
      id: '1',
      productId: '1',
      ingredients: [
        { ingredientId: '1', quantity: 1 },
        { ingredientId: '2', quantity: 0.02 },
        { ingredientId: '3', quantity: 0.02 },
      ]
    },
    {
      id: '2',
      productId: '3',
      ingredients: [
        { ingredientId: '1', quantity: 0.5 },
        { ingredientId: '7', quantity: 0.3 },
        { ingredientId: '6', quantity: 0.1 },
      ]
    },
  ]);

  const [suppliers, setSuppliers] = useState<Supplier[]>([
    { id: '1', name: 'Distribuidora Alimentos Sul', cnpj: '12.345.678/0001-90', phone: '(41) 3333-4444', email: 'vendas@alimentossul.com.br', address: 'Rua das Flores, 123', ingredients: ['1', '2', '3'] },
    { id: '2', name: 'Atacado Farinhas Brasil', cnpj: '98.765.432/0001-10', phone: '(41) 2222-3333', email: 'contato@farinhasbrasil.com.br', address: 'Av. Central, 456', ingredients: ['1', '8'] },
    { id: '3', name: 'Laticínios Paraná', cnpj: '11.222.333/0001-44', phone: '(41) 4444-5555', email: 'pedidos@laticiniospr.com.br', address: 'Estrada Rural, km 10', ingredients: ['5', '6', '7'] },
  ]);

  const [customers, setCustomers] = useState<Customer[]>([
    { id: '1', name: 'Cliente Balcão', type: 'balcao', document: '', phone: '', email: '', address: '' },
    { id: '2', name: 'Mercado São João', type: 'atacado', document: '22.333.444/0001-55', phone: '(41) 3333-2222', email: 'compras@mercadosaojoao.com.br', address: 'Rua São João, 789' },
    { id: '3', name: 'Mercearia Central', type: 'atacado', document: '33.444.555/0001-66', phone: '(41) 4444-3333', email: 'mercearia@central.com.br', address: 'Av. Brasil, 321' },
    { id: '4', name: 'Supermercado Avenida', type: 'atacado', document: '44.555.666/0001-77', phone: '(41) 5555-4444', email: 'fornecedores@superavenida.com.br', address: 'Av. Avenida, 654' },
  ]);

  const [sales, setSales] = useState<Sale[]>([
    {
      id: '1',
      date: '2026-06-10',
      customerType: 'atacado',
      customerId: '2',
      items: [
        { productId: '1', quantity: 500, unitPrice: 0.80 },
        { productId: '2', quantity: 200, unitPrice: 1.20 },
      ],
      total: 640
    },
    {
      id: '2',
      date: '2026-06-11',
      customerType: 'balcao',
      items: [
        { productId: '3', quantity: 10, unitPrice: 0.90 },
      ],
      total: 9
    },
  ]);

  const [purchases, setPurchases] = useState<Purchase[]>([
    { id: '1', date: '2026-06-05', ingredientId: '1', quantity: 100, unitCost: 4.50, supplierId: '1', total: 450 },
    { id: '2', date: '2026-06-07', ingredientId: '5', quantity: 50, unitCost: 4.00, supplierId: '3', total: 200 },
  ]);

  const [productions, setProductions] = useState<Production[]>([
    { id: '1', date: '2026-06-12', productId: '1', quantity: 1000, employee: 'João Silva' },
    { id: '2', date: '2026-06-12', productId: '3', quantity: 500, employee: 'Maria Santos' },
  ]);

  const [lossTypes, setLossTypes] = useState<LossType[]>([
    { id: '1', name: 'Erro de produção', description: 'Produto não ficou dentro do padrão', active: true },
    { id: '2', name: 'Produto danificado', description: 'Dano físico ao produto', active: true },
    { id: '3', name: 'Sobra', description: 'Produto não vendido', active: true },
    { id: '4', name: 'Vencimento', description: 'Produto vencido', active: true },
    { id: '5', name: 'Outro', description: 'Outros motivos', active: true },
  ]);

  const [losses, setLosses] = useState<Loss[]>([
    { id: '1', date: '2026-06-11', productId: '1', quantity: 50, lossTypeId: '3', observation: 'Sobra do dia' },
    { id: '2', date: '2026-06-10', productId: '5', quantity: 10, lossTypeId: '1', observation: 'Queimados' },
  ]);

  const addProduct = (product: Product) => setProducts([...products, product]);
  const updateProduct = (id: string, product: Product) => setProducts(products.map(p => p.id === id ? product : p));
  const deleteProduct = (id: string) => setProducts(products.filter(p => p.id !== id));

  const addIngredient = (ingredient: Ingredient) => setIngredients([...ingredients, ingredient]);
  const updateIngredient = (id: string, ingredient: Ingredient) => setIngredients(ingredients.map(i => i.id === id ? ingredient : i));
  const deleteIngredient = (id: string) => setIngredients(ingredients.filter(i => i.id !== id));

  const addRecipe = (recipe: Recipe) => setRecipes([...recipes, recipe]);
  const updateRecipe = (id: string, recipe: Recipe) => setRecipes(recipes.map(r => r.id === id ? recipe : r));

  const addSupplier = (supplier: Supplier) => setSuppliers([...suppliers, supplier]);
  const updateSupplier = (id: string, supplier: Supplier) => setSuppliers(suppliers.map(s => s.id === id ? supplier : s));
  const deleteSupplier = (id: string) => setSuppliers(suppliers.filter(s => s.id !== id));

  const addCustomer = (customer: Customer) => setCustomers([...customers, customer]);
  const updateCustomer = (id: string, customer: Customer) => setCustomers(customers.map(c => c.id === id ? customer : c));
  const deleteCustomer = (id: string) => setCustomers(customers.filter(c => c.id !== id));

  const addSale = (sale: Sale) => setSales([...sales, sale]);
  
  const addPurchase = (purchase: Purchase) => {
    setPurchases([...purchases, purchase]);
    // Atualizar estoque
    setIngredients(ingredients.map(i => 
      i.id === purchase.ingredientId 
        ? { ...i, stockQuantity: i.stockQuantity + purchase.quantity }
        : i
    ));
  };

  const addProduction = (production: Production) => {
    setProductions([...productions, production]);
    // Consumir ingredientes da receita
    const recipe = recipes.find(r => r.productId === production.productId);
    if (recipe) {
      setIngredients(prevIngredients =>
        prevIngredients.map(ingredient => {
          const recipeIngredient = recipe.ingredients.find(ri => ri.ingredientId === ingredient.id);
          if (recipeIngredient) {
            return {
              ...ingredient,
              stockQuantity: ingredient.stockQuantity - (recipeIngredient.quantity * production.quantity)
            };
          }
          return ingredient;
        })
      );
    }
  };

  const updateProduction = (id: string, production: Production) => {
    const previousProduction = productions.find(p => p.id === id);

    setProductions(productions.map(p => p.id === id ? production : p));

    setIngredients(prevIngredients =>
      prevIngredients.map(ingredient => {
        let stockQuantity = ingredient.stockQuantity;

        if (previousProduction) {
          const previousRecipe = recipes.find(r => r.productId === previousProduction.productId);
          const previousRecipeIngredient = previousRecipe?.ingredients.find(ri => ri.ingredientId === ingredient.id);
          if (previousRecipeIngredient) {
            stockQuantity += previousRecipeIngredient.quantity * previousProduction.quantity;
          }
        }

        const newRecipe = recipes.find(r => r.productId === production.productId);
        const newRecipeIngredient = newRecipe?.ingredients.find(ri => ri.ingredientId === ingredient.id);
        if (newRecipeIngredient) {
          stockQuantity -= newRecipeIngredient.quantity * production.quantity;
        }

        return { ...ingredient, stockQuantity };
      })
    );
  };

  const deleteProduction = (id: string) => {
    const production = productions.find(p => p.id === id);
    setProductions(productions.filter(p => p.id !== id));

    if (production) {
      const recipe = recipes.find(r => r.productId === production.productId);
      if (recipe) {
        setIngredients(prevIngredients =>
          prevIngredients.map(ingredient => {
            const recipeIngredient = recipe.ingredients.find(ri => ri.ingredientId === ingredient.id);
            if (recipeIngredient) {
              return {
                ...ingredient,
                stockQuantity: ingredient.stockQuantity + (recipeIngredient.quantity * production.quantity)
              };
            }
            return ingredient;
          })
        );
      }
    }
  };

  const addLossType = (lossType: LossType) => setLossTypes([...lossTypes, lossType]);
  const updateLossType = (id: string, lossType: LossType) => setLossTypes(lossTypes.map(lt => lt.id === id ? lossType : lt));
  const deleteLossType = (id: string) => setLossTypes(lossTypes.filter(lt => lt.id !== id));

  const addLoss = (loss: Loss) => setLosses([...losses, loss]);
  const updateLoss = (id: string, loss: Loss) => setLosses(losses.map(l => l.id === id ? loss : l));
  const deleteLoss = (id: string) => setLosses(losses.filter(l => l.id !== id));

  return (
    <DataContext.Provider
      value={{
        products,
        ingredients,
        recipes,
        suppliers,
        customers,
        sales,
        purchases,
        productions,
        lossTypes,
        losses,
        addProduct,
        updateProduct,
        deleteProduct,
        addIngredient,
        updateIngredient,
        deleteIngredient,
        addRecipe,
        updateRecipe,
        addSupplier,
        updateSupplier,
        deleteSupplier,
        addCustomer,
        updateCustomer,
        deleteCustomer,
        addSale,
        addPurchase,
        addProduction,
        updateProduction,
        deleteProduction,
        addLossType,
        updateLossType,
        deleteLossType,
        addLoss,
        updateLoss,
        deleteLoss,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};
