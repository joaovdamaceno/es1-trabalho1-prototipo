import {
  formatCnpj,
  isValidCnpj,
  normalizeCnpj,
  validateSupplierIngredientInput,
  validateSupplierInput,
} from './validation';

describe('validação de CNPJ', () => {
  const validCnpj = '12.345.678/0001-95';

  it('normaliza e formata sem perder dígitos', () => {
    expect(normalizeCnpj(validCnpj)).toBe('12345678000195');
    expect(formatCnpj('12345678000195')).toBe(validCnpj);
  });

  it('valida os dígitos verificadores', () => {
    expect(isValidCnpj(validCnpj)).toBe(true);
    expect(isValidCnpj('12.345.678/0001-90')).toBe(false);
    expect(isValidCnpj('11.111.111/1111-11')).toBe(false);
  });

  it('aceita um CNPJ real válido no cadastro do fornecedor', () => {
    expect(validateSupplierInput({ name: 'Fornecedor', cnpj: validCnpj })).toEqual({
      valid: true,
      issues: [],
    });
  });

  it('aplica os mesmos limites de nome usados pelos formulários', () => {
    expect(validateSupplierInput({ name: 'A', cnpj: validCnpj }).issues)
      .toContainEqual(expect.objectContaining({ field: 'name', code: 'too_short' }));
    expect(validateSupplierInput({ name: 'A'.repeat(121), cnpj: validCnpj }).issues)
      .toContainEqual(expect.objectContaining({ field: 'name', code: 'too_long' }));
  });
});

describe('validação de preço e quantidade', () => {
  const validInput = {
    supplierId: 1,
    ingredientId: 2,
    unitOfMeasureId: 3,
    name: 'Saco de farinha',
    price: 12.34,
    quantity: 1.125,
  };

  it('aceita centavos no preço e milésimos na quantidade', () => {
    expect(validateSupplierIngredientInput(validInput)).toEqual({
      valid: true,
      issues: [],
    });
  });

  it('recusa precisão maior que a suportada pela tela', () => {
    expect(validateSupplierIngredientInput({ ...validInput, price: 12.345 }).issues)
      .toContainEqual(expect.objectContaining({
        field: 'price',
        code: 'too_many_decimal_places',
      }));
    expect(validateSupplierIngredientInput({ ...validInput, quantity: 1.1234 }).issues)
      .toContainEqual(expect.objectContaining({
        field: 'quantity',
        code: 'too_many_decimal_places',
      }));
  });
});
