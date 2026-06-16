import { useData } from '../context/DataContext';
import { Card, CardContent, CardHeader } from '../components/ui/Card';
import { TrendingUp, Package, AlertTriangle, Users, DollarSign, Factory } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export const Dashboard = () => {
  const { products, ingredients, sales, losses, customers, productions } = useData();

  // Cálculos
  const totalSales = sales.reduce((acc, sale) => acc + sale.total, 0);
  const totalLosses = losses.length;
  const lowStockIngredients = ingredients.filter(i => i.stockQuantity <= i.minStock);
  const totalProduction = productions.reduce((acc, p) => acc + p.quantity, 0);

  // Produto mais vendido
  const productSales = sales.flatMap(sale => sale.items).reduce((acc, item) => {
    acc[item.productId] = (acc[item.productId] || 0) + item.quantity;
    return acc;
  }, {} as Record<string, number>);

  const mostSoldProductId = Object.entries(productSales).sort((a, b) => b[1] - a[1])[0]?.[0];
  const mostSoldProduct = products.find(p => p.id === mostSoldProductId);

  // Produto mais lucrativo
  const productProfits = sales.flatMap(sale => sale.items).reduce((acc, item) => {
    const product = products.find(p => p.id === item.productId);
    if (product) {
      const profit = (item.unitPrice - product.estimatedCost) * item.quantity;
      acc[item.productId] = (acc[item.productId] || 0) + profit;
    }
    return acc;
  }, {} as Record<string, number>);

  const mostProfitableProductId = Object.entries(productProfits).sort((a, b) => b[1] - a[1])[0]?.[0];
  const mostProfitableProduct = products.find(p => p.id === mostProfitableProductId);

  // Maiores compradores
  const topBuyers = sales
    .filter(s => s.customerId)
    .reduce((acc, sale) => {
      const customerId = sale.customerId!;
      acc[customerId] = (acc[customerId] || 0) + sale.total;
      return acc;
    }, {} as Record<string, number>);

  const topBuyersList = Object.entries(topBuyers)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([customerId, total]) => ({
      customer: customers.find(c => c.id === customerId)?.name || 'N/A',
      total,
    }));

  // Dados para gráficos
  const salesByProduct = Object.entries(productSales)
    .map(([productId, quantity]) => ({
      name: products.find(p => p.id === productId)?.name || 'N/A',
      quantidade: quantity,
    }))
    .slice(0, 5);

  const COLORS = ['#d97706', '#ea580c', '#f59e0b', '#fbbf24', '#78716c'];

  return (
    <div className="space-y-6">
      {/* Cards de resumo */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card>
          <CardContent className="flex items-center gap-4">
            <div className="p-3 bg-primary/10 rounded-lg">
              <DollarSign className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Vendido (Mês)</p>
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
              <p className="text-sm text-muted-foreground">Produto Mais Vendido</p>
              <p className="text-xl font-bold text-foreground">{mostSoldProduct?.name || 'N/A'}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4">
            <div className="p-3 bg-primary/10 rounded-lg">
              <TrendingUp className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Produto Mais Lucrativo</p>
              <p className="text-xl font-bold text-foreground">{mostProfitableProduct?.name || 'N/A'}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4">
            <div className="p-3 bg-destructive/10 rounded-lg">
              <AlertTriangle className="w-6 h-6 text-destructive" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Ingredientes Estoque Baixo</p>
              <p className="text-2xl font-bold text-destructive">{lowStockIngredients.length}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4">
            <div className="p-3 bg-primary/10 rounded-lg">
              <Factory className="w-6 h-6 text-primary" />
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
              <p className="text-sm text-muted-foreground">Total de Perdas</p>
              <p className="text-2xl font-bold text-destructive">{totalLosses}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <h3 className="font-semibold text-foreground">Produtos Mais Vendidos</h3>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={salesByProduct}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="quantidade" fill="#d97706" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h3 className="font-semibold text-foreground">Distribuição de Vendas</h3>
          </CardHeader>
          <CardContent className="flex justify-center">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={salesByProduct}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => entry.name}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="quantidade"
                >
                  {salesByProduct.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Maiores compradores e ingredientes com estoque baixo */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <h3 className="font-semibold text-foreground flex items-center gap-2">
              <Users className="w-5 h-5" />
              Maiores Compradores
            </h3>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topBuyersList.map((buyer, index) => (
                <div key={index} className="flex justify-between items-center p-3 bg-secondary rounded-lg">
                  <span className="font-medium text-foreground">{buyer.customer}</span>
                  <span className="text-primary font-bold">R$ {buyer.total.toFixed(2)}</span>
                </div>
              ))}
              {topBuyersList.length === 0 && (
                <p className="text-muted-foreground text-center py-4">Nenhum comprador registrado</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h3 className="font-semibold text-foreground flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-destructive" />
              Ingredientes com Estoque Baixo
            </h3>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {lowStockIngredients.map((ingredient) => (
                <div key={ingredient.id} className="flex justify-between items-center p-3 bg-destructive/10 rounded-lg border border-destructive/20">
                  <span className="font-medium text-foreground">{ingredient.name}</span>
                  <span className="text-destructive font-bold">{ingredient.stockQuantity} {ingredient.unit}</span>
                </div>
              ))}
              {lowStockIngredients.length === 0 && (
                <p className="text-muted-foreground text-center py-4">Todos os ingredientes com estoque adequado</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
