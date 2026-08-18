import { useState, type PropsWithChildren } from 'react';
import { DataContext } from './DataContextDefinition';

export interface Product {
  id: string;
  name: string;
  costPrice: number;
  salePrice: number;
  currentStock: number;
  instructions: string;
}

export interface UnitOfMeasure {
  id: string;
  name: string;
  abbreviation: string;
}

export interface IngredientType {
  id: string;
  name: string;
  quantity: number;
  unitOfMeasureId: string;
}

export interface Ingredient {
  id: string;
  ingredientTypeId: string;
  supplierId: string;
  stockQuantity: number;
  referencePrice: number;
  name: string;
}

export interface RecipeItem {
  ingredientTypeId: string;
  unitOfMeasureId: string;
  quantity: number;
}

export interface Recipe {
  id: string;
  productId: string;
  items: RecipeItem[];
}

export interface Supplier {
  id: string;
  name: string;
}

export interface SupplierPhone {
  supplierId: string;
  phone: string;
}

export interface CustomerType {
  id: string;
  name: string;
}

export interface Customer {
  id: string;
  customerTypeId: string;
  cnpj: string;
  cpf: string;
  name: string;
}

export interface CustomerPhone {
  customerId: string;
  phone: string;
}

export interface SaleItem {
  id: string;
  productId: string;
  quantity: number;
  unitPrice: number;
}

export interface Sale {
  id: string;
  date: string;
  customerId: string;
  items: SaleItem[];
}

export interface PurchaseItem {
  id: string;
  ingredientId: string;
  quantity: number;
  unitPrice: number;
}

export interface Purchase {
  id: string;
  supplierId: string;
  date: string;
  totalPrice: number;
  items: PurchaseItem[];
}

export interface Production {
  id: string;
  productId: string;
  date: string;
  quantity: number;
}

export interface LossType {
  id: string;
  name: string;
}

export interface Loss {
  id: string;
  lossTypeId: string;
  productId: string;
  quantity: number;
  date: string;
}

export interface DataContextValue {
  products: Product[];
  unitsOfMeasure: UnitOfMeasure[];
  ingredientTypes: IngredientType[];
  ingredients: Ingredient[];
  recipes: Recipe[];
  suppliers: Supplier[];
  supplierPhones: SupplierPhone[];
  customerTypes: CustomerType[];
  customers: Customer[];
  customerPhones: CustomerPhone[];
  sales: Sale[];
  purchases: Purchase[];
  productions: Production[];
  lossTypes: LossType[];
  losses: Loss[];
  saveProductWithRecipe: (product: Product, recipeItems: RecipeItem[]) => void;
  deleteProduct: (id: string) => void;
  addCustomer: (customer: Customer, phone: string) => void;
  updateCustomer: (id: string, customer: Customer, phone: string) => void;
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
  { id: '1', name: 'Pão Francês', costPrice: 0.5, salePrice: 0.8, currentStock: 320, instructions: 'Misturar, sovar, fermentar e assar.' },
  { id: '2', name: 'Pão Integral', costPrice: 0.7, salePrice: 1.2, currentStock: 85, instructions: 'Misturar as farinhas, fermentar e assar.' },
  { id: '3', name: 'Pão de Queijo', costPrice: 0.4, salePrice: 0.9, currentStock: 140, instructions: 'Misturar, modelar e assar.' },
  { id: '4', name: 'Broa de Milho', costPrice: 0.6, salePrice: 1, currentStock: 60, instructions: 'Misturar, modelar e assar.' },
  { id: '5', name: 'Pão Doce', costPrice: 0.8, salePrice: 1.5, currentStock: 45, instructions: 'Preparar a massa, rechear e assar.' },
];

const initialUnitsOfMeasure: UnitOfMeasure[] = [
  { id: '1', name: 'Quilograma', abbreviation: 'kg' },
  { id: '2', name: 'Litro', abbreviation: 'L' },
  { id: '3', name: 'Dúzia', abbreviation: 'dz' },
];

