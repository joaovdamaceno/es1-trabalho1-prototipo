import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AlertCircle, LoaderCircle } from 'lucide-react';
import { useState, type ChangeEvent } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import * as suppliesApi from '../api/suppliesApi';
import {
  formatPhone,
  isValidPhone,
  normalizePhone,
  type CreateSupplierPhone,
} from '../types';
import { SuppliesDialog } from './SuppliesDialog';
import { getErrorMessage } from './suppliesFormatting';
import { suppliesQueryKeys, useSuppliersQuery } from './suppliesQueries';

const supplierPhoneSchema = z.object({
  supplierId: z.string().min(1, 'Selecione um fornecedor.'),
  phone: z.string().refine(isValidPhone, 'Informe um telefone com DDD e 10 ou 11 dígitos.'),
});

type SupplierPhoneFormValues = z.infer<typeof supplierPhoneSchema>;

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

export function SupplierPhoneFormDialog() {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const suppliersQuery = useSuppliersQuery(open);
  const mutation = useMutation({
    mutationFn: (input: CreateSupplierPhone) => suppliesApi.createSupplierPhone(input),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: suppliesQueryKeys.supplierPhones() }),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SupplierPhoneFormValues>({
    resolver: zodResolver(supplierPhoneSchema),
    defaultValues: { supplierId: '', phone: '' },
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
    const input: CreateSupplierPhone = {
      supplierId: Number(values.supplierId),
      phone: normalizePhone(values.phone),
    };

    mutation.mutate(input, {
      onSuccess: () => {
        toast.success('Telefone cadastrado com sucesso.');
        handleOpenChange(false, true);
      },
    });
  });

  const suppliers = suppliersQuery.data ?? [];

  return (
    <SuppliesDialog
      open={open}
      onOpenChange={handleOpenChange}
      closingDisabled={mutation.isPending}
      triggerLabel="Novo telefone"
      title="Cadastrar telefone do fornecedor"
      description="Escolha um fornecedor existente e informe um telefone com DDD."
    >
      {suppliersQuery.isLoading ? (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center gap-3 rounded-lg bg-secondary p-4 text-sm text-muted-foreground"
        >
          <LoaderCircle aria-hidden="true" className="h-5 w-5 animate-spin" />
          Carregando fornecedores…
        </div>
      ) : suppliersQuery.isError ? (
        <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 p-4">
          <div className="flex items-start gap-3">
            <AlertCircle aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
            <div>
              <p className="font-semibold text-destructive">
                Não foi possível carregar os fornecedores
              </p>
              <p className="mt-1 text-sm text-foreground">{getErrorMessage(suppliersQuery.error)}</p>
              <button
                type="button"
                onClick={() => void suppliersQuery.refetch()}
                className="mt-3 rounded-lg border border-destructive/30 bg-card px-3 py-2 text-sm font-semibold text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Tentar novamente
              </button>
            </div>
          </div>
        </div>
      ) : suppliers.length === 0 ? (
        <div
          role="status"
          className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
        >
          Cadastre um fornecedor antes de adicionar o primeiro telefone.
        </div>
      ) : (
        <form onSubmit={onSubmit} noValidate className="space-y-5">
          <div>
            <label
              htmlFor="supplier-phone-supplier"
              className="mb-1.5 block text-sm font-medium text-foreground"
            >
              Fornecedor <span aria-hidden="true" className="text-destructive">*</span>
            </label>
            <select
              id="supplier-phone-supplier"
              aria-required="true"
              autoFocus
              aria-invalid={Boolean(errors.supplierId)}
              aria-describedby={errors.supplierId ? 'supplier-phone-supplier-error' : undefined}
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
              id="supplier-phone-supplier-error"
              message={errors.supplierId?.message}
            />
          </div>

          <div>
            <label
              htmlFor="supplier-phone-number"
              className="mb-1.5 block text-sm font-medium text-foreground"
            >
              Telefone <span aria-hidden="true" className="text-destructive">*</span>
            </label>
            <input
              id="supplier-phone-number"
              aria-required="true"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              maxLength={15}
              placeholder="(00) 00000-0000"
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? 'supplier-phone-number-error' : 'supplier-phone-number-hint'}
              className={fieldClassName}
              {...register('phone', {
                onChange: (event: ChangeEvent<HTMLInputElement>) => {
                  event.target.value = formatPhone(event.target.value);
                },
              })}
            />
            <p id="supplier-phone-number-hint" className="mt-1.5 text-xs text-muted-foreground">
              Informe o DDD e 10 ou 11 dígitos. A pontuação é adicionada automaticamente.
            </p>
            <FieldError id="supplier-phone-number-error" message={errors.phone?.message} />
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
              {mutation.isPending ? 'Salvando…' : 'Salvar telefone'}
            </button>
          </div>
        </form>
      )}
    </SuppliesDialog>
  );
}
