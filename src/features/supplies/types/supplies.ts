export interface Supplier {
  id: number;
  name: string;
  cnpj: string;
}

export interface SupplierPhone {
  phone: string;
  supplier: Supplier;
}

export interface UnitOfMeasure {
  id: number;
  name: string;
  abbreviation: string;
}

export interface IngredientType {
  id: number;
  name: string;
  stockQuantity: number | null;
  unitOfMeasure: UnitOfMeasure;
}

export interface Ingredient {
  id: number;
  name: string;
  supplier: Supplier;
  ingredientType: IngredientType;
}

export interface CreateSupplier {
  name: string;
  cnpj: string;
}

export interface CreateSupplierPhone {
  phone: string;
  supplierId: number;
}

export interface CreateUnitOfMeasure {
  name: string;
  abbreviation: string;
}

export interface CreateIngredientType {
  name: string;
  stockQuantity: number;
  unitOfMeasureId: number;
}

export interface CreateIngredient {
  supplierId: number;
  ingredientTypeId: number;
  name: string;
}
