import {
  AlertTriangle,
  DollarSign,
  FileText,
  Package,
  TrendingDown,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { calculateSaleTotal } from '../context/domainCalculations';
import { useData } from '../context/useData';

interface ProductSalesSummary {
  id: string;
  name: string;
  quantity: number;
  revenue: number;
  costPrice: number;
}

interface BuyerSummary {
  id: string;
  name: string;
  total: number;
  purchases: number;
}

const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

const formatDate = (value: string) =>
  new Date(`${value}T00:00:00`).toLocaleDateString('pt-BR');

export const Reports = () => {
  const { products, sales, productions, losses, customers } = useData();
  const [startDate, setStartDate] = useState('2026-06-01');
  const [endDate, setEndDate] = useState('2026-06-13');

  const isInPeriod = (date: string) => date >= startDate && date <= endDate;
  const filteredSales = sales.filter((sale) => isInPeriod(sale.date));
  const filteredProductions = productions.filter((production) => isInPeriod(production.date));
  const filteredLosses = losses.filter((loss) => isInPeriod(loss.date));

  const productSales = new Map<string, ProductSalesSummary>(
    products.map((product) => [
      product.id,
      {
        id: product.id,
        name: product.name,
        quantity: 0,
        revenue: 0,
        costPrice: product.costPrice,
      },
    ]),
  );

  filteredSales.forEach((sale) => {
    sale.items.forEach((item) => {
      const productSummary = productSales.get(item.productId);
      if (!productSummary) return;

      productSummary.quantity += item.quantity;
      productSummary.revenue += item.quantity * item.unitPrice;
    });
  });

  const productSalesList = [...productSales.values()];
  const mostSoldProducts = [...productSalesList]
    .sort((left, right) => right.quantity - left.quantity)
    .slice(0, 5);
  const leastSoldProducts = [...productSalesList]
    .sort((left, right) => left.quantity - right.quantity)
    .slice(0, 5);
  const mostProfitableProducts = productSalesList
    .map((product) => ({
      ...product,
      profit: product.revenue - product.costPrice * product.quantity,
    }))
    .sort((left, right) => right.profit - left.profit)
    .slice(0, 5);

  const buyers = new Map<string, BuyerSummary>();
  filteredSales.forEach((sale) => {
    const customer = customers.find((item) => item.id === sale.customerId);
    const current = buyers.get(sale.customerId);
    const saleTotal = calculateSaleTotal(sale);

    if (current) {
      current.total += saleTotal;
      current.purchases += 1;
      return;
    }

    buyers.set(sale.customerId, {
      id: sale.customerId,
      name: customer?.name ?? 'Cliente não encontrado',
      total: saleTotal,
      purchases: 1,
    });
  });

  const topBuyers = [...buyers.values()]
    .sort((left, right) => right.total - left.total)
    .slice(0, 5);
  const totalSales = filteredSales.reduce(
    (total, sale) => total + calculateSaleTotal(sale),
    0,
  );
  const totalProduction = filteredProductions.reduce(
    (total, production) => total + production.quantity,
    0,
  );
  const totalLosses = filteredLosses.reduce((total, loss) => total + loss.quantity, 0);

  const salesByDay = new Map<string, number>();
  filteredSales.forEach((sale) => {
    salesByDay.set(
      sale.date,
      (salesByDay.get(sale.date) ?? 0) + calculateSaleTotal(sale),
    );
  });
  const salesChartData = [...salesByDay.entries()]
    .sort(([leftDate], [rightDate]) => leftDate.localeCompare(rightDate))
    .map(([date, total]) => ({ date: formatDate(date), total }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="mb-2 text-2xl font-bold text-foreground">
          Relatórios e Consultas Gerenciais
        </h1>
        <p className="text-muted-foreground">
          Análise de desempenho e indicadores do período selecionado
        </p>
      </div>

      <Card>
        <CardContent>
          <div className="flex flex-wrap items-end gap-4">
            <Input
              label="Data Inicial"
              type="date"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
            />
            <Input
              label="Data Final"
              type="date"
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
            />
            <Button type="button">
              <FileText aria-hidden="true" className="h-4 w-4" />
              Consultar
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <Card>
          <CardContent className="flex items-center gap-4">
            <div className="rounded-lg bg-primary/10 p-3">
              <DollarSign aria-hidden="true" className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Vendido</p>
              <p className="text-2xl font-bold text-foreground">
                {currencyFormatter.format(totalSales)}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4">
            <div className="rounded-lg bg-primary/10 p-3">
              <Package aria-hidden="true" className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Quantidade Produzida</p>
              <p className="text-2xl font-bold text-foreground">{totalProduction}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4">
            <div className="rounded-lg bg-destructive/10 p-3">
              <AlertTriangle aria-hidden="true" className="h-6 w-6 text-destructive" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Perdas de Produtos</p>
              <p className="text-2xl font-bold text-destructive">{totalLosses}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <h2 className="font-semibold text-foreground">Vendas por Dia</h2>
        </CardHeader>
        <CardContent>
          {salesChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={salesChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="total" stroke="#d97706" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p className="py-12 text-center text-muted-foreground">
              Nenhuma venda no período selecionado
            </p>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <h2 className="flex items-center gap-2 font-semibold text-foreground">
              <TrendingUp aria-hidden="true" className="h-5 w-5 text-primary" />
              Produtos Mais Vendidos
            </h2>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {mostSoldProducts.map((product) => (
                <div key={product.id} className="flex items-center justify-between rounded-lg bg-secondary p-3">
                  <div>
                    <p className="font-medium text-foreground">{product.name}</p>
                    <p className="text-sm text-muted-foreground">{product.quantity} unidades</p>
                  </div>
                  <p className="font-bold text-primary">
                    {currencyFormatter.format(product.revenue)}
                  </p>
                </div>
              ))}
              {mostSoldProducts.length === 0 && (
                <p className="py-4 text-center text-muted-foreground">Nenhum dado disponível</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="flex items-center gap-2 font-semibold text-foreground">
              <TrendingDown aria-hidden="true" className="h-5 w-5 text-muted-foreground" />
              Produtos Menos Vendidos
            </h2>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {leastSoldProducts.map((product) => (
                <div key={product.id} className="flex items-center justify-between rounded-lg bg-secondary p-3">
                  <div>
                    <p className="font-medium text-foreground">{product.name}</p>
                    <p className="text-sm text-muted-foreground">{product.quantity} unidades</p>
                  </div>
                  <p className="font-bold text-muted-foreground">
                    {currencyFormatter.format(product.revenue)}
                  </p>
                </div>
              ))}
              {leastSoldProducts.length === 0 && (
                <p className="py-4 text-center text-muted-foreground">Nenhum dado disponível</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <h2 className="flex items-center gap-2 font-semibold text-foreground">
            <DollarSign aria-hidden="true" className="h-5 w-5 text-primary" />
            Produtos Mais Lucrativos
          </h2>
        </CardHeader>
        <CardContent>
          {mostProfitableProducts.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={mostProfitableProducts}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="profit" fill="#d97706" name="Lucro (R$)" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="py-12 text-center text-muted-foreground">Nenhum dado disponível</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="flex items-center gap-2 font-semibold text-foreground">
            <Users aria-hidden="true" className="h-5 w-5 text-primary" />
            Maiores Compradores
          </h2>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <caption className="sr-only">Maiores compradores no período</caption>
              <thead className="bg-secondary">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-sm font-semibold text-foreground">Cliente</th>
                  <th scope="col" className="px-6 py-3 text-left text-sm font-semibold text-foreground">Nº de Compras</th>
                  <th scope="col" className="px-6 py-3 text-left text-sm font-semibold text-foreground">Total Comprado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {topBuyers.map((buyer) => (
                  <tr key={buyer.id} className="hover:bg-secondary/50">
                    <td className="px-6 py-4 text-sm font-medium text-foreground">{buyer.name}</td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{buyer.purchases}</td>
                    <td className="px-6 py-4 text-sm font-bold text-primary">
                      {currencyFormatter.format(buyer.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {topBuyers.length === 0 && (
              <div className="py-12 text-center">
                <p className="text-muted-foreground">
                  Nenhum comprador registrado no período
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
