import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AlertCircle, LoaderCircle } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import * as suppliesApi from '../api/suppliesApi';
import type { CreateIngredient } from '../types';
import { SuppliesDialog } from './SuppliesDialog';
import { getErrorMessage } from './suppliesFormatting';
import {
  suppliesQueryKeys,
  useIngredientTypesQuery,
  useSuppliersQuery,
} from './suppliesQueries';

const ingredientSchema = z.object({
  supplierId: z.string().min(1, 'Selecione um fornecedor.'),
  ingredientTypeId: z.string().min(1, 'Selecione um tipo de ingrediente.'),
  name: z
      .string()
      .trim()
      .min(2, 'Informe um nome com pelo menos 2 caracteres.')
      .max(120, 'Use no máximo 120 caracteres.'),
  referencePrice: z
      .string()
      .trim()
      .min(1, 'Informe o preço de referência.')
      .refine(
          (value) => {
            const parsed = Number(value);
            return Number.isFinite(parsed) && parsed >= 0;
          },
          'Informe um preço de referência válido.',
      ),
});

type IngredientFormValues = z.infer<typeof ingredientSchema>;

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

export function IngredientFormDialog() {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const suppliersQuery = useSuppliersQuery(open);
  const ingredientTypesQuery = useIngredientTypesQuery(open);
  const mutation = useMutation({
    mutationFn: (input: CreateIngredient) => suppliesApi.createIngredient(input),
    onSuccess: () =>
        queryClient.invalidateQueries({ queryKey: suppliesQueryKeys.ingredients() }),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<IngredientFormValues>({
    resolver: zodResolver(ingredientSchema),
    defaultValues: {
      supplierId: '',
      ingredientTypeId: '',
      name: '',
      referencePrice: '',
    },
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
    const input: CreateIngredient = {
      supplierId: Number(values.supplierId),
      ingredientTypeId: Number(values.ingredientTypeId),
      name: values.name,
      referencePrice: Number(values.referencePrice),
    };

    mutation.mutate(input, {
      onSuccess: () => {
        toast.success('Ingrediente comercial cadastrado com sucesso.');
        handleOpenChange(false, true);
      },
    });
  });

  const suppliers = suppliersQuery.data ?? [];
  const ingredientTypes = ingredientTypesQuery.data ?? [];
  const isLoadingDependencies = suppliersQuery.isLoading || ingredientTypesQuery.isLoading;
  const dependencyError = suppliersQuery.error ?? ingredientTypesQuery.error;
  const hasMissingDependencies = suppliers.length === 0 || ingredientTypes.length === 0;

  return (
      <SuppliesDialog
          open={open}
          onOpenChange={handleOpenChange}
          closingDisabled={mutation.isPending}
          triggerLabel="Novo ingrediente"
          title="Cadastrar ingrediente comercial"
          description="Associe o nome comercial usado pelo fornecedor a um tipo de ingrediente da padaria."
      >
        {isLoadingDependencies ? (
            <div
                role="status"
                aria-live="polite"
                className="flex items-center gap-3 rounded-lg bg-secondary p-4 text-sm text-muted-foreground"
            >
              <LoaderCircle aria-hidden="true" className="h-5 w-5 animate-spin" />
              Carregando fornecedores e tipos de ingrediente…
            </div>
        ) : dependencyError ? (
            <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 p-4">
              <div className="flex items-start gap-3">
                <AlertCircle aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
                <div>
                  <p className="font-semibold text-destructive">
                    Não foi possível carregar as opções
                  </p>
                  <p className="mt-1 text-sm text-foreground">{getErrorMessage(dependencyError)}</p>
                  <button
                      type="button"
                      onClick={() => {
                        void suppliersQuery.refetch();
                        void ingredientTypesQuery.refetch();
                      }}
                      className="mt-3 rounded-lg border border-destructive/30 bg-card px-3 py-2 text-sm font-semibold text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Tentar novamente
                  </button>
                </div>
              </div>
            </div>
        ) : hasMissingDependencies ? (
            <div
                role="status"
                className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
            >
              {suppliers.length === 0 && ingredientTypes.length === 0
                  ? 'Cadastre ao menos um fornecedor e um tipo de ingrediente antes de continuar.'
                  : suppliers.length === 0
                      ? 'Cadastre um fornecedor antes de criar o primeiro ingrediente comercial.'
                      : 'Cadastre um tipo de ingrediente na área Ingredientes antes de continuar.'}
            </div>
        ) : (
            <form onSubmit={onSubmit} noValidate className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                      htmlFor="commercial-ingredient-supplier"
                      className="mb-1.5 block text-sm font-medium text-foreground"
                  >
                    Fornecedor <span aria-hidden="true" className="text-destructive">*</span>
                  </label>
                  <select
                      id="commercial-ingredient-supplier"
                      aria-required="true"
                      autoFocus
                      aria-invalid={Boolean(errors.supplierId)}
                      aria-describedby={errors.supplierId ? 'commercial-ingredient-supplier-error' : undefined}
                      className={fieldClassName}
                      {...register('supplierId')}
                  >
                    <option value="">Selecione</option>
                    {suppliers.map((supplier) => (
                        <option key={supplier.id} value={supplier.id}>
                          {supplier.name}
                        </option>
                    ))}
                  </select>
                  <FieldError
                      id="commercial-ingredient-supplier-error"
                      message={errors.supplierId?.message}
                  />
                </div>

                <div>
                  <label
                      htmlFor="commercial-ingredient-type"
                      className="mb-1.5 block text-sm font-medium text-foreground"
                  >
                    Tipo de ingrediente <span aria-hidden="true" className="text-destructive">*</span>
                  </label>
                  <select
                      id="commercial-ingredient-type"
                      aria-required="true"
                      aria-invalid={Boolean(errors.ingredientTypeId)}
                      aria-describedby={errors.ingredientTypeId ? 'commercial-ingredient-type-error' : undefined}
                      className={fieldClassName}
                      {...register('ingredientTypeId')}
                  >
                    <option value="">Selecione</option>
                    {ingredientTypes.map((ingredientType) => (
                        <option key={ingredientType.id} value={ingredientType.id}>
                          {ingredientType.name}
                        </option>
                    ))}
                  </select>
                  <FieldError
                      id="commercial-ingredient-type-error"
                      message={errors.ingredientTypeId?.message}
                  />
                </div>
              </div>

              <div>
                <label
                    htmlFor="commercial-ingredient-name"
                    className="mb-1.5 block text-sm font-medium text-foreground"
                >
                  Nome comercial <span aria-hidden="true" className="text-destructive">*</span>
                </label>
                <input
                    id="commercial-ingredient-name"
                    aria-required="true"
                    type="text"
                    placeholder="Ex.: Farinha especial — saco azul"
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'commercial-ingredient-name-error' : 'commercial-ingredient-name-hint'}
                    className={fieldClassName}
                    {...register('name')}
                />
                <p id="commercial-ingredient-name-hint" className="mt-1.5 text-xs text-muted-foreground">
                  Use o rótulo adotado pelo fornecedor para identificar esse ingrediente.
                </p>
                <FieldError id="commercial-ingredient-name-error" message={errors.name?.message} />
              </div>

              <div>
                <label
                    htmlFor="commercial-ingredient-reference-price"
                    className="mb-1.5 block text-sm font-medium text-foreground"
                >
                  Preço de referência <span aria-hidden="true" className="text-destructive">*</span>
                </label>
                <input
                    id="commercial-ingredient-reference-price"
                    aria-required="true"
                    type="number"
                    min="0"
                    step="0.01"
                    inputMode="decimal"
                    placeholder="Ex.: 12.50"
                    aria-invalid={Boolean(errors.referencePrice)}
                    aria-describedby={
                      errors.referencePrice
                          ? 'commercial-ingredient-reference-price-error'
                          : 'commercial-ingredient-reference-price-hint'
                    }
                    className={fieldClassName}
                    {...register('referencePrice')}
                />
                <p
                    id="commercial-ingredient-reference-price-hint"
                    className="mt-1.5 text-xs text-muted-foreground"
                >
                  Informe o preço usado como referência para esse ingrediente comercial.
                </p>
                <FieldError
                    id="commercial-ingredient-reference-price-error"
                    message={errors.referencePrice?.message}
                />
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
                  {mutation.isPending ? 'Salvando…' : 'Salvar ingrediente'}
                </button>
              </div>
            </form>
        )}
      </SuppliesDialog>
  );
}