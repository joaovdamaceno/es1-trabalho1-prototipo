import {
  formatCnpj,
  formatPhone,
  isValidCnpj,
  isValidPhone,
  normalizeCnpj,
  normalizePhone,
  validateIngredientInput,
  validateIngredientTypeInput,
  validateSupplierInput,
  validateSupplierPhoneInput,
  validateUnitOfMeasureInput,
} from './validation';

describe('validação de fornecedor', () => {
  const validCnpj = '12.345.678/0001-95';

  it('normaliza, formata e valida o CNPJ sem perder dígitos', () => {
    expect(normalizeCnpj(validCnpj)).toBe('12345678000195');
    expect(formatCnpj('12345678000195')).toBe(validCnpj);
    expect(isValidCnpj(validCnpj)).toBe(true);
    expect(isValidCnpj('12.345.678/0001-90')).toBe(false);
    expect(isValidCnpj('11.111.111/1111-11')).toBe(false);
  });

  it('aceita os dados válidos do fornecedor', () => {
    expect(validateSupplierInput({ name: 'Fornecedor', cnpj: validCnpj })).toEqual({
      valid: true,
      issues: [],
    });
  });

  it('aplica os limites de nome e exige um CNPJ válido', () => {
    expect(validateSupplierInput({ name: 'A', cnpj: validCnpj }).issues)
      .toContainEqual(expect.objectContaining({ field: 'name', code: 'too_short' }));
    expect(validateSupplierInput({ name: 'A'.repeat(121), cnpj: validCnpj }).issues)
      .toContainEqual(expect.objectContaining({ field: 'name', code: 'too_long' }));
    expect(validateSupplierInput({ name: 'Fornecedor', cnpj: '123' }).issues)
      .toContainEqual(expect.objectContaining({ field: 'cnpj', code: 'invalid_cnpj' }));
  });
});

describe('validação de telefone do fornecedor', () => {
  it('normaliza e formata telefones fixos e celulares', () => {
    expect(normalizePhone('(44) 3333-4444')).toBe('4433334444');
    expect(normalizePhone('(44) 99999-8888')).toBe('44999998888');
    expect(formatPhone('4433334444')).toBe('(44) 3333-4444');
    expect(formatPhone('44999998888')).toBe('(44) 99999-8888');
    expect(isValidPhone('(44) 3333-4444')).toBe(true);
    expect(isValidPhone('(44) 99999-8888')).toBe(true);
  });

  it('exige telefone com DDD e fornecedor existente', () => {
    expect(validateSupplierPhoneInput({ phone: '44999998888', supplierId: 1 })).toEqual({
      valid: true,
      issues: [],
    });

    const issues = validateSupplierPhoneInput({ phone: '9999-8888', supplierId: 0 }).issues;
    expect(issues).toContainEqual(
      expect.objectContaining({ field: 'phone', code: 'invalid_phone' }),
    );
    expect(issues).toContainEqual(
      expect.objectContaining({ field: 'supplierId', code: 'invalid_id' }),
    );
  });
});

describe('validação de tipo de ingrediente', () => {
  const validInput = {
    name: 'Farinha de trigo',
    stockQuantity: 12.375,
    unitOfMeasureId: 3,
  };

  it('aceita estoque zero e até três casas decimais', () => {
    expect(validateIngredientTypeInput(validInput)).toEqual({ valid: true, issues: [] });
    expect(validateIngredientTypeInput({ ...validInput, stockQuantity: 0 })).toEqual({
      valid: true,
      issues: [],
    });
  });

  it('recusa estoque negativo, precisão excessiva e unidade inválida', () => {
    expect(validateIngredientTypeInput({ ...validInput, stockQuantity: -1 }).issues)
      .toContainEqual(expect.objectContaining({
        field: 'stockQuantity',
        code: 'must_be_non_negative',
      }));
    expect(validateIngredientTypeInput({ ...validInput, stockQuantity: 1.1234 }).issues)
      .toContainEqual(expect.objectContaining({
        field: 'stockQuantity',
        code: 'too_many_decimal_places',
      }));
    expect(validateIngredientTypeInput({ ...validInput, unitOfMeasureId: 0 }).issues)
      .toContainEqual(expect.objectContaining({ field: 'unitOfMeasureId', code: 'invalid_id' }));
  });
});

describe('validação de unidade de medida', () => {
  it('aceita nome e sigla preenchidos, incluindo siglas de um caractere', () => {
    expect(validateUnitOfMeasureInput({ name: 'Litro', abbreviation: 'L' })).toEqual({
      valid: true,
      issues: [],
    });
  });

  it('recusa nome inválido, sigla vazia e sigla acima do limite', () => {
    expect(validateUnitOfMeasureInput({ name: 'Q', abbreviation: 'kg' }).issues)
      .toContainEqual(expect.objectContaining({ field: 'name', code: 'too_short' }));
    expect(validateUnitOfMeasureInput({ name: 'Quilograma', abbreviation: ' ' }).issues)
      .toContainEqual(expect.objectContaining({ field: 'abbreviation', code: 'required' }));
    expect(validateUnitOfMeasureInput({
      name: 'Unidade extensa',
      abbreviation: 'a'.repeat(13),
    }).issues).toContainEqual(expect.objectContaining({
      field: 'abbreviation',
      code: 'too_long',
    }));
  });
});

describe('validação de ingrediente comercial', () => {
  it('exige fornecedor, tipo de ingrediente e nome', () => {
    expect(validateIngredientInput({
      supplierId: 1,
      ingredientTypeId: 2,
      name: 'Farinha Premium',
    })).toEqual({ valid: true, issues: [] });

    const issues = validateIngredientInput({
      supplierId: 0,
      ingredientTypeId: 0,
      name: ' ',
    }).issues;
    expect(issues).toEqual(expect.arrayContaining([
      expect.objectContaining({ field: 'supplierId', code: 'invalid_id' }),
      expect.objectContaining({ field: 'ingredientTypeId', code: 'invalid_id' }),
      expect.objectContaining({ field: 'name', code: 'required' }),
    ]));
  });
});
