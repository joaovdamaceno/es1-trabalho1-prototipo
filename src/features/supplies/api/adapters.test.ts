import {
  SupplyContractError,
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

const supplierWire = {
  idFornecedor: 7,
  nome: 'Moinho Central',
  cnpj: '12.345.678/0001-95',
};

const unitWire = {
  id: 2,
  nome: 'Quilograma',
  sigla: 'kg',
};

const ingredientTypeWire = {
  idTipoIngrediente: 3,
  nome: 'Farinha de trigo',
  quantidadeEstoque: 25.5,
  unidadeMedida: unitWire,
};

describe('adapters de suprimentos', () => {
  it('normaliza fornecedor, telefone e unidade com a sigla publicada pelo back-end', () => {
    expect(toSupplier(supplierWire)).toEqual({
      id: 7,
      name: 'Moinho Central',
      cnpj: '12345678000195',
    });
    expect(toSupplierPhone({
      telefone: '(44) 99999-8888',
      fornecedor: supplierWire,
    })).toEqual({
      phone: '44999998888',
      supplier: {
        id: 7,
        name: 'Moinho Central',
        cnpj: '12345678000195',
      },
    });
    expect(toUnitOfMeasure(unitWire)).toEqual({
      id: 2,
      name: 'Quilograma',
      abbreviation: 'kg',
    });
  });

  it('normaliza o tipo de ingrediente com estoque e unidade aninhada', () => {
    expect(toIngredientType(ingredientTypeWire)).toEqual({
      id: 3,
      name: 'Farinha de trigo',
      stockQuantity: 25.5,
      unitOfMeasure: {
        id: 2,
        name: 'Quilograma',
        abbreviation: 'kg',
      },
    });

    expect(toIngredientType({
      ...ingredientTypeWire,
      quantidadeEstoque: 0,
    })).toMatchObject({ stockQuantity: 0 });
  });

  it('preserva dados opcionais ou legados sem derrubar a lista inteira', () => {
    expect(toIngredientType({
      ...ingredientTypeWire,
      quantidadeEstoque: null,
    }).stockQuantity).toBeNull();
    expect(toSupplierPhone({
      telefone: 'telefone legado - ramal 12',
      fornecedor: supplierWire,
    }).phone).toBe('telefone legado - ramal 12');
  });

  it('normaliza o ingrediente comercial com fornecedor e tipo aninhados', () => {
    expect(toIngredient({
      id: 9,
      nome: 'Farinha Premium',
      fornecedor: supplierWire,
      tipoIngrediente: ingredientTypeWire,
    })).toEqual({
      id: 9,
      name: 'Farinha Premium',
      supplier: {
        id: 7,
        name: 'Moinho Central',
        cnpj: '12345678000195',
      },
      ingredientType: {
        id: 3,
        name: 'Farinha de trigo',
        stockQuantity: 25.5,
        unitOfMeasure: {
          id: 2,
          name: 'Quilograma',
          abbreviation: 'kg',
        },
      },
    });
  });

  it('serializa os cinco cadastros com os nomes exatos do back-end', () => {
    expect(toFornecedorCreateWireDto({
      name: ' Moinho Central ',
      cnpj: '12.345.678/0001-95',
    })).toEqual({ nome: 'Moinho Central', cnpj: '12345678000195' });

    expect(toTelefoneFornecedorCreateWireDto({
      phone: '(44) 99999-8888',
      supplierId: 7,
    })).toEqual({ telefone: '44999998888', idFornecedor: 7 });

    expect(toUnidadeMedidaCreateWireDto({
      name: ' Quilograma ',
      abbreviation: ' kg ',
    })).toEqual({ nome: 'Quilograma', sigla: 'kg' });

    expect(toTipoIngredienteCreateWireDto({
      name: ' Farinha de trigo ',
      stockQuantity: 25.5,
      unitOfMeasureId: 2,
    })).toEqual({
      nome: 'Farinha de trigo',
      quantidadeEstoque: 25.5,
      idUnidadeMedida: 2,
    });

    expect(toIngredienteCreateWireDto({
      supplierId: 7,
      ingredientTypeId: 3,
      name: ' Farinha Premium ',
    })).toEqual({
      idFornecedor: 7,
      idTipoIngrediente: 3,
      nome: 'Farinha Premium',
    });
  });

  it('recusa identificadores, telefones e estoques inválidos vindos da API', () => {
    expect(() => toSupplier({ idFornecedor: 0, nome: null, cnpj: null }))
      .toThrow(SupplyContractError);
    expect(() => toSupplierPhone({ telefone: null, fornecedor: supplierWire }))
      .toThrow(SupplyContractError);
    expect(() => toIngredientType({
      ...ingredientTypeWire,
      quantidadeEstoque: -1,
    })).toThrow(SupplyContractError);
    expect(() => toIngredient({
      id: 9,
      nome: 'Farinha Premium',
      fornecedor: null,
      tipoIngrediente: ingredientTypeWire,
    })).toThrow(SupplyContractError);
  });
});
