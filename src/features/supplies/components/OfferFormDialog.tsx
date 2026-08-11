import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AlertCircle, LoaderCircle } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import * as suppliesApi from '../api/suppliesApi';
import type { CreateSupplierIngredientInput } from '../types';
import { SuppliesDialog } from './SuppliesDialog';
import { getErrorMessage, parseDecimalInput } from './suppliesFormatting';
import {
  suppliesQueryKeys,
  useIngredientsQuery,
  useSuppliersQuery,
  useUnitsOfMeasureQuery,
} from './suppliesQueries';

const hasAtMostDecimalPlaces = (value: number, decimalPlaces: number) => {
  const scale = 10 ** decimalPlaces;
  const scaledValue = value * scale;
  const tolerance = Number.EPSILON * Math.max(1, Math.abs(scaledValue)) * 4;

  return Math.abs(scaledValue - Math.round(scaledValue)) <= tolerance;
};

const positiveNumberString = (label: string, decimalPlaces: number) =>
  z
    .string()
    .trim()
    .min(1, `Informe ${label}.`)
    .refine((value) => (parseDecimalInput(value) ?? 0) > 0, `${label} deve ser maior que zero.`)
    .refine((value) => {
      const parsedValue = parseDecimalInput(value);
      return parsedValue === null || hasAtMostDecimalPlaces(parsedValue, decimalPlaces);
    }, `${label} deve ter no máximo ${decimalPlaces} casas decimais.`);

const offerSchema = z.object({
  supplierId: z.string().min(1, 'Selecione um fornecedor.'),
  ingredientId: z.string().min(1, 'Selecione um ingrediente.'),
  unitOfMeasureId: z.string().min(1, 'Selecione a unidade de medida.'),
  name: z
    .string()
    .trim()
    .min(2, 'Informe um nome com pelo menos 2 caracteres.')
    .max(120, 'Use no máximo 120 caracteres.'),
  price: positiveNumberString('o preço', 2),
  quantity: positiveNumberString('a quantidade', 3),
});

type OfferFormValues = z.infer<typeof offerSchema>;

const inputClassName =
  'min-h-10 w-full rounded-lg border border-border bg-input-background px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-ring aria-[invalid=true]:border-destructive';

function FieldError({ id, message }: { id: string; message?: string | undefined }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 text-sm text-destructive">
      {message}
    </p>
  );
}

