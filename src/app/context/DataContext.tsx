import { useState, type PropsWithChildren } from 'react';
import { DataContext } from './DataContextDefinition';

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

export interface RecipeIngredient {
  ingredientId: string;
  quantity: number;
}

export interface Recipe {
  id: string;
  productId: string;
  ingredients: RecipeIngredient[];
}

export interface Supplier {
  id: string;
  name: string;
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
  customerId?: string | undefined;
  items: Array<{ productId: string; quantity: number; unitPrice: number }>;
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

export interface DataContextValue {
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
  saveProductWithRecipe: (product: Product, recipeIngredients: RecipeIngredient[]) => void;
  addRecipe: (recipe: Recipe) => void;
  updateRecipe: (id: string, recipe: Recipe) => void;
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

const initialProducts: Product[] = [
  { id: '1', name: 'Pão Francês', description: 'Pão tradicional francês', estimatedCost: 0.5, salePrice: 0.8, active: true },
  { id: '2', name: 'Pão Integral', description: 'Pão integral saudável', estimatedCost: 0.7, salePrice: 1.2, active: true },
  { id: '3', name: 'Pão de Queijo', description: 'Pão de queijo mineiro', estimatedCost: 0.4, salePrice: 0.9, active: true },
  { id: '4', name: 'Broa de Milho', description: 'Broa tradicional de milho', estimatedCost: 0.6, salePrice: 1, active: true },
  { id: '5', name: 'Pão Doce', description: 'Pão doce recheado', estimatedCost: 0.8, salePrice: 1.5, active: true },
];

const initialIngredients: Ingredient[] = [
  { id: '1', name: 'Farinha de trigo', unit: 'kg', stockQuantity: 500, minStock: 100, unitCost: 4.5 },
  { id: '2', name: 'Fermento', unit: 'kg', stockQuantity: 50, minStock: 20, unitCost: 12 },
  { id: '3', name: 'Sal', unit: 'kg', stockQuantity: 80, minStock: 20, unitCost: 2.5 },
  { id: '4', name: 'Açúcar', unit: 'kg', stockQuantity: 150, minStock: 50, unitCost: 3.5 },
  { id: '5', name: 'Leite', unit: 'L', stockQuantity: 100, minStock: 30, unitCost: 4 },
  { id: '6', name: 'Ovos', unit: 'dúzia', stockQuantity: 40, minStock: 15, unitCost: 8 },
  { id: '7', name: 'Queijo', unit: 'kg', stockQuantity: 30, minStock: 10, unitCost: 25 },
  { id: '8', name: 'Milho', unit: 'kg', stockQuantity: 60, minStock: 20, unitCost: 5 },
];

const initialRecipes: Recipe[] = [
  {
    id: '1',
    productId: '1',
    ingredients: [
      { ingredientId: '1', quantity: 1 },
      { ingredientId: '2', quantity: 0.02 },
      { ingredientId: '3', quantity: 0.02 },
    ],
  },
  {
    id: '2',
    productId: '3',
    ingredients: [
      { ingredientId: '1', quantity: 0.5 },
      { ingredientId: '7', quantity: 0.3 },
      { ingredientId: '6', quantity: 0.1 },
    ],
  },
];

const initialCustomers: Customer[] = [
  { id: '1', name: 'Cliente Balcão', type: 'balcao', document: '', phone: '', email: '', address: '' },
  { id: '2', name: 'Mercado São João', type: 'atacado', document: '22.333.444/0001-55', phone: '(41) 3333-2222', email: 'compras@mercadosaojoao.com.br', address: 'Rua São João, 789' },
  { id: '3', name: 'Mercearia Central', type: 'atacado', document: '33.444.555/0001-66', phone: '(41) 4444-3333', email: 'mercearia@central.com.br', address: 'Av. Brasil, 321' },
  { id: '4', name: 'Supermercado Avenida', type: 'atacado', document: '44.555.666/0001-77', phone: '(41) 5555-4444', email: 'fornecedores@superavenida.com.br', address: 'Av. Avenida, 654' },
];

export function DataProvider({ children }: PropsWithChildren) {
  const [products, setProducts] = useState(initialProducts);
  const [recipes, setRecipes] = useState(initialRecipes);
  const [customers, setCustomers] = useState(initialCustomers);
  const [sales, setSales] = useState<Sale[]>([
    { id: '1', date: '2026-06-10', customerType: 'atacado', customerId: '2', items: [{ productId: '1', quantity: 500, unitPrice: 0.8 }, { productId: '2', quantity: 200, unitPrice: 1.2 }], total: 640 },
    { id: '2', date: '2026-06-11', customerType: 'balcao', items: [{ productId: '3', quantity: 10, unitPrice: 0.9 }], total: 9 },
  ]);
  const [purchases, setPurchases] = useState<Purchase[]>([
    { id: '1', date: '2026-06-05', ingredientId: '1', quantity: 100, unitCost: 4.5, supplierId: '1', total: 450 },
    { id: '2', date: '2026-06-07', ingredientId: '5', quantity: 50, unitCost: 4, supplierId: '3', total: 200 },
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

  const suppliers: Supplier[] = [
    { id: '1', name: 'Distribuidora Alimentos Sul' },
    { id: '2', name: 'Atacado Farinhas Brasil' },
    { id: '3', name: 'Laticínios Paraná' },
  ];

  const saveProductWithRecipe = (product: Product, recipeIngredients: RecipeIngredient[]) => {
    setProducts((current) => {
      const exists = current.some((item) => item.id === product.id);
      return exists
        ? current.map((item) => (item.id === product.id ? product : item))
        : [...current, product];
    });
    setRecipes((current) => {
      const existingRecipe = current.find((recipe) => recipe.productId === product.id);
      const nextRecipe: Recipe = {
        id: existingRecipe?.id ?? `recipe-${product.id}`,
        productId: product.id,
        ingredients: recipeIngredients,
      };
      return existingRecipe
        ? current.map((recipe) => (recipe.id === existingRecipe.id ? nextRecipe : recipe))
        : [...current, nextRecipe];
    });
  };

  return (
    <DataContext.Provider
      value={{
        products,
        ingredients: initialIngredients,
        recipes,
        suppliers,
        customers,
        sales,
        purchases,
        productions,
        lossTypes,
        losses,
        addProduct: (product) => setProducts((current) => [...current, product]),
        updateProduct: (id, product) => setProducts((current) => current.map((item) => (item.id === id ? product : item))),
        deleteProduct: (id) => {
          setProducts((current) => current.filter((item) => item.id !== id));
          setRecipes((current) => current.filter((recipe) => recipe.productId !== id));
        },
        saveProductWithRecipe,
        addRecipe: (recipe) => setRecipes((current) => [...current, recipe]),
        updateRecipe: (id, recipe) => setRecipes((current) => current.map((item) => (item.id === id ? recipe : item))),
        addCustomer: (customer) => setCustomers((current) => [...current, customer]),
        updateCustomer: (id, customer) => setCustomers((current) => current.map((item) => (item.id === id ? customer : item))),
        deleteCustomer: (id) => setCustomers((current) => current.filter((item) => item.id !== id)),
        addSale: (sale) => setSales((current) => [...current, sale]),
        addPurchase: (purchase) => setPurchases((current) => [...current, purchase]),
        addProduction: (production) => setProductions((current) => [...current, production]),
        updateProduction: (id, production) => setProductions((current) => current.map((item) => (item.id === id ? production : item))),
        deleteProduction: (id) => setProductions((current) => current.filter((item) => item.id !== id)),
        addLossType: (lossType) => setLossTypes((current) => [...current, lossType]),
        updateLossType: (id, lossType) => setLossTypes((current) => current.map((item) => (item.id === id ? lossType : item))),
        deleteLossType: (id) => setLossTypes((current) => current.filter((item) => item.id !== id)),
        addLoss: (loss) => setLosses((current) => [...current, loss]),
        updateLoss: (id, loss) => setLosses((current) => current.map((item) => (item.id === id ? loss : item))),
        deleteLoss: (id) => setLosses((current) => current.filter((item) => item.id !== id)),
      }}
    >
      {children}
    </DataContext.Provider>
  );
}
