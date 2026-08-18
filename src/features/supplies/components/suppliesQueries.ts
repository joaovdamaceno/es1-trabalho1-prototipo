import { useQuery } from '@tanstack/react-query';
import * as suppliesApi from '../api/suppliesApi';

export const suppliesQueryKeys = {
  all: ['supplies'] as const,
  suppliers: () => [...suppliesQueryKeys.all, 'suppliers'] as const,
  supplierPhones: () => [...suppliesQueryKeys.all, 'supplier-phones'] as const,
  ingredientTypes: () => [...suppliesQueryKeys.all, 'ingredient-types'] as const,
  ingredients: () => [...suppliesQueryKeys.all, 'ingredients'] as const,
  unitsOfMeasure: () => [...suppliesQueryKeys.all, 'units-of-measure'] as const,
};

export const useSuppliersQuery = (enabled = true) =>
  useQuery({
    queryKey: suppliesQueryKeys.suppliers(),
    queryFn: ({ signal }) => suppliesApi.listSuppliers({ signal }),
    enabled,
  });

export const useIngredientsQuery = (enabled = true) =>
  useQuery({
    queryKey: suppliesQueryKeys.ingredients(),
    queryFn: ({ signal }) => suppliesApi.listIngredients({ signal }),
    enabled,
  });

export const useSupplierPhonesQuery = (enabled = true) =>
  useQuery({
    queryKey: suppliesQueryKeys.supplierPhones(),
    queryFn: ({ signal }) => suppliesApi.listSupplierPhones({ signal }),
    enabled,
  });

export const useIngredientTypesQuery = (enabled = true) =>
  useQuery({
    queryKey: suppliesQueryKeys.ingredientTypes(),
    queryFn: ({ signal }) => suppliesApi.listIngredientTypes({ signal }),
    enabled,
  });

export const useUnitsOfMeasureQuery = (enabled = true) =>
  useQuery({
    queryKey: suppliesQueryKeys.unitsOfMeasure(),
    queryFn: ({ signal }) => suppliesApi.listUnitsOfMeasure({ signal }),
    enabled,
  });