const initialIngredientTypes: IngredientType[] = [
  { id: '1', name: 'Farinha de trigo', quantity: 500, unitOfMeasureId: '1' },
  { id: '2', name: 'Fermento', quantity: 50, unitOfMeasureId: '1' },
  { id: '3', name: 'Sal', quantity: 80, unitOfMeasureId: '1' },
  { id: '4', name: 'Açúcar', quantity: 150, unitOfMeasureId: '1' },
  { id: '5', name: 'Leite', quantity: 100, unitOfMeasureId: '2' },
  { id: '6', name: 'Ovos', quantity: 40, unitOfMeasureId: '3' },
  { id: '7', name: 'Queijo', quantity: 30, unitOfMeasureId: '1' },
  { id: '8', name: 'Milho', quantity: 60, unitOfMeasureId: '1' },
];

const initialSuppliers: Supplier[] = [
  { id: '1', name: 'Distribuidora Alimentos Sul' },
  { id: '2', name: 'Atacado Farinhas Brasil' },
  { id: '3', name: 'Laticínios Paraná' },
];

const initialIngredients: Ingredient[] = [
  { id: '1', ingredientTypeId: '1', supplierId: '2', stockQuantity: 120, referencePrice: 4.5, name: 'Farinha de trigo especial' },
  { id: '2', ingredientTypeId: '2', supplierId: '1', stockQuantity: 18, referencePrice: 12, name: 'Fermento biológico' },
  { id: '3', ingredientTypeId: '3', supplierId: '1', stockQuantity: 25, referencePrice: 2.5, name: 'Sal refinado' },
  { id: '4', ingredientTypeId: '4', supplierId: '1', stockQuantity: 40, referencePrice: 3.5, name: 'Açúcar cristal' },
  { id: '5', ingredientTypeId: '5', supplierId: '3', stockQuantity: 30, referencePrice: 4, name: 'Leite integral' },
  { id: '6', ingredientTypeId: '6', supplierId: '3', stockQuantity: 12, referencePrice: 8, name: 'Ovos brancos' },
  { id: '7', ingredientTypeId: '7', supplierId: '3', stockQuantity: 8, referencePrice: 25, name: 'Queijo meia cura' },
  { id: '8', ingredientTypeId: '8', supplierId: '1', stockQuantity: 16, referencePrice: 5, name: 'Fubá de milho' },
];

const initialRecipes: Recipe[] = [
  {
    id: '1',
    productId: '1',
    items: [
      { ingredientTypeId: '1', unitOfMeasureId: '1', quantity: 1 },
      { ingredientTypeId: '2', unitOfMeasureId: '1', quantity: 0.02 },
      { ingredientTypeId: '3', unitOfMeasureId: '1', quantity: 0.02 },
    ],
  },
  {
    id: '2',
    productId: '3',
    items: [
      { ingredientTypeId: '1', unitOfMeasureId: '1', quantity: 0.5 },
      { ingredientTypeId: '7', unitOfMeasureId: '1', quantity: 0.3 },
      { ingredientTypeId: '6', unitOfMeasureId: '3', quantity: 0.1 },
    ],
  },
];

const initialCustomerTypes: CustomerType[] = [
  { id: '1', name: 'Balcão' },
  { id: '2', name: 'Atacado' },
];

const initialCustomers: Customer[] = [
  { id: '1', name: 'Cliente Balcão', customerTypeId: '1', cpf: '', cnpj: '' },
  { id: '2', name: 'Mercado São João', customerTypeId: '2', cpf: '', cnpj: '22333444000155' },
  { id: '3', name: 'Mercearia Central', customerTypeId: '2', cpf: '', cnpj: '33444555000166' },
  { id: '4', name: 'Supermercado Avenida', customerTypeId: '2', cpf: '', cnpj: '44555666000177' },
];

const initialCustomerPhones: CustomerPhone[] = [
  { customerId: '2', phone: '(41) 3333-2222' },
  { customerId: '3', phone: '(41) 4444-3333' },
  { customerId: '4', phone: '(41) 5555-4444' },
];

export function DataProvider({ children }: PropsWithChildren) {
  const [products, setProducts] = useState(initialProducts);
  const [recipes, setRecipes] = useState(initialRecipes);
  const [customers, setCustomers] = useState(initialCustomers);
  const [customerPhones, setCustomerPhones] = useState(initialCustomerPhones);
  const [sales, setSales] = useState<Sale[]>([
    {
      id: '1',
      date: '2026-06-10',
      customerId: '2',
      items: [
        { id: '1', productId: '1', quantity: 500, unitPrice: 0.8 },
        { id: '2', productId: '2', quantity: 200, unitPrice: 1.2 },
      ],
    },
    {
      id: '2',
      date: '2026-06-11',
      customerId: '1',
      items: [{ id: '3', productId: '3', quantity: 10, unitPrice: 0.9 }],
    },
  ]);
  const [purchases, setPurchases] = useState<Purchase[]>([
    {
      id: '1',
      date: '2026-06-05',
      supplierId: '2',
      totalPrice: 90,
      items: [{ id: '1', ingredientId: '1', quantity: 20, unitPrice: 4.5 }],
    },
    {
      id: '2',
      date: '2026-06-07',
      supplierId: '3',
      totalPrice: 120,
      items: [{ id: '2', ingredientId: '5', quantity: 30, unitPrice: 4 }],
    },
  ]);
  const [productions, setProductions] = useState<Production[]>([
    { id: '1', date: '2026-06-12', productId: '1', quantity: 1000 },
    { id: '2', date: '2026-06-12', productId: '3', quantity: 500 },
  ]);
  const [lossTypes, setLossTypes] = useState<LossType[]>([
    { id: '1', name: 'Erro de produção' },
    { id: '2', name: 'Produto danificado' },
    { id: '3', name: 'Sobra' },
    { id: '4', name: 'Vencimento' },
    { id: '5', name: 'Outro' },
  ]);
  const [losses, setLosses] = useState<Loss[]>([
    { id: '1', date: '2026-06-11', productId: '1', quantity: 50, lossTypeId: '3' },
    { id: '2', date: '2026-06-10', productId: '5', quantity: 10, lossTypeId: '1' },
  ]);

  const saveProductWithRecipe = (product: Product, recipeItems: RecipeItem[]) => {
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
        items: recipeItems,
      };
      return existingRecipe
        ? current.map((recipe) => (recipe.id === existingRecipe.id ? nextRecipe : recipe))
        : [...current, nextRecipe];
    });
  };

  const saveCustomerPhone = (customerId: string, phone: string) => {
    setCustomerPhones((current) => {
      const withoutCustomer = current.filter((item) => item.customerId !== customerId);
      return phone.trim()
        ? [...withoutCustomer, { customerId, phone: phone.trim() }]
        : withoutCustomer;
    });
  };

  return (
    <DataContext.Provider
      value={{
        products,
        unitsOfMeasure: initialUnitsOfMeasure,
        ingredientTypes: initialIngredientTypes,
        ingredients: initialIngredients,
        recipes,
        suppliers: initialSuppliers,
        supplierPhones: [
          { supplierId: '1', phone: '(41) 3222-1000' },
          { supplierId: '2', phone: '(41) 3222-2000' },
          { supplierId: '3', phone: '(41) 3222-3000' },
        ],
        customerTypes: initialCustomerTypes,
        customers,
        customerPhones,
        sales,
        purchases,
        productions,
        lossTypes,
        losses,
        saveProductWithRecipe,
        deleteProduct: (id) => {
          setProducts((current) => current.filter((item) => item.id !== id));
          setRecipes((current) => current.filter((recipe) => recipe.productId !== id));
        },
        addCustomer: (customer, phone) => {
          setCustomers((current) => [...current, customer]);
          saveCustomerPhone(customer.id, phone);
        },
        updateCustomer: (id, customer, phone) => {
          setCustomers((current) => current.map((item) => (item.id === id ? customer : item)));
          saveCustomerPhone(id, phone);
        },
        deleteCustomer: (id) => {
          setCustomers((current) => current.filter((item) => item.id !== id));
          setCustomerPhones((current) => current.filter((item) => item.customerId !== id));
        },
        addSale: (sale) => setSales((current) => [...current, sale]),
        addPurchase: (purchase) => setPurchases((current) => [...current, purchase]),
        addProduction: (production) => setProductions((current) => [...current, production]),
        updateProduction: (id, production) =>
          setProductions((current) => current.map((item) => (item.id === id ? production : item))),
        deleteProduction: (id) => setProductions((current) => current.filter((item) => item.id !== id)),
        addLossType: (lossType) => setLossTypes((current) => [...current, lossType]),
        updateLossType: (id, lossType) =>
          setLossTypes((current) => current.map((item) => (item.id === id ? lossType : item))),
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
