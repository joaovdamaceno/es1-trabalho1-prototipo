import { apiClient } from '../../../shared/api';
import {
  createSupplier,
  createSupplierIngredient,
  listIngredients,
  listSupplierIngredients,
  listSuppliers,
  listUnitsOfMeasure,
} from './suppliesApi';

describe('suppliesApi', () => {
  it('usa as quatro rotas GET exatas e normaliza as respostas', async () => {
    const get = vi.spyOn(apiClient, 'get')
      .mockResolvedValueOnce([{ idFornecedor: 1, nome: 'Fornecedor', cnpj: '12345678000195' }])
      .mockResolvedValueOnce([{ idIngrediente: 2, nome: 'Farinha' }])
      .mockResolvedValueOnce([{ id: 3, nome: 'kg' }])
      .mockResolvedValueOnce([{
        id: 4,
        nome: 'Saco de farinha',
        preco: 12.34,
        quantidade: 1.125,
        fornecedor: { idFornecedor: 1, nome: 'Fornecedor', cnpj: '12345678000195' },
        ingrediente: { idIngrediente: 2, nome: 'Farinha' },
        unidadeMedida: { id: 3, nome: 'kg' },
      }]);

    await expect(listSuppliers()).resolves.toEqual([
      { id: 1, name: 'Fornecedor', cnpj: '12345678000195' },
    ]);
    await expect(listIngredients()).resolves.toEqual([{ id: 2, name: 'Farinha' }]);
    await expect(listUnitsOfMeasure()).resolves.toEqual([{ id: 3, name: 'kg' }]);
    await expect(listSupplierIngredients()).resolves.toEqual([
      expect.objectContaining({ id: 4, price: 12.34, quantity: 1.125 }),
    ]);

    expect(get.mock.calls.map(([path]) => path)).toEqual([
      '/fornecedor',
      '/ingrediente',
      '/unidade-medida',
      '/ingrediente-fornecedor',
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

  it('envia IDs e decimais no DTO exato da oferta e aceita o POST 200 vazio', async () => {
    const post = vi.spyOn(apiClient, 'post').mockResolvedValue(undefined);

    await expect(createSupplierIngredient({
      supplierId: 1,
      ingredientId: 2,
      unitOfMeasureId: 3,
      name: '  Saco de farinha  ',
      price: 12.34,
      quantity: 1.125,
    })).resolves.toBeUndefined();

    expect(post).toHaveBeenCalledWith('/ingrediente-fornecedor', {
      idFornecedor: 1,
      idUnidadeMedida: 3,
      idIngrediente: 2,
      preco: 12.34,
      quantidade: 1.125,
      nome: 'Saco de farinha',
    }, undefined);
  });
});
