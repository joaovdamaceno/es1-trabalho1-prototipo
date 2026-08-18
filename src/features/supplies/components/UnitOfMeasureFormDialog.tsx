import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { LoaderCircle } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import * as suppliesApi from '../api/suppliesApi';
import type { CreateUnitOfMeasure } from '../types';
import { SuppliesDialog } from './SuppliesDialog';
import { getErrorMessage } from './suppliesFormatting';
import { suppliesQueryKeys } from './suppliesQueries';

const unitOfMeasureSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Informe um nome com pelo menos 2 caracteres.')
    .max(120, 'Use no máximo 120 caracteres.'),
  abbreviation: z
    .string()
    .trim()
    .min(1, 'Informe a sigla da unidade.')
    .max(12, 'Use no máximo 12 caracteres.'),
});

type UnitOfMeasureFormValues = z.infer<typeof unitOfMeasureSchema>;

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

export function UnitOfMeasureFormDialog() {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: (input: CreateUnitOfMeasure) => suppliesApi.createUnitOfMeasure(input),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: suppliesQueryKeys.unitsOfMeasure() }),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UnitOfMeasureFormValues>({
    resolver: zodResolver(unitOfMeasureSchema),
    defaultValues: { name: '', abbreviation: '' },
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
    if (mutation.isPending) return;

    mutation.mutate(values, {
      onSuccess: () => {
        toast.success('Unidade de medida cadastrada com sucesso.');
        handleOpenChange(false, true);
      },
    });
  });

  return (
    <SuppliesDialog
      open={open}
      onOpenChange={handleOpenChange}
      closingDisabled={mutation.isPending}
      triggerLabel="Nova unidade de medida"
      title="Cadastrar unidade de medida"
      description="Informe o nome e a sigla usados para identificar quantidades de ingredientes."
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <div>
          <label
            htmlFor="unit-of-measure-name"
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            Nome <span aria-hidden="true" className="text-destructive">*</span>
          </label>
          <input
            id="unit-of-measure-name"
            aria-required="true"
            autoFocus
            type="text"
            placeholder="Ex.: Quilograma"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'unit-of-measure-name-error' : undefined}
            className={fieldClassName}
            {...register('name')}
          />
          <FieldError id="unit-of-measure-name-error" message={errors.name?.message} />
        </div>

        <div>
          <label
            htmlFor="unit-of-measure-abbreviation"
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            Sigla <span aria-hidden="true" className="text-destructive">*</span>
          </label>
          <input
            id="unit-of-measure-abbreviation"
            aria-required="true"
            type="text"
            maxLength={12}
            placeholder="Ex.: kg"
            aria-invalid={Boolean(errors.abbreviation)}
            aria-describedby={
              errors.abbreviation ? 'unit-of-measure-abbreviation-error' : 'unit-of-measure-abbreviation-hint'
            }
            className={fieldClassName}
            {...register('abbreviation')}
          />
          <p
            id="unit-of-measure-abbreviation-hint"
            className="mt-1.5 text-xs text-muted-foreground"
          >
            Use a abreviação exibida ao lado das quantidades, como kg, g ou L.
          </p>
          <FieldError
            id="unit-of-measure-abbreviation-error"
            message={errors.abbreviation?.message}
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
            {mutation.isPending ? 'Salvando…' : 'Salvar unidade de medida'}
          </button>
        </div>
      </form>
    </SuppliesDialog>
  );
}
