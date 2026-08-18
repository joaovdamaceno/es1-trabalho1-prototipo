import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { LoaderCircle } from 'lucide-react';
import { useState, type ChangeEvent } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import * as suppliesApi from '../api/suppliesApi';
import {
  formatCnpj,
  normalizeCnpj,
  type CreateSupplier,
} from '../types';
import { SuppliesDialog } from './SuppliesDialog';
import { getErrorMessage } from './suppliesFormatting';
import { suppliesQueryKeys } from './suppliesQueries';

const supplierSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Informe um nome com pelo menos 2 caracteres.')
    .max(120, 'Use no máximo 120 caracteres.'),
  cnpj: z
      .string()
      .refine(
          (value) => normalizeCnpj(value).length === 14,
          'Informe 14 dígitos.',
      ),
});

type SupplierFormValues = z.infer<typeof supplierSchema>;

const fieldClassName =
  'min-h-10 w-full rounded-lg border border-border bg-input-background px-3 py-2 text-sm text-foreground outline-none transition-shadow placeholder:text-muted-foreground focus:ring-2 focus:ring-ring aria-[invalid=true]:border-destructive aria-[invalid=true]:ring-destructive/20';

export function SupplierFormDialog() {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: (input: CreateSupplier) => suppliesApi.createSupplier(input),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: suppliesQueryKeys.suppliers() }),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SupplierFormValues>({
    resolver: zodResolver(supplierSchema),
    defaultValues: { name: '', cnpj: '' },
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
    const input: CreateSupplier = {
      name: values.name,
      cnpj: normalizeCnpj(values.cnpj),
    };

    mutation.mutate(input, {
      onSuccess: () => {
        toast.success('Fornecedor cadastrado com sucesso.');
        handleOpenChange(false, true);
      },
    });
  });

  return (
    <SuppliesDialog
      open={open}
      onOpenChange={handleOpenChange}
      closingDisabled={mutation.isPending}
      triggerLabel="Novo fornecedor"
      title="Cadastrar fornecedor"
      description="Informe a identificação fiscal do fornecedor. Os dados serão validados antes do envio."
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <div>
          <label htmlFor="supplier-name" className="mb-1.5 block text-sm font-medium text-foreground">
            Razão social ou nome <span aria-hidden="true" className="text-destructive">*</span>
          </label>
          <input
            id="supplier-name"
            aria-required="true"
            autoFocus
            type="text"
            autoComplete="organization"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'supplier-name-error' : undefined}
            className={fieldClassName}
            {...register('name')}
          />
          {errors.name && (
            <p id="supplier-name-error" role="alert" className="mt-1.5 text-sm text-destructive">
              {errors.name.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="supplier-cnpj" className="mb-1.5 block text-sm font-medium text-foreground">
            CNPJ <span aria-hidden="true" className="text-destructive">*</span>
          </label>
          <input
            id="supplier-cnpj"
            aria-required="true"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            maxLength={18}
            placeholder="00.000.000/0000-00"
            aria-invalid={Boolean(errors.cnpj)}
            aria-describedby={errors.cnpj ? 'supplier-cnpj-error' : 'supplier-cnpj-hint'}
            className={fieldClassName}
            {...register('cnpj', {
              onChange: (event: ChangeEvent<HTMLInputElement>) => {
                event.target.value = formatCnpj(event.target.value);
              },
            })}
          />
          <p id="supplier-cnpj-hint" className="mt-1.5 text-xs text-muted-foreground">
            Digite os 14 números; a pontuação é adicionada automaticamente.
          </p>
          {errors.cnpj && (
            <p id="supplier-cnpj-error" role="alert" className="mt-1.5 text-sm text-destructive">
              {errors.cnpj.message}
            </p>
          )}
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
            {mutation.isPending && <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />}
            {mutation.isPending ? 'Salvando…' : 'Salvar fornecedor'}
          </button>
        </div>
      </form>
    </SuppliesDialog>
  );
}
