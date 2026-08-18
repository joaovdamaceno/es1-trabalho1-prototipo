import type { Sale } from './DataContext';

export const calculateSaleTotal = (sale: Pick<Sale, 'items'>) =>
  sale.items.reduce((total, item) => total + item.quantity * item.unitPrice, 0);
