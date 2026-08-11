export interface Supplier {
  id: number;
  name: string;
  cnpj: string;
}

export interface Ingredient {
  id: number;
  name: string;
}

export interface UnitOfMeasure {
  id: number;
  name: string;
}

export interface SupplierIngredient {
  id: number;
  name: string;
  price: number;
  quantity: number;
  supplier: Supplier;
  ingredient: Ingredient;
  unitOfMeasure: UnitOfMeasure;
}

export interface CreateSupplierInput {
  name: string;
  cnpj: string;
}

export interface CreateSupplierIngredientInput {
  supplierId: number;
  ingredientId: number;
  unitOfMeasureId: number;
  name: string;
  price: number;
  quantity: number;
}
