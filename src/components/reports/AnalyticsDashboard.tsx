import React, { useState } from 'react';
import {
  BarChart3,
  TrendingUp,
  DollarSign,
  Download,
  Calendar,
  Layers,
  ArrowUpRight,
  PieChart as PieIcon,
  Users,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card';
import { Button } from '../ui/Button';
import { useCRM } from '../../context/CRMContext';
import { formatCurrency, exportToCSV } from '../../lib/utils';
import { useToast } from '../ui/Toast';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

export const AnalyticsDashboard: React.FC = () => {
  const { metrics, clients, deals, leads, invoices } = useCRM();
  const { success } = useToast();
  const [timeRange, setTimeRange] = useState<'6m' | '12m'>('6m');

  // Revenue By Month Data
  const monthlyData = [
    { month: 'Nov', revenue: 18500, expenses: 6200, profit: 12300 },
    { month: 'Dec', revenue: 26000, expenses: 8400, profit: 17600 },
    { month: 'Jan', revenue: 31000, expenses: 9500, profit: 21500 },
    { month: 'Feb', revenue: 28500, expenses: 7800, profit: 20700 },
    { month: 'Mar', revenue: 38000, expenses: 10200, profit: 27800 },
    { month: 'Apr', revenue: metrics.wonRevenue > 0 ? metrics.wonRevenue : 42000, expenses: 11000, profit: 31000 },
  ];

  // Revenue By Client Breakdown (Top 5)
  const clientRevenueData = clients
    .map((c) => ({
      name: c.company,
      revenue: Number(c.total_revenue) || 0,
    }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  const COLORS = ['#0c8fe6', '#6366f1', '#10b981', '#f59e0b', '#ec4899'];

  // Conversion Funnel Data
  const funnelData = [
    { stage: 'Total Leads', count: leads.length, dropoff: '100%' },
    { stage: 'Contacted', count: leads.filter((l) => l.status !== 'new').length, dropoff: `${Math.round((leads.filter((l) => l.status !== 'new').length / (leads.length || 1)) * 100)}%` },
    { stage: 'Qualified', count: leads.filter((l) => l.status === 'qualified' || l.status === 'proposal_sent' || l.status === 'negotiation' || l.status === 'won').length, dropoff: '65%' },
    { stage: 'Proposals', count: leads.filter((l) => l.status === 'proposal_sent' || l.status === 'negotiation' || l.status === 'won').length, dropoff: '45%' },
    { stage: 'Won Clients', count: leads.filter((l) => l.status === 'won').length, dropoff: `${metrics.conversionRate}%` },
  ];

  const handleExportFullReport = () => {
    const reportData = clients.map((c) => ({
      Company: c.company,
      Contact: c.name,
      Email: c.email,
      Industry: c.industry || 'N/A',
      LifetimeRevenue: c.total_revenue,
      Status: c.status,
    }));
    exportToCSV('sales-executive-report', reportData);
    success('Report Exported', 'Downloaded full financial & client analytics.');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground">Executive Business Reports</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Holistic analysis of revenue velocity, customer acquisition efficiency, and pipeline ROI.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <Button variant="outline" size="sm" onClick={handleExportFullReport} className="gap-1.5">
            <Download className="w-3.5 h-3.5" />
            Export Full Analytics CSV
          </Button>
        </div>
      </div>

      {/* Top Strategic KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="text-xs">Annualized Run Rate</CardDescription>
            <CardTitle className="text-xl font-bold">
              {formatCurrency(metrics.wonRevenue * 3.5 || 168000)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
              <ArrowUpRight className="w-3.5 h-3.5" /> +24% YoY Growth
            </span>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="text-xs">Customer Lifetime Value (LTV)</CardDescription>
            <CardTitle className="text-xl font-bold">
              {formatCurrency(
                clients.length > 0
                  ? clients.reduce((a, b) => a + Number(b.total_revenue), 0) / clients.length
                  : 28000
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <span className="text-xs text-muted-foreground font-medium">Across active accounts</span>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="text-xs">Deal Win Rate</CardDescription>
            <CardTitle className="text-xl font-bold">{metrics.conversionRate}%</CardTitle>
          </CardHeader>
          <CardContent>
            <span className="text-xs text-indigo-600 font-semibold">Top quartile B2B benchmark</span>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="text-xs">Average Sales Cycle</CardDescription>
            <CardTitle className="text-xl font-bold">24 Days</CardTitle>
          </CardHeader>
          <CardContent>
            <span className="text-xs text-emerald-600 font-semibold">-5 days from Q1</span>
          </CardContent>
        </Card>
      </div>

      {/* Financial Health: Net Profit vs Revenue Trend */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div>
            <CardTitle>Gross Revenue vs Operating Margin</CardTitle>
            <CardDescription>Monthly financial performance breakdown</CardDescription>
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant={timeRange === '6m' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setTimeRange('6m')}
              className="h-7 text-xs px-2.5"
            >
              Last 6 Months
            </Button>
            <Button
              variant={timeRange === '12m' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setTimeRange('12m')}
              className="h-7 text-xs px-2.5"
            >
              Full Year
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} margin={{ top: 20, right: 10, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} />
                <YAxis
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                  tickLine={false}
                  tickFormatter={(v) => `$${v / 1000}k`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    borderColor: 'hsl(var(--border))',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                  formatter={(val: any) => [formatCurrency(Number(val)), '']}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Bar dataKey="revenue" name="Total Invoiced" fill="#0c8fe6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="profit" name="Net Margin" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Grid: Conversion Funnel & Top Clients */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Conversion Funnel */}
        <Card>
          <CardHeader>
            <CardTitle>Sales Conversion Pipeline Funnel</CardTitle>
            <CardDescription>Stage progression and retention velocity</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {funnelData.map((f, idx) => (
              <div key={f.stage} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-foreground">{f.stage}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">{f.count} items</span>
                    <span className="font-bold text-primary">{f.dropoff}</span>
                  </div>
                </div>
                <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-primary h-2 rounded-full transition-all duration-300"
                    style={{ width: `${Math.max(15, 100 - idx * 18)}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Client Revenue Concentration */}
        <Card>
          <CardHeader>
            <CardTitle>Top Revenue Client Concentration</CardTitle>
            <CardDescription>Major accounts generating business ARR</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {clientRevenueData.map((c, i) => (
                <div
                  key={c.name}
                  className="p-3 rounded-lg border border-border bg-muted/20 flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center text-[10px]">
                      {i + 1}
                    </span>
                    <span className="font-semibold text-foreground">{c.name}</span>
                  </div>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">
                    {formatCurrency(c.revenue)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
