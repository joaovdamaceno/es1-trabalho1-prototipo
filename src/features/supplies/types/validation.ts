import type {
  CreateIngredient,
  CreateIngredientType,
  CreateSupplier,
  CreateSupplierPhone,
  CreateUnitOfMeasure,
} from './supplies';

export type SupplyValidationCode =
    | 'required'
    | 'too_short'
    | 'too_long'
    | 'invalid_cnpj'
    | 'invalid_phone'
    | 'invalid_id'
    | 'invalid_number'
    | 'must_be_non_negative'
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

export const normalizePhone = (value: string) => value.replace(/\D/g, '');

export const formatCnpj = (value: string) => {
  const digits = normalizeCnpj(value).slice(0, 14);

  return digits
      .replace(/^(\d{2})(\d)/, '$1.$2')
      .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
      .replace(/\.(\d{3})(\d)/, '.$1/$2')
      .replace(/(\d{4})(\d)/, '$1-$2');
};

export const formatPhone = (value: string) => {
  const digits = normalizePhone(value).slice(0, 11);
  if (digits.length <= 10) {
    return digits
        .replace(/^(\d{2})(\d)/, '($1) $2')
        .replace(/(\d{4})(\d)/, '$1-$2');
  }

  return digits
      .replace(/^(\d{2})(\d)/, '($1) $2')
      .replace(/(\d{5})(\d)/, '$1-$2');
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

export const isValidPhone = (value: string) => /^\d{10,11}$/.test(normalizePhone(value));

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

const nonNegativeNumberIssues = (
    field: string,
    value: number,
    label: string,
    decimalPlaces: number,
) => {
  if (!Number.isFinite(value)) {
    return [{
      field,
      code: 'invalid_number' as const,
      message: `${label} deve ser um número válido.`,
    }];
  }
  if (value < 0) {
    return [{
      field,
      code: 'must_be_non_negative' as const,
      message: `${label} deve ser maior ou igual a zero.`,
    }];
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

export const validateSupplierInput = (input: CreateSupplier) => {
  const issues: SupplyValidationIssue[] = [
    ...textIssues('name', input.name, 'Nome'),
  ];

  if (normalizeCnpj(input.cnpj).length !== 14) {
    issues.push({
      field: 'cnpj',
      code: 'invalid_cnpj',
      message: 'Informe um CNPJ válido com 14 dígitos.',
    });
  }

  return result(issues);
};

export const validateSupplierPhoneInput = (
    input: CreateSupplierPhone,
) => result([
  ...idIssue('supplierId', input.supplierId, 'Fornecedor'),
  ...(isValidPhone(input.phone)
      ? []
      : [{
        field: 'phone',
        code: 'invalid_phone' as const,
        message: 'Informe um telefone com DDD e 10 ou 11 dígitos.',
      }]),
]);

export const validateUnitOfMeasureInput = (
    input: CreateUnitOfMeasure,
) => {
  const issues: SupplyValidationIssue[] = [
    ...textIssues('name', input.name, 'Nome'),
  ];
  const abbreviation = input.abbreviation.trim();

  if (!abbreviation) {
    issues.push({
      field: 'abbreviation',
      code: 'required',
      message: 'Sigla é obrigatória.',
    });
  } else if (abbreviation.length > 12) {
    issues.push({
      field: 'abbreviation',
      code: 'too_long',
      message: 'Sigla deve ter no máximo 12 caracteres.',
    });
  }

  return result(issues);
};

export const validateIngredientTypeInput = (
    input: CreateIngredientType,
) => result([
  ...textIssues('name', input.name, 'Nome'),
  ...nonNegativeNumberIssues('stockQuantity', input.stockQuantity, 'Quantidade em estoque', 3),
  ...idIssue('unitOfMeasureId', input.unitOfMeasureId, 'Unidade de medida'),
]);

export const validateIngredientInput = (
    input: CreateIngredient,
) => result([
  ...idIssue('supplierId', input.supplierId, 'Fornecedor'),
  ...idIssue('ingredientTypeId', input.ingredientTypeId, 'Tipo de ingrediente'),
  ...textIssues('name', input.name, 'Nome'),
  ...nonNegativeNumberIssues(
      'referencePrice',
      input.referencePrice,
      'Preço de referência',
      2,
  ),
]);

export const assertValidSupplyInput = (validation: SupplyValidationResult) => {
  if (!validation.valid) {
    throw new SupplyValidationError(validation.issues);
  }
};