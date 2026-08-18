import {
  formatQuantity,
  normalizeSearchText,
  parseDecimalInput,
} from './suppliesFormatting';

describe('formatação pt-BR de suprimentos', () => {
  it('exibe quantidades de estoque no padrão brasileiro', () => {
    expect(formatQuantity(12.375)).toBe('12,375');
  });

  it('interpreta decimais digitados com vírgula ou ponto', () => {
    expect(parseDecimalInput('42,50')).toBe(42.5);
    expect(parseDecimalInput('42.50')).toBe(42.5);
    expect(parseDecimalInput('1.234,56')).toBe(1234.56);
    expect(parseDecimalInput('')).toBeNull();
    expect(parseDecimalInput('valor')).toBeNull();
  });

  it('normaliza busca sem acentos e sem diferenciar maiúsculas', () => {
    expect(normalizeSearchText('  PÃO Francês  ')).toBe('pao frances');
  });
});