export function OfferFormDialog() {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const suppliersQuery = useSuppliersQuery(open);
  const ingredientsQuery = useIngredientsQuery(open);
  const unitsQuery = useUnitsOfMeasureQuery(open);
  const mutation = useMutation({
    mutationFn: (input: CreateSupplierIngredientInput) =>
      suppliesApi.createSupplierIngredient(input),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: suppliesQueryKeys.supplierIngredients() }),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<OfferFormValues>({
    resolver: zodResolver(offerSchema),
    defaultValues: {
      supplierId: '',
      ingredientId: '',
      unitOfMeasureId: '',
      name: '',
      price: '',
      quantity: '',
    },
    mode: 'onBlur',
  });

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen) {
      reset();
      mutation.reset();
    }
  };

  const onSubmit = handleSubmit((values) => {
    const input: CreateSupplierIngredientInput = {
      supplierId: Number(values.supplierId),
      ingredientId: Number(values.ingredientId),
      unitOfMeasureId: Number(values.unitOfMeasureId),
      name: values.name,
      price: parseDecimalInput(values.price) ?? 0,
      quantity: parseDecimalInput(values.quantity) ?? 0,
    };

    mutation.mutate(input, {
      onSuccess: () => {
        toast.success('Oferta vinculada com sucesso.');
        handleOpenChange(false);
      },
    });
  });

  const isLoadingDependencies =
    suppliersQuery.isLoading || ingredientsQuery.isLoading || unitsQuery.isLoading;
  const dependencyError = suppliersQuery.error ?? ingredientsQuery.error ?? unitsQuery.error;
  const hasNoSuppliers = (suppliersQuery.data?.length ?? 0) === 0;
  const hasNoIngredients = (ingredientsQuery.data?.length ?? 0) === 0;
  const hasNoUnits = (unitsQuery.data?.length ?? 0) === 0;
  const missingDependencies =
    !isLoadingDependencies &&
    !dependencyError &&
    (hasNoSuppliers || hasNoIngredients || hasNoUnits);
  const canSubmit = !isLoadingDependencies && !dependencyError && !missingDependencies;

  return (
    <SuppliesDialog
      open={open}
      onOpenChange={handleOpenChange}
      triggerLabel="Nova oferta"
      title="Vincular oferta de fornecedor"
      description="Associe fornecedor, ingrediente, apresentação comercial, quantidade, unidade e preço."
    >
      {isLoadingDependencies ? (
        <div role="status" aria-live="polite" className="flex items-center gap-3 rounded-lg bg-secondary p-4 text-sm text-muted-foreground">
          <LoaderCircle aria-hidden="true" className="h-5 w-5 animate-spin" />
          Carregando opções do cadastro…
        </div>
      ) : dependencyError ? (
        <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 p-4">
          <div className="flex items-start gap-3">
            <AlertCircle aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
            <div>
              <p className="font-semibold text-destructive">Não foi possível carregar as opções</p>
              <p className="mt-1 text-sm text-foreground">{getErrorMessage(dependencyError)}</p>
              <button
                type="button"
                onClick={() => {
                  void suppliersQuery.refetch();
                  void ingredientsQuery.refetch();
                  void unitsQuery.refetch();
                }}
                className="mt-3 rounded-lg border border-destructive/30 bg-card px-3 py-2 text-sm font-semibold text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Tentar novamente
              </button>
            </div>
          </div>
        </div>
      ) : missingDependencies ? (
        <div role="status" className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
          {hasNoIngredients || hasNoUnits
            ? 'A carga inicial de ingredientes e unidades ainda não está disponível no back-end.'
            : 'Cadastre um fornecedor na aba Fornecedores antes de criar a primeira oferta.'}
        </div>
      ) : (
        <form onSubmit={onSubmit} noValidate className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="offer-supplier" className="mb-1.5 block text-sm font-medium text-foreground">
                Fornecedor <span aria-hidden="true" className="text-destructive">*</span>
              </label>
              <select
                id="offer-supplier"
                autoFocus
                aria-invalid={Boolean(errors.supplierId)}
                aria-describedby={errors.supplierId ? 'offer-supplier-error' : undefined}
                className={inputClassName}
                {...register('supplierId')}
              >
                <option value="">Selecione</option>
                {suppliersQuery.data?.map((supplier) => (
                  <option key={supplier.id} value={supplier.id}>
                    {supplier.name}
                  </option>
                ))}
              </select>
              <FieldError id="offer-supplier-error" message={errors.supplierId?.message} />
            </div>

            <div>
              <label htmlFor="offer-ingredient" className="mb-1.5 block text-sm font-medium text-foreground">
                Ingrediente <span aria-hidden="true" className="text-destructive">*</span>
              </label>
              <select
                id="offer-ingredient"
                aria-invalid={Boolean(errors.ingredientId)}
                aria-describedby={errors.ingredientId ? 'offer-ingredient-error' : undefined}
                className={inputClassName}
                {...register('ingredientId')}
              >
                <option value="">Selecione</option>
                {ingredientsQuery.data?.map((ingredient) => (
                  <option key={ingredient.id} value={ingredient.id}>
                    {ingredient.name}
                  </option>
                ))}
              </select>
              <FieldError id="offer-ingredient-error" message={errors.ingredientId?.message} />
            </div>
          </div>

          <div>
            <label htmlFor="offer-name" className="mb-1.5 block text-sm font-medium text-foreground">
              Nome/apresentação comercial <span aria-hidden="true" className="text-destructive">*</span>
            </label>
            <input
              id="offer-name"
              type="text"
              placeholder="Ex.: Farinha especial — saco"
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'offer-name-error' : 'offer-name-hint'}
              className={inputClassName}
              {...register('name')}
            />
            <p id="offer-name-hint" className="mt-1.5 text-xs text-muted-foreground">
              Use o nome adotado pelo fornecedor para identificar esta apresentação.
            </p>
            <FieldError id="offer-name-error" message={errors.name?.message} />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="offer-quantity" className="mb-1.5 block text-sm font-medium text-foreground">
                Quantidade <span aria-hidden="true" className="text-destructive">*</span>
              </label>
              <input
                id="offer-quantity"
                type="text"
                inputMode="decimal"
                placeholder="Ex.: 25 ou 25,5"
                aria-invalid={Boolean(errors.quantity)}
                aria-describedby={errors.quantity ? 'offer-quantity-error' : undefined}
                className={inputClassName}
                {...register('quantity')}
              />
              <FieldError id="offer-quantity-error" message={errors.quantity?.message} />
            </div>

            <div>
              <label htmlFor="offer-unit" className="mb-1.5 block text-sm font-medium text-foreground">
                Unidade <span aria-hidden="true" className="text-destructive">*</span>
              </label>
              <select
                id="offer-unit"
                aria-invalid={Boolean(errors.unitOfMeasureId)}
                aria-describedby={errors.unitOfMeasureId ? 'offer-unit-error' : undefined}
                className={inputClassName}
                {...register('unitOfMeasureId')}
              >
                <option value="">Selecione</option>
                {unitsQuery.data?.map((unit) => (
                  <option key={unit.id} value={unit.id}>
                    {unit.name}
                  </option>
                ))}
              </select>
              <FieldError id="offer-unit-error" message={errors.unitOfMeasureId?.message} />
            </div>

            <div>
              <label htmlFor="offer-price" className="mb-1.5 block text-sm font-medium text-foreground">
                Preço (R$) <span aria-hidden="true" className="text-destructive">*</span>
              </label>
              <input
                id="offer-price"
                type="text"
                inputMode="decimal"
                placeholder="Ex.: 89,90"
                aria-invalid={Boolean(errors.price)}
                aria-describedby={errors.price ? 'offer-price-error' : undefined}
                className={inputClassName}
                {...register('price')}
              />
              <FieldError id="offer-price-error" message={errors.price?.message} />
            </div>
          </div>

          {mutation.isError && (
            <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
              {getErrorMessage(mutation.error)}
            </div>
          )}

          <div className="flex flex-col-reverse gap-3 border-t border-border pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => handleOpenChange(false)}
              className="inline-flex min-h-10 items-center justify-center rounded-lg border border-border px-4 py-2 text-sm font-semibold text-foreground hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!canSubmit || mutation.isPending}
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-wait disabled:opacity-60"
            >
              {mutation.isPending && <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />}
              {mutation.isPending ? 'Salvando…' : 'Salvar oferta'}
            </button>
          </div>
        </form>
      )}
    </SuppliesDialog>
  );
}
