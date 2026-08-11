import { useState } from 'react';
import { useData } from '../context/useData';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardHeader } from '../components/ui/card';
import { FileText, TrendingUp, TrendingDown, DollarSign, Users, Package, AlertTriangle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

export const Reports = () => {
  const { products, sales, productions, losses, customers } = useData();
  const [startDate, setStartDate] = useState('2026-06-01');
  const [endDate, setEndDate] = useState('2026-06-13');

  const filterByDate = <T extends { date: string }>(items: T[]) => {
    return items.filter(item => {
      const itemDate = new Date(item.date);
      const start = new Date(startDate);
      const end = new Date(endDate);
      return itemDate >= start && itemDate <= end;
    });
  };

  const filteredSales = filterByDate(sales);
  const filteredProductions = filterByDate(productions);
  const filteredLosses = filterByDate(losses);

  // Produtos mais vendidos
  const productSales = products.reduce((acc, product) => {
    acc[product.name] = { name: product.name, quantity: 0, revenue: 0 };
    return acc;
  }, {} as Record<string, { name: string; quantity: number; revenue: number }>);

  filteredSales.flatMap(sale => sale.items).forEach((item) => {
    const product = products.find(p => p.id === item.productId);
    if (product) {
      const productSummary = productSales[product.name];
      if (productSummary) {
        productSummary.quantity += item.quantity;
        productSummary.revenue += item.quantity * item.unitPrice;
      }
    }
  });

  const mostSoldProducts = Object.values(productSales)
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5);

  const leastSoldProducts = Object.values(productSales)
    .sort((a, b) => a.quantity - b.quantity)
    .slice(0, 5);

  // Produtos mais lucrativos
  const mostProfitableProducts = Object.values(productSales)
    .map(ps => {
      const product = products.find(p => p.name === ps.name);
      const profit = product ? ps.revenue - (product.estimatedCost * ps.quantity) : 0;
      return { ...ps, profit };
    })
    .sort((a, b) => b.profit - a.profit)
    .slice(0, 5);

  // Maiores compradores
  const topBuyers = filteredSales
    .reduce((acc, sale) => {
      const customer = customers.find(c => c.id === sale.customerId);
      const buyerName = customer?.name || 'Cliente Balcão';
      if (!acc[buyerName]) {
        acc[buyerName] = { name: buyerName, total: 0, purchases: 0 };
      }
      acc[buyerName].total += sale.total;
      acc[buyerName].purchases += 1;
      return acc;
    }, {} as Record<string, { name: string; total: number; purchases: number }>);

  const topBuyersList = Object.values(topBuyers)
    .sort((a, b) => b.total - a.total)
    .slice(0, 5);

  // Total vendido
  const totalSales = filteredSales.reduce((sum, sale) => sum + sale.total, 0);

  // Quantidade produzida
  const totalProduction = filteredProductions.reduce((sum, p) => sum + p.quantity, 0);

  // Total de perdas
  const totalLosses = filteredLosses.reduce((sum, l) => sum + l.quantity, 0);

  // Dados para gráficos
  const salesByDay = filteredSales.reduce((acc, sale) => {
    const date = new Date(sale.date).toLocaleDateString('pt-BR');
    acc[date] = (acc[date] || 0) + sale.total;
    return acc;
  }, {} as Record<string, number>);

  const salesChartData = Object.entries(salesByDay).map(([date, total]) => ({
    data: date,
    total,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground mb-2">Relatórios e Consultas Gerenciais</h1>
        <p className="text-muted-foreground">
          Análise de desempenho e indicadores do período selecionado
        </p>
      </div>

      {/* Filtros */}
      <Card>
        <CardContent>
          <div className="flex flex-wrap gap-4 items-end">
            <Input
              label="Data Inicial"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
            <Input
              label="Data Final"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
            <Button>
              <FileText className="w-4 h-4" />
              Consultar
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Cards de resumo */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="flex items-center gap-4">
            <div className="p-3 bg-primary/10 rounded-lg">
              <DollarSign className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Vendido</p>
              <p className="text-2xl font-bold text-foreground">R$ {totalSales.toFixed(2)}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4">
            <div className="p-3 bg-primary/10 rounded-lg">
              <Package className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Quantidade Produzida</p>
              <p className="text-2xl font-bold text-foreground">{totalProduction}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4">
            <div className="p-3 bg-destructive/10 rounded-lg">
              <AlertTriangle className="w-6 h-6 text-destructive" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Perdas de Produtos</p>
              <p className="text-2xl font-bold text-destructive">{totalLosses}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Gráfico de vendas */}
      <Card>
        <CardHeader>
          <h3 className="font-semibold text-foreground">Vendas por Dia</h3>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={salesChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="data" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="total" stroke="#d97706" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Produtos mais vendidos e menos vendidos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <h3 className="font-semibold text-foreground flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Produtos Mais Vendidos
            </h3>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {mostSoldProducts.map((product, index) => (
                <div key={index} className="flex justify-between items-center p-3 bg-secondary rounded-lg">
                  <div>
                    <p className="font-medium text-foreground">{product.name}</p>
                    <p className="text-sm text-muted-foreground">{product.quantity} unidades</p>
                  </div>
                  <p className="text-primary font-bold">R$ {product.revenue.toFixed(2)}</p>
                </div>
              ))}
              {mostSoldProducts.length === 0 && (
                <p className="text-center text-muted-foreground py-4">Nenhum dado disponível</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h3 className="font-semibold text-foreground flex items-center gap-2">
              <TrendingDown className="w-5 h-5 text-muted-foreground" />
              Produtos Menos Vendidos
            </h3>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {leastSoldProducts.map((product, index) => (
                <div key={index} className="flex justify-between items-center p-3 bg-secondary rounded-lg">
                  <div>
                    <p className="font-medium text-foreground">{product.name}</p>
                    <p className="text-sm text-muted-foreground">{product.quantity} unidades</p>
                  </div>
                  <p className="text-muted-foreground font-bold">R$ {product.revenue.toFixed(2)}</p>
                </div>
              ))}
              {leastSoldProducts.length === 0 && (
                <p className="text-center text-muted-foreground py-4">Nenhum dado disponível</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Produtos mais lucrativos */}
      <Card>
        <CardHeader>
          <h3 className="font-semibold text-foreground flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-primary" />
            Produtos Mais Lucrativos
          </h3>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={mostProfitableProducts}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="profit" fill="#d97706" name="Lucro (R$)" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Maiores compradores */}
      <Card>
        <CardHeader>
          <h3 className="font-semibold text-foreground flex items-center gap-2">
            <Users className="w-5 h-5 text-primary" />
            Maiores Compradores
          </h3>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-secondary">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Cliente</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Nº de Compras</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Total Comprado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {topBuyersList.map((buyer, index) => (
                  <tr key={index} className="hover:bg-secondary/50">
                    <td className="px-6 py-4 text-sm font-medium text-foreground">{buyer.name}</td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{buyer.purchases}</td>
                    <td className="px-6 py-4 text-sm font-bold text-primary">
                      R$ {buyer.total.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {topBuyersList.length === 0 && (
              <div className="text-center py-12">
                <p className="text-muted-foreground">Nenhum comprador registrado no período</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
