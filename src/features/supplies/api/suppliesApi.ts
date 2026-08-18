import { apiClient, type ApiRequestOptions } from '../../../shared/api';
import type {
  CreateIngredient,
  CreateIngredientType,
  CreateSupplier,
  CreateSupplierPhone,
  CreateUnitOfMeasure,
  Ingredient,
  IngredientType,
  Supplier,
  SupplierPhone,
  UnitOfMeasure,
} from '../types';
import {
  assertValidSupplyInput,
  validateIngredientInput,
  validateIngredientTypeInput,
  validateSupplierInput,
  validateSupplierPhoneInput,
  validateUnitOfMeasureInput,
} from '../types';
import {
  requireWireList,
  toFornecedorCreateWireDto,
  toIngredient,
  toIngredienteCreateWireDto,
  toIngredientType,
  toSupplier,
  toSupplierPhone,
  toTelefoneFornecedorCreateWireDto,
  toTipoIngredienteCreateWireDto,
  toUnidadeMedidaCreateWireDto,
  toUnitOfMeasure,
} from './adapters';
import type {
  FornecedorWireDto,
  IngredienteWireDto,
  TelefoneFornecedorWireDto,
  TipoIngredienteWireDto,
  UnidadeMedidaWireDto,
} from './wireTypes';

export const SUPPLIES_ENDPOINTS = {
  suppliers: '/fornecedor',
  supplierPhones: '/telefone-fornecedor',
  ingredientTypes: '/tipo-ingrediente',
  ingredients: '/ingrediente',
  unitsOfMeasure: '/unidade-medida',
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

export const getSupplier = async (
  id: number,
  options?: SupplyApiOptions,
): Promise<Supplier> => {
  const response = await apiClient.get<FornecedorWireDto>(
    `${SUPPLIES_ENDPOINTS.suppliers}/${id}`,
    options,
  );

  return toSupplier(response);
};

export const createSupplier = async (
  input: CreateSupplier,
  options?: SupplyApiOptions,
): Promise<void> => {
  assertValidSupplyInput(validateSupplierInput(input));
  await apiClient.post(
    SUPPLIES_ENDPOINTS.suppliers,
    toFornecedorCreateWireDto(input),
    options,
  );
};

export const listSupplierPhones = async (
  options?: SupplyApiOptions,
): Promise<SupplierPhone[]> => {
  const response = await apiClient.get<TelefoneFornecedorWireDto[]>(
    SUPPLIES_ENDPOINTS.supplierPhones,
    options,
  );

  return requireWireList(response, 'telefonesFornecedor').map(toSupplierPhone);
};

export const createSupplierPhone = async (
  input: CreateSupplierPhone,
  options?: SupplyApiOptions,
): Promise<void> => {
  assertValidSupplyInput(validateSupplierPhoneInput(input));
  await apiClient.post(
    SUPPLIES_ENDPOINTS.supplierPhones,
    toTelefoneFornecedorCreateWireDto(input),
    options,
  );
};

export const listIngredientTypes = async (
  options?: SupplyApiOptions,
): Promise<IngredientType[]> => {
  const response = await apiClient.get<TipoIngredienteWireDto[]>(
    SUPPLIES_ENDPOINTS.ingredientTypes,
    options,
  );

  return requireWireList(response, 'tiposIngrediente').map(toIngredientType);
};

export const getIngredientType = async (
  id: number,
  options?: SupplyApiOptions,
): Promise<IngredientType> => {
  const response = await apiClient.get<TipoIngredienteWireDto>(
    `${SUPPLIES_ENDPOINTS.ingredientTypes}/${id}`,
    options,
  );

  return toIngredientType(response);
};

export const createIngredientType = async (
  input: CreateIngredientType,
  options?: SupplyApiOptions,
): Promise<void> => {
  assertValidSupplyInput(validateIngredientTypeInput(input));
  await apiClient.post(
    SUPPLIES_ENDPOINTS.ingredientTypes,
    toTipoIngredienteCreateWireDto(input),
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

export const getIngredient = async (
  id: number,
  options?: SupplyApiOptions,
): Promise<Ingredient> => {
  const response = await apiClient.get<IngredienteWireDto>(
    `${SUPPLIES_ENDPOINTS.ingredients}/${id}`,
    options,
  );

  return toIngredient(response);
};

export const createIngredient = async (
  input: CreateIngredient,
  options?: SupplyApiOptions,
): Promise<void> => {
  assertValidSupplyInput(validateIngredientInput(input));
  await apiClient.post(
    SUPPLIES_ENDPOINTS.ingredients,
    toIngredienteCreateWireDto(input),
    options,
  );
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

export const createUnitOfMeasure = async (
  input: CreateUnitOfMeasure,
  options?: SupplyApiOptions,
): Promise<void> => {
  assertValidSupplyInput(validateUnitOfMeasureInput(input));
  await apiClient.post(
    SUPPLIES_ENDPOINTS.unitsOfMeasure,
    toUnidadeMedidaCreateWireDto(input),
    options,
  );
};
