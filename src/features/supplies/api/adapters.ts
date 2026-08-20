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
import { normalizeCnpj, normalizePhone } from '../types';
import type {
  FornecedorCreateWireDto,
  IngredienteCreateWireDto,
  TelefoneFornecedorCreateWireDto,
  TipoIngredienteCreateWireDto,
  UnidadeMedidaCreateWireDto,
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

const asNonNegativeNumber = (value: unknown, path: string) => {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    throw new SupplyContractError(path, value, 'número finito maior ou igual a zero');
  }

  return value;
};

const asNullableNonNegativeNumber = (value: unknown, path: string) =>
    value === null ? null : asNonNegativeNumber(value, path);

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

const asPhone = (value: unknown, path: string) => {
  if (typeof value !== 'string' || !value.trim()) {
    throw new SupplyContractError(path, value, 'telefone não vazio');
  }

  const phone = normalizePhone(value);
  return /^\d{10,11}$/.test(phone) ? phone : value.trim();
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

export const toSupplierPhone = (dto: unknown): SupplierPhone => {
  const record = asRecord(dto, 'telefoneFornecedor');

  return {
    phone: asPhone(record.telefone, 'telefoneFornecedor.telefone'),
    supplier: toSupplier(record.fornecedor),
  };
};

export const toUnitOfMeasure = (dto: unknown): UnitOfMeasure => {
  const record = asRecord(dto, 'unidadeMedida');

  return {
    id: asId(record.id, 'unidadeMedida.id'),
    name: asText(record.nome, 'unidadeMedida.nome'),
    abbreviation: asText(record.sigla, 'unidadeMedida.sigla'),
  };
};

export const toIngredientType = (dto: unknown): IngredientType => {
  const record = asRecord(dto, 'tipoIngrediente');

  return {
    id: asId(record.idTipoIngrediente, 'tipoIngrediente.idTipoIngrediente'),
    name: asText(record.nome, 'tipoIngrediente.nome'),
    stockQuantity: asNullableNonNegativeNumber(
        record.quantidadeEstoque,
        'tipoIngrediente.quantidadeEstoque',
    ),
    unitOfMeasure: toUnitOfMeasure(record.unidadeMedida),
  };
};

export const toIngredient = (dto: unknown): Ingredient => {
  const record = asRecord(dto, 'ingrediente');

  return {
    id: asId(record.id, 'ingrediente.id'),
    name: asText(record.nome, 'ingrediente.nome'),
    referencePrice: asNonNegativeNumber(
        record.precoReferencia,
        'ingrediente.precoReferencia',
    ),
    supplier: toSupplier(record.fornecedor),
    ingredientType: toIngredientType(record.tipoIngrediente),
  };
};

export const toFornecedorCreateWireDto = (
    input: CreateSupplier,
): FornecedorCreateWireDto => ({
  nome: input.name.trim(),
  cnpj: normalizeCnpj(input.cnpj),
});

export const toTelefoneFornecedorCreateWireDto = (
    input: CreateSupplierPhone,
): TelefoneFornecedorCreateWireDto => ({
  telefone: normalizePhone(input.phone),
  idFornecedor: input.supplierId,
});

export const toUnidadeMedidaCreateWireDto = (
    input: CreateUnitOfMeasure,
): UnidadeMedidaCreateWireDto => ({
  nome: input.name.trim(),
  sigla: input.abbreviation.trim(),
});

export const toTipoIngredienteCreateWireDto = (
    input: CreateIngredientType,
): TipoIngredienteCreateWireDto => ({
  nome: input.name.trim(),
  quantidadeEstoque: input.stockQuantity,
  idUnidadeMedida: input.unitOfMeasureId,
});

export const toIngredienteCreateWireDto = (
    input: CreateIngredient,
): IngredienteCreateWireDto => ({
  idFornecedor: input.supplierId,
  idTipoIngrediente: input.ingredientTypeId,
  nome: input.name.trim(),
  precoReferencia: input.referencePrice,
});