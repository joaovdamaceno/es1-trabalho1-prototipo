import type {
  CreateSupplierIngredientInput,
  CreateSupplierInput,
  Ingredient,
  Supplier,
  SupplierIngredient,
  UnitOfMeasure,
} from '../types';
import { normalizeCnpj } from '../types';
import type {
  FornecedorCreateWireDto,
  IngredienteFornecedorCreateWireDto,
} from './wireTypes';

export class SupplyContractError extends Error {
  readonly path: string;
  readonly value: unknown;

  constructor(path: string, value: unknown, expected: string) {
    super(`Resposta inválida da API em "${path}": esperado ${expected}.`);
    this.name = 'SupplyContractError';
    this.path = path;
    this.value = value;
  }
}

const asRecord = (value: unknown, path: string) => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new SupplyContractError(path, value, 'objeto');
  }

  return value as Record<string, unknown>;
};

const asId = (value: unknown, path: string) => {
  if (!Number.isInteger(value) || (value as number) <= 0) {
    throw new SupplyContractError(path, value, 'identificador inteiro positivo');
  }

  return value as number;
};

const asText = (value: unknown, path: string) => {
  if (value === null || value === undefined) {
    return '';
  }
  if (typeof value !== 'string') {
    throw new SupplyContractError(path, value, 'texto ou null');
  }

  return value;
};

const asPositiveNumber = (value: unknown, path: string) => {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
    throw new SupplyContractError(path, value, 'número finito maior que zero');
  }

  return value;
};

const asCnpj = (value: unknown, path: string) => {
  if (value === null || value === undefined) {
    return '';
  }
  if (typeof value === 'string') {
    return normalizeCnpj(value);
  }
  if (typeof value !== 'number' || !Number.isInteger(value)) {
    throw new SupplyContractError(path, value, 'texto, número inteiro ou null');
  }

  return String(value);
};

export const requireWireList = (value: unknown, path: string) => {
  if (!Array.isArray(value)) {
    throw new SupplyContractError(path, value, 'lista');
  }

  return value as unknown[];
};

export const toSupplier = (dto: unknown): Supplier => {
  const record = asRecord(dto, 'fornecedor');

  return {
    id: asId(record.idFornecedor, 'fornecedor.idFornecedor'),
    name: asText(record.nome, 'fornecedor.nome'),
    cnpj: asCnpj(record.cnpj, 'fornecedor.cnpj'),
  };
};

export const toIngredient = (dto: unknown): Ingredient => {
  const record = asRecord(dto, 'ingrediente');

  return {
    id: asId(record.idIngrediente, 'ingrediente.idIngrediente'),
    name: asText(record.nome, 'ingrediente.nome'),
  };
};

export const toUnitOfMeasure = (
  dto: unknown,
): UnitOfMeasure => {
  const record = asRecord(dto, 'unidadeMedida');

  return {
    id: asId(record.id, 'unidadeMedida.id'),
    name: asText(record.nome, 'unidadeMedida.nome'),
  };
};

export const toSupplierIngredient = (
  dto: unknown,
): SupplierIngredient => {
  const record = asRecord(dto, 'ingredienteFornecedor');

  return {
    id: asId(record.id, 'ingredienteFornecedor.id'),
    name: asText(record.nome, 'ingredienteFornecedor.nome'),
    price: asPositiveNumber(record.preco, 'ingredienteFornecedor.preco'),
    quantity: asPositiveNumber(record.quantidade, 'ingredienteFornecedor.quantidade'),
    supplier: toSupplier(record.fornecedor),
    ingredient: toIngredient(record.ingrediente),
    unitOfMeasure: toUnitOfMeasure(record.unidadeMedida),
  };
};

export const toFornecedorCreateWireDto = (
  input: CreateSupplierInput,
): FornecedorCreateWireDto => ({
  nome: input.name.trim(),
  cnpj: normalizeCnpj(input.cnpj),
});

export const toIngredienteFornecedorCreateWireDto = (
  input: CreateSupplierIngredientInput,
): IngredienteFornecedorCreateWireDto => ({
  idFornecedor: input.supplierId,
  idUnidadeMedida: input.unitOfMeasureId,
  idIngrediente: input.ingredientId,
  preco: input.price,
  quantidade: input.quantity,
  nome: input.name.trim(),
});
