import { apiClient, type ApiRequestOptions } from '../../../shared/api';
import type {
  CreateSupplierIngredientInput,
  CreateSupplierInput,
  Ingredient,
  Supplier,
  SupplierIngredient,
  UnitOfMeasure,
} from '../types';
import {
  assertValidSupplyInput,
  validateSupplierIngredientInput,
  validateSupplierInput,
} from '../types';
import {
  requireWireList,
  toFornecedorCreateWireDto,
  toIngredienteFornecedorCreateWireDto,
  toIngredient,
  toSupplier,
  toSupplierIngredient,
  toUnitOfMeasure,
} from './adapters';
import type {
  FornecedorWireDto,
  IngredienteFornecedorWireDto,
  IngredienteWireDto,
  UnidadeMedidaWireDto,
} from './wireTypes';

export const SUPPLIES_ENDPOINTS = {
  suppliers: '/fornecedor',
  ingredients: '/ingrediente',
  unitsOfMeasure: '/unidade-medida',
  supplierIngredients: '/ingrediente-fornecedor',
} as const;

export type SupplyApiOptions = Pick<ApiRequestOptions, 'signal' | 'timeoutMs'>;

export const listSuppliers = async (
  options?: SupplyApiOptions,
): Promise<Supplier[]> => {
  const response = await apiClient.get<FornecedorWireDto[]>(
    SUPPLIES_ENDPOINTS.suppliers,
    options,
  );

  return requireWireList(response, 'fornecedores').map(toSupplier);
};

export const createSupplier = async (
  input: CreateSupplierInput,
  options?: SupplyApiOptions,
): Promise<void> => {
  assertValidSupplyInput(validateSupplierInput(input));
  await apiClient.post(
    SUPPLIES_ENDPOINTS.suppliers,
    toFornecedorCreateWireDto(input),
    options,
  );
};

export const listIngredients = async (
  options?: SupplyApiOptions,
): Promise<Ingredient[]> => {
  const response = await apiClient.get<IngredienteWireDto[]>(
    SUPPLIES_ENDPOINTS.ingredients,
    options,
  );

  return requireWireList(response, 'ingredientes').map(toIngredient);
};

export const listUnitsOfMeasure = async (
  options?: SupplyApiOptions,
): Promise<UnitOfMeasure[]> => {
  const response = await apiClient.get<UnidadeMedidaWireDto[]>(
    SUPPLIES_ENDPOINTS.unitsOfMeasure,
    options,
  );

  return requireWireList(response, 'unidadesMedida').map(toUnitOfMeasure);
};

export const listSupplierIngredients = async (
  options?: SupplyApiOptions,
): Promise<SupplierIngredient[]> => {
  const response = await apiClient.get<IngredienteFornecedorWireDto[]>(
    SUPPLIES_ENDPOINTS.supplierIngredients,
    options,
  );

  return requireWireList(response, 'ingredientesFornecedor').map(toSupplierIngredient);
};

export const createSupplierIngredient = async (
  input: CreateSupplierIngredientInput,
  options?: SupplyApiOptions,
): Promise<void> => {
  assertValidSupplyInput(validateSupplierIngredientInput(input));
  await apiClient.post(
    SUPPLIES_ENDPOINTS.supplierIngredients,
    toIngredienteFornecedorCreateWireDto(input),
    options,
  );
};
