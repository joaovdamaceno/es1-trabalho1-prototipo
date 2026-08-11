import {
  SupplyContractError,
  toFornecedorCreateWireDto,
  toSupplier,
  toSupplierIngredient,
} from './adapters';

describe('adapters de suprimentos', () => {
  it('normaliza os diferentes nomes de identificador', () => {
    expect(toSupplier({
      idFornecedor: 7,
      nome: 'Moinho Central',
      cnpj: '12.345.678/0001-95',
    })).toEqual({
      id: 7,
      name: 'Moinho Central',
      cnpj: '12345678000195',
    });

    expect(toSupplierIngredient({
      id: 9,
      nome: 'Saco de farinha',
      preco: 150.5,
      quantidade: 25,
      fornecedor: {
        idFornecedor: 7,
        nome: 'Moinho Central',
        cnpj: '12345678000195',
      },
      ingrediente: { idIngrediente: 3, nome: 'Farinha' },
      unidadeMedida: { id: 2, nome: 'kg' },
    })).toMatchObject({
      id: 9,
      supplier: { id: 7 },
      ingredient: { id: 3 },
      unitOfMeasure: { id: 2 },
    });
  });

  it('serializa o CNPJ como string canônica', () => {
    expect(toFornecedorCreateWireDto({
      name: 'Moinho Central',
      cnpj: '12.345.678/0001-95',
    })).toEqual({
      nome: 'Moinho Central',
      cnpj: '12345678000195',
    });
  });

  it('recusa identificadores inválidos vindos da API', () => {
    expect(() => toSupplier({ idFornecedor: 0, nome: null, cnpj: null }))
      .toThrow(SupplyContractError);
  });

  it('não transforma preço ou quantidade ausente em zero', () => {
    const wireOffer = {
      id: 9,
      nome: 'Saco de farinha',
      preco: null,
      quantidade: 25,
      fornecedor: { idFornecedor: 7, nome: 'Moinho', cnpj: '12345678000195' },
      ingrediente: { idIngrediente: 3, nome: 'Farinha' },
      unidadeMedida: { id: 2, nome: 'kg' },
    };

    expect(() => toSupplierIngredient(wireOffer)).toThrow(SupplyContractError);
    expect(() => toSupplierIngredient({ ...wireOffer, preco: 10, quantidade: 0 }))
      .toThrow(SupplyContractError);
  });
});
