import type {
  CreateSupplierIngredientInput,
  CreateSupplierInput,
} from './supplies';

export type SupplyValidationCode =
  | 'required'
  | 'too_short'
  | 'too_long'
  | 'invalid_cnpj'
  | 'invalid_id'
  | 'invalid_number'
  | 'must_be_positive'
  | 'too_many_decimal_places';

export interface SupplyValidationIssue {
  field: string;
  code: SupplyValidationCode;
  message: string;
}

export interface SupplyValidationResult {
  valid: boolean;
  issues: SupplyValidationIssue[];
}

export class SupplyValidationError extends Error {
  readonly issues: SupplyValidationIssue[];

  constructor(issues: SupplyValidationIssue[]) {
    super(issues[0]?.message ?? 'Os dados informados são inválidos.');
    this.name = 'SupplyValidationError';
    this.issues = issues;
  }
}

export const normalizeCnpj = (value: string) => value.replace(/\D/g, '');

export const formatCnpj = (value: string) => {
  const digits = normalizeCnpj(value).slice(0, 14);

  return digits
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d)/, '$1-$2');
};

const calculateCnpjDigit = (digits: number[], weights: number[]) => {
  const total = digits.reduce(
    (sum, digit, index) => sum + digit * (weights[index] ?? 0),
    0,
  );
  const remainder = total % 11;
  return remainder < 2 ? 0 : 11 - remainder;
};

export const isValidCnpj = (value: string) => {
  const normalized = normalizeCnpj(value);
  if (!/^\d{14}$/.test(normalized) || /^(\d)\1{13}$/.test(normalized)) {
    return false;
  }

  const digits = [...normalized].map(Number);
  const firstDigit = calculateCnpjDigit(
    digits.slice(0, 12),
    [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2],
  );
  const secondDigit = calculateCnpjDigit(
    [...digits.slice(0, 12), firstDigit],
    [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2],
  );

  return digits[12] === firstDigit && digits[13] === secondDigit;
};

const textIssues = (field: string, value: string, label: string) => {
  const normalized = value.trim();
  if (!normalized) {
    return [{ field, code: 'required' as const, message: `${label} é obrigatório.` }];
  }
  if (normalized.length < 2) {
    return [{
      field,
      code: 'too_short' as const,
      message: `${label} deve ter pelo menos 2 caracteres.`,
    }];
  }
  if (normalized.length > 120) {
    return [{
      field,
      code: 'too_long' as const,
      message: `${label} deve ter no máximo 120 caracteres.`,
    }];
  }

  return [];
};

const idIssue = (field: string, value: number, label: string) =>
  Number.isInteger(value) && value > 0
    ? []
    : [{ field, code: 'invalid_id' as const, message: `${label} deve ser selecionado.` }];

const hasAtMostDecimalPlaces = (value: number, decimalPlaces: number) => {
  const scale = 10 ** decimalPlaces;
  const scaledValue = value * scale;
  const tolerance = Number.EPSILON * Math.max(1, Math.abs(scaledValue)) * 4;

  return Math.abs(scaledValue - Math.round(scaledValue)) <= tolerance;
};

const positiveNumberIssues = (
  field: string,
  value: number,
  label: string,
  decimalPlaces: number,
) => {
  if (!Number.isFinite(value)) {
    return [{ field, code: 'invalid_number' as const, message: `${label} deve ser um número válido.` }];
  }
  if (value <= 0) {
    return [{ field, code: 'must_be_positive' as const, message: `${label} deve ser maior que zero.` }];
  }
  if (!hasAtMostDecimalPlaces(value, decimalPlaces)) {
    return [{
      field,
      code: 'too_many_decimal_places' as const,
      message: `${label} deve ter no máximo ${decimalPlaces} casas decimais.`,
    }];
  }

  return [];
};

const result = (issues: SupplyValidationIssue[]): SupplyValidationResult => ({
  valid: issues.length === 0,
  issues,
});

export const validateSupplierInput = (input: CreateSupplierInput) => {
  const issues: SupplyValidationIssue[] = [
    ...textIssues('name', input.name, 'Nome'),
  ];

  if (!isValidCnpj(input.cnpj)) {
    issues.push({
      field: 'cnpj',
      code: 'invalid_cnpj',
      message: 'Informe um CNPJ válido com 14 dígitos.',
    });
  }

  return result(issues);
};

export const validateSupplierIngredientInput = (
  input: CreateSupplierIngredientInput,
) => result([
  ...idIssue('supplierId', input.supplierId, 'Fornecedor'),
  ...idIssue('ingredientId', input.ingredientId, 'Ingrediente'),
  ...idIssue('unitOfMeasureId', input.unitOfMeasureId, 'Unidade de medida'),
  ...textIssues('name', input.name, 'Nome da oferta'),
  ...positiveNumberIssues('price', input.price, 'Preço', 2),
  ...positiveNumberIssues('quantity', input.quantity, 'Quantidade', 3),
]);

export const assertValidSupplyInput = (validation: SupplyValidationResult) => {
  if (!validation.valid) {
    throw new SupplyValidationError(validation.issues);
  }
};
