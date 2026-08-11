import { useQuery } from '@tanstack/react-query';
import * as suppliesApi from '../api/suppliesApi';

export const suppliesQueryKeys = {
  all: ['supplies'] as const,
  suppliers: () => [...suppliesQueryKeys.all, 'suppliers'] as const,
  ingredients: () => [...suppliesQueryKeys.all, 'ingredients'] as const,
  unitsOfMeasure: () => [...suppliesQueryKeys.all, 'units-of-measure'] as const,
  supplierIngredients: () => [...suppliesQueryKeys.all, 'supplier-ingredients'] as const,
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

export const useUnitsOfMeasureQuery = (enabled = true) =>
  useQuery({
    queryKey: suppliesQueryKeys.unitsOfMeasure(),
    queryFn: ({ signal }) => suppliesApi.listUnitsOfMeasure({ signal }),
    enabled,
  });

export const useSupplierIngredientsQuery = () =>
  useQuery({
    queryKey: suppliesQueryKeys.supplierIngredients(),
    queryFn: ({ signal }) => suppliesApi.listSupplierIngredients({ signal }),
  });
