import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AlertCircle, LoaderCircle } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import * as suppliesApi from '../api/suppliesApi';
import type { CreateIngredientType } from '../types';
import { SuppliesDialog } from './SuppliesDialog';
import { getErrorMessage, parseDecimalInput } from './suppliesFormatting';
import { suppliesQueryKeys, useUnitsOfMeasureQuery } from './suppliesQueries';

const hasAtMostThreeDecimalPlaces = (value: string) => {
  const quantity = parseDecimalInput(value);
  if (quantity === null) return true;

  const scaledQuantity = quantity * 1_000;
  const tolerance = Number.EPSILON * Math.max(1, Math.abs(scaledQuantity)) * 4;
  return Math.abs(scaledQuantity - Math.round(scaledQuantity)) <= tolerance;
};

const ingredientTypeSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Informe um nome com pelo menos 2 caracteres.')
    .max(120, 'Use no máximo 120 caracteres.'),
  stockQuantity: z
    .string()
    .trim()
    .min(1, 'Informe a quantidade em estoque.')
    .refine((value) => {
      const quantity = parseDecimalInput(value);
      return quantity !== null && quantity >= 0;
    }, 'A quantidade deve ser um número maior ou igual a zero.')
    .refine(
      hasAtMostThreeDecimalPlaces,
      'A quantidade deve ter no máximo 3 casas decimais.',
    ),
  unitOfMeasureId: z.string().min(1, 'Selecione uma unidade de medida.'),
});

type IngredientTypeFormValues = z.infer<typeof ingredientTypeSchema>;

const fieldClassName =
  'min-h-10 w-full rounded-lg border border-border bg-input-background px-3 py-2 text-sm text-foreground outline-none transition-shadow placeholder:text-muted-foreground focus:ring-2 focus:ring-ring aria-[invalid=true]:border-destructive aria-[invalid=true]:ring-destructive/20';

function FieldError({ id, message }: { id: string; message?: string | undefined }) {
  if (!message) return null;

  return (
    <p id={id} role="alert" className="mt-1.5 text-sm text-destructive">
      {message}
    </p>
  );
}

export function IngredientTypeFormDialog() {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const unitsQuery = useUnitsOfMeasureQuery(open);
  const mutation = useMutation({
    mutationFn: (input: CreateIngredientType) => suppliesApi.createIngredientType(input),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: suppliesQueryKeys.ingredientTypes() }),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<IngredientTypeFormValues>({
    resolver: zodResolver(ingredientTypeSchema),
    defaultValues: { name: '', stockQuantity: '', unitOfMeasureId: '' },
    mode: 'onBlur',
  });

  const handleOpenChange = (nextOpen: boolean, force = false) => {
    if (!nextOpen && mutation.isPending && !force) return;

    setOpen(nextOpen);
    if (!nextOpen) {
      reset();
      mutation.reset();
    }
  };

  const onSubmit = handleSubmit((values) => {
    const input: CreateIngredientType = {
      name: values.name,
      stockQuantity: parseDecimalInput(values.stockQuantity) ?? 0,
      unitOfMeasureId: Number(values.unitOfMeasureId),
    };

    mutation.mutate(input, {
      onSuccess: () => {
        toast.success('Tipo de ingrediente cadastrado com sucesso.');
        handleOpenChange(false, true);
      },
    });
  });

  const units = unitsQuery.data ?? [];

  return (
    <SuppliesDialog
      open={open}
      onOpenChange={handleOpenChange}
      closingDisabled={mutation.isPending}
      triggerLabel="Novo tipo de ingrediente"
      title="Cadastrar tipo de ingrediente"
      description="Informe o tipo, a quantidade inicial em estoque e sua unidade de medida."
    >
      {unitsQuery.isLoading ? (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center gap-3 rounded-lg bg-secondary p-4 text-sm text-muted-foreground"
        >
          <LoaderCircle aria-hidden="true" className="h-5 w-5 animate-spin" />
          Carregando unidades de medida…
        </div>
      ) : unitsQuery.isError ? (
        <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 p-4">
          <div className="flex items-start gap-3">
            <AlertCircle aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
            <div>
              <p className="font-semibold text-destructive">
                Não foi possível carregar as unidades
              </p>
              <p className="mt-1 text-sm text-foreground">{getErrorMessage(unitsQuery.error)}</p>
              <button
                type="button"
                onClick={() => void unitsQuery.refetch()}
                className="mt-3 rounded-lg border border-destructive/30 bg-card px-3 py-2 text-sm font-semibold text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Tentar novamente
              </button>
            </div>
          </div>
        </div>
      ) : units.length === 0 ? (
        <div
          role="status"
          className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
        >
          Cadastre ou carregue uma unidade de medida no back-end antes de criar um tipo de
          ingrediente.
        </div>
      ) : (
        <form onSubmit={onSubmit} noValidate className="space-y-5">
          <div>
            <label
              htmlFor="ingredient-type-name"
              className="mb-1.5 block text-sm font-medium text-foreground"
            >
              Nome <span aria-hidden="true" className="text-destructive">*</span>
            </label>
            <input
              id="ingredient-type-name"
              aria-required="true"
              autoFocus
              type="text"
              placeholder="Ex.: Farinha de trigo"
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'ingredient-type-name-error' : undefined}
              className={fieldClassName}
              {...register('name')}
            />
            <FieldError id="ingredient-type-name-error" message={errors.name?.message} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="ingredient-type-stock"
                className="mb-1.5 block text-sm font-medium text-foreground"
              >
                Estoque inicial <span aria-hidden="true" className="text-destructive">*</span>
              </label>
              <input
                id="ingredient-type-stock"
                aria-required="true"
                type="text"
                inputMode="decimal"
                placeholder="Ex.: 0 ou 25,5"
                aria-invalid={Boolean(errors.stockQuantity)}
                aria-describedby={errors.stockQuantity ? 'ingredient-type-stock-error' : 'ingredient-type-stock-hint'}
                className={fieldClassName}
                {...register('stockQuantity')}
              />
              <p id="ingredient-type-stock-hint" className="mt-1.5 text-xs text-muted-foreground">
                O valor pode começar em zero.
              </p>
              <FieldError
                id="ingredient-type-stock-error"
                message={errors.stockQuantity?.message}
              />
            </div>

            <div>
              <label
                htmlFor="ingredient-type-unit"
                className="mb-1.5 block text-sm font-medium text-foreground"
              >
                Unidade de medida <span aria-hidden="true" className="text-destructive">*</span>
              </label>
              <select
                id="ingredient-type-unit"
                aria-required="true"
                aria-invalid={Boolean(errors.unitOfMeasureId)}
                aria-describedby={errors.unitOfMeasureId ? 'ingredient-type-unit-error' : undefined}
                className={fieldClassName}
                {...register('unitOfMeasureId')}
              >
                <option value="">Selecione</option>
                {units.map((unit) => (
                  <option key={unit.id} value={unit.id}>
                    {unit.name}{unit.abbreviation ? ` (${unit.abbreviation})` : ''}
                  </option>
                ))}
              </select>
              <FieldError
                id="ingredient-type-unit-error"
                message={errors.unitOfMeasureId?.message}
              />
            </div>
          </div>

          {mutation.isError && (
            <div
              role="alert"
              className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
            >
              {getErrorMessage(mutation.error)}
            </div>
          )}

          <div className="flex flex-col-reverse gap-3 border-t border-border pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => handleOpenChange(false)}
              disabled={mutation.isPending}
              className="inline-flex min-h-10 items-center justify-center rounded-lg border border-border px-4 py-2 text-sm font-semibold text-foreground hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={mutation.isPending}
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-wait disabled:opacity-60"
            >
              {mutation.isPending && (
                <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
              )}
              {mutation.isPending ? 'Salvando…' : 'Salvar tipo de ingrediente'}
            </button>
          </div>
        </form>
      )}
    </SuppliesDialog>
  );
}
