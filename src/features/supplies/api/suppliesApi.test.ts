import { apiClient } from '../../../shared/api';
import {
  createIngredient,
  createIngredientType,
  createSupplier,
  createSupplierPhone,
  createUnitOfMeasure,
  getIngredient,
  getIngredientType,
  getSupplier,
  listIngredients,
  listIngredientTypes,
  listSupplierPhones,
  listSuppliers,
  listUnitsOfMeasure,
} from './suppliesApi';

const supplierWire = {
  idFornecedor: 1,
  nome: 'Fornecedor Central',
  cnpj: '12345678000195',
};

const unitWire = {
  id: 3,
  nome: 'Quilograma',
  sigla: 'kg',
};

const ingredientTypeWire = {
  idTipoIngrediente: 2,
  nome: 'Farinha de trigo',
  quantidadeEstoque: 12.375,
  unidadeMedida: unitWire,
};

const ingredientWire = {
  id: 4,
  nome: 'Farinha Premium',
  fornecedor: supplierWire,
  tipoIngrediente: ingredientTypeWire,
};

const supplierPhoneWire = {
  telefone: '44999998888',
  fornecedor: supplierWire,
};

describe('suppliesApi', () => {
  it('usa as cinco rotas GET exatas e normaliza as respostas do back-end', async () => {
    const get = vi.spyOn(apiClient, 'get')
      .mockResolvedValueOnce([supplierWire])
      .mockResolvedValueOnce([supplierPhoneWire])
      .mockResolvedValueOnce([ingredientTypeWire])
      .mockResolvedValueOnce([ingredientWire])
      .mockResolvedValueOnce([unitWire]);

    await expect(listSuppliers()).resolves.toEqual([
      { id: 1, name: 'Fornecedor Central', cnpj: '12345678000195' },
    ]);
    await expect(listSupplierPhones()).resolves.toEqual([{
      phone: '44999998888',
      supplier: { id: 1, name: 'Fornecedor Central', cnpj: '12345678000195' },
    }]);
    await expect(listIngredientTypes()).resolves.toEqual([{
      id: 2,
      name: 'Farinha de trigo',
      stockQuantity: 12.375,
      unitOfMeasure: { id: 3, name: 'Quilograma', abbreviation: 'kg' },
    }]);
    await expect(listIngredients()).resolves.toEqual([{
      id: 4,
      name: 'Farinha Premium',
      supplier: { id: 1, name: 'Fornecedor Central', cnpj: '12345678000195' },
      ingredientType: {
        id: 2,
        name: 'Farinha de trigo',
        stockQuantity: 12.375,
        unitOfMeasure: { id: 3, name: 'Quilograma', abbreviation: 'kg' },
      },
    }]);
    await expect(listUnitsOfMeasure()).resolves.toEqual([
      { id: 3, name: 'Quilograma', abbreviation: 'kg' },
    ]);

    expect(get.mock.calls.map(([path]) => path)).toEqual([
      '/fornecedor',
      '/telefone-fornecedor',
      '/tipo-ingrediente',
      '/ingrediente',
      '/unidade-medida',
    ]);
  });

  it('envia o DTO exato de fornecedor e aceita o POST 200 vazio', async () => {
    const post = vi.spyOn(apiClient, 'post').mockResolvedValue(undefined);

    await expect(createSupplier({
      name: '  Fornecedor Central  ',
      cnpj: '12.345.678/0001-95',
    })).resolves.toBeUndefined();

    expect(post).toHaveBeenCalledWith('/fornecedor', {
      nome: 'Fornecedor Central',
      cnpj: '12345678000195',
    }, undefined);
  });

  it('consulta fornecedor, tipo de ingrediente e ingrediente pelos IDs publicados', async () => {
    const get = vi.spyOn(apiClient, 'get')
      .mockResolvedValueOnce(supplierWire)
      .mockResolvedValueOnce(ingredientTypeWire)
      .mockResolvedValueOnce(ingredientWire);

    await expect(getSupplier(1)).resolves.toEqual({
      id: 1,
      name: 'Fornecedor Central',
      cnpj: '12345678000195',
    });
    await expect(getIngredientType(2)).resolves.toMatchObject({
      id: 2,
      name: 'Farinha de trigo',
    });
    await expect(getIngredient(4)).resolves.toMatchObject({
      id: 4,
      name: 'Farinha Premium',
    });

    expect(get.mock.calls.map(([path]) => path)).toEqual([
      '/fornecedor/1',
      '/tipo-ingrediente/2',
      '/ingrediente/4',
    ]);
  });

  it('envia telefone normalizado e o ID do fornecedor', async () => {
    const post = vi.spyOn(apiClient, 'post').mockResolvedValue(undefined);

    await expect(createSupplierPhone({
      phone: '(44) 99999-8888',
      supplierId: 1,
    })).resolves.toBeUndefined();

    expect(post).toHaveBeenCalledWith('/telefone-fornecedor', {
      telefone: '44999998888',
      idFornecedor: 1,
    }, undefined);
  });

  it('envia nome, estoque e unidade no cadastro do tipo de ingrediente', async () => {
    const post = vi.spyOn(apiClient, 'post').mockResolvedValue(undefined);

    await expect(createIngredientType({
      name: '  Farinha de trigo  ',
      stockQuantity: 12.375,
      unitOfMeasureId: 3,
    })).resolves.toBeUndefined();

    expect(post).toHaveBeenCalledWith('/tipo-ingrediente', {
      nome: 'Farinha de trigo',
      quantidadeEstoque: 12.375,
      idUnidadeMedida: 3,
    }, undefined);
  });

  it('envia nome e sigla no cadastro da unidade de medida', async () => {
    const post = vi.spyOn(apiClient, 'post').mockResolvedValue(undefined);

    await expect(createUnitOfMeasure({
      name: '  Quilograma  ',
      abbreviation: ' kg ',
    })).resolves.toBeUndefined();

    expect(post).toHaveBeenCalledWith('/unidade-medida', {
      nome: 'Quilograma',
      sigla: 'kg',
    }, undefined);
  });

  it('envia somente fornecedor, tipo e nome no cadastro do ingrediente comercial', async () => {
    const post = vi.spyOn(apiClient, 'post').mockResolvedValue(undefined);

    await expect(createIngredient({
      supplierId: 1,
      ingredientTypeId: 2,
      name: '  Farinha Premium  ',
    })).resolves.toBeUndefined();

    expect(post).toHaveBeenCalledWith('/ingrediente', {
      idFornecedor: 1,
      idTipoIngrediente: 2,
      nome: 'Farinha Premium',
    }, undefined);
  });
});
