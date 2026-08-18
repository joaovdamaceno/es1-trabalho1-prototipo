import { render } from '@testing-library/react';
import type { ReactNode } from 'react';
import {
  DataProvider,
  type DataContextValue,
} from './DataContext';
import { calculateSaleTotal } from './domainCalculations';
import { useData } from './useData';

interface ContextProbeProps {
  children?: ReactNode;
  onRead: (value: DataContextValue) => void;
}

function ContextProbe({ children, onRead }: ContextProbeProps) {
  onRead(useData());
  return <>{children}</>;
}

const renderDataContext = () => {
  let contextValue: DataContextValue | undefined;

  render(
    <DataProvider>
      <ContextProbe onRead={(value) => { contextValue = value; }}>
        <span>Contexto carregado</span>
      </ContextProbe>
    </DataProvider>,
  );

  if (!contextValue) {
    throw new Error('O probe não recebeu o valor do DataProvider.');
  }

  return contextValue;
};

describe('DataProvider alinhado ao modelo relacional', () => {
  it('expõe produtos apenas com os campos previstos no modelo', () => {
    const { products } = renderDataContext();

    expect(products.length).toBeGreaterThan(0);
    products.forEach((product) => {
      expect(typeof product.id).toBe('string');
      expect(typeof product.name).toBe('string');
      expect(typeof product.costPrice).toBe('number');
      expect(typeof product.salePrice).toBe('number');
      expect(Number.isInteger(product.currentStock)).toBe(true);
      expect(product.currentStock).toBeGreaterThanOrEqual(0);
      expect(typeof product.instructions).toBe('string');
      expect(product).not.toHaveProperty('description');
      expect(product).not.toHaveProperty('active');
    });
  });

  it('expõe nome e sigla coerentes para cada unidade de medida', () => {
    const { unitsOfMeasure } = renderDataContext();

    expect(unitsOfMeasure).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ name: 'Quilograma', abbreviation: 'kg' }),
        expect.objectContaining({ name: 'Litro', abbreviation: 'L' }),
        expect.objectContaining({ name: 'Dúzia', abbreviation: 'dz' }),
      ]),
    );
    unitsOfMeasure.forEach((unit) => {
      expect(unit.name.trim()).not.toHaveLength(0);
      expect(unit.abbreviation.trim()).not.toHaveLength(0);
    });
  });

  it('resolve cada item de receita para um tipo de ingrediente e uma unidade', () => {
    const { recipes, products, ingredientTypes, unitsOfMeasure } = renderDataContext();
    let itemCount = 0;

    expect(recipes.length).toBeGreaterThan(0);
    recipes.forEach((recipe) => {
      expect(products.some((product) => product.id === recipe.productId)).toBe(true);

      recipe.items.forEach((item) => {
        itemCount += 1;
        expect(
          ingredientTypes.some((ingredientType) => ingredientType.id === item.ingredientTypeId),
        ).toBe(true);
        expect(
          unitsOfMeasure.some((unit) => unit.id === item.unitOfMeasureId),
        ).toBe(true);
      });
    });
    expect(itemCount).toBeGreaterThan(0);
  });

  it('resolve ingredientes para seus tipos e fornecedores', () => {
    const { ingredients, ingredientTypes, suppliers } = renderDataContext();

    expect(ingredients.length).toBeGreaterThan(0);
    ingredients.forEach((ingredient) => {
      expect(Number.isInteger(ingredient.stockQuantity)).toBe(true);
      expect(ingredient.stockQuantity).toBeGreaterThanOrEqual(0);
      expect(ingredient.referencePrice).toBeGreaterThanOrEqual(0);
      expect(
        ingredientTypes.some((ingredientType) => ingredientType.id === ingredient.ingredientTypeId),
      ).toBe(true);
      expect(
        suppliers.some((supplier) => supplier.id === ingredient.supplierId),
      ).toBe(true);
    });
  });

  it('mantém tipo e telefone como relações separadas do cliente', () => {
    const { customers, customerTypes, customerPhones } = renderDataContext();

    expect(customers.length).toBeGreaterThan(0);
    customers.forEach((customer) => {
      expect(
        customerTypes.some((customerType) => customerType.id === customer.customerTypeId),
      ).toBe(true);
      expect(customer).not.toHaveProperty('email');
      expect(customer).not.toHaveProperty('address');
      expect(customer).not.toHaveProperty('active');
      expect(customer).not.toHaveProperty('phone');
    });

    expect(customerPhones.length).toBeGreaterThan(0);
    customerPhones.forEach((customerPhone) => {
      expect(
        customers.some((customer) => customer.id === customerPhone.customerId),
      ).toBe(true);
      expect(customerPhone.phone).not.toHaveLength(0);
    });
  });

  it('deriva o total das vendas exclusivamente de seus itens', () => {
    const { sales, products, customers } = renderDataContext();

    expect(sales.length).toBeGreaterThan(0);
    sales.forEach((sale) => {
      expect(customers.some((customer) => customer.id === sale.customerId)).toBe(true);
      expect(sale).not.toHaveProperty('total');
      expect(sale).not.toHaveProperty('customerType');

      sale.items.forEach((item) => {
        expect(products.some((product) => product.id === item.productId)).toBe(true);
      });

      const expectedTotal = sale.items.reduce(
        (total, item) => total + item.quantity * item.unitPrice,
        0,
      );
      expect(calculateSaleTotal(sale)).toBeCloseTo(expectedTotal);
    });
  });

  it('resolve os itens de compra e deriva o total de quantidade e preço unitário', () => {
    const { purchases, ingredients, suppliers } = renderDataContext();

    expect(purchases.length).toBeGreaterThan(0);
    purchases.forEach((purchase) => {
      expect(suppliers.some((supplier) => supplier.id === purchase.supplierId)).toBe(true);
      purchase.items.forEach((item) => {
        expect(ingredients.some((ingredient) => ingredient.id === item.ingredientId)).toBe(true);
        expect(Number.isInteger(item.quantity)).toBe(true);
        expect(item.quantity).toBeGreaterThan(0);
        expect(item.unitPrice).toBeGreaterThan(0);
        expect(item).not.toHaveProperty('price');
      });

      const itemTotal = purchase.items.reduce(
        (total, item) => total + item.quantity * item.unitPrice,
        0,
      );
      expect(purchase.totalPrice).toBeCloseTo(itemTotal);
    });
  });
});

describe('calculateSaleTotal', () => {
  it('soma quantidade multiplicada pelo preço unitário de cada item', () => {
    expect(calculateSaleTotal({
      items: [
        { id: '1', productId: '1', quantity: 3, unitPrice: 2.5 },
        { id: '2', productId: '2', quantity: 2, unitPrice: 1.25 },
      ],
    })).toBeCloseTo(10);
  });
});
