import React from 'react';
import {
  Users,
  Building,
  Target,
  DollarSign,
  TrendingUp,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  CheckCircle2,
  Calendar,
  Sparkles,
  Layers,
  FileText,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { useCRM } from '../../context/CRMContext';
import { formatCurrency, formatDate, getLeadStatusColor, getPriorityBadgeColor } from '../../lib/utils';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from 'recharts';
import { TabType } from '../layout/Sidebar';

interface DashboardViewProps {
  setCurrentTab: (tab: TabType) => void;
  openQuickActionModal: (type: 'lead' | 'client' | 'deal' | 'task' | 'invoice') => void;
  openAIAssistant: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  setCurrentTab,
  openQuickActionModal,
  openAIAssistant,
}) => {
  const { metrics, leads, tasks, activities, deals } = useCRM();

  // Dynamic Monthly Revenue Data for AreaChart
  const monthlyRevenueData = [
    { month: 'Nov', revenue: 18500, deals: 3 },
    { month: 'Dec', revenue: 26000, deals: 4 },
    { month: 'Jan', revenue: 31000, deals: 5 },
    { month: 'Feb', revenue: 28500, deals: 4 },
    { month: 'Mar', revenue: 38000, deals: 6 },
    { month: 'Apr', revenue: metrics.wonRevenue > 0 ? metrics.wonRevenue : 42000, deals: 7 },
  ];

  // Lead Source Distribution
  const leadSourceCounts = leads.reduce((acc, lead) => {
    acc[lead.source] = (acc[lead.source] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const leadSourceData = Object.keys(leadSourceCounts).map((source) => ({
    name: source.replace('_', ' ').toUpperCase(),
    value: leadSourceCounts[source],
  }));

  const SOURCE_COLORS = ['#0c8fe6', '#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'];

  // Pipeline Stage Distribution
  const pipelineStages = [
    { stage: 'Lead', count: deals.filter((d) => d.stage === 'lead').length, value: deals.filter((d) => d.stage === 'lead').reduce((a, b) => a + Number(b.value), 0) },
    { stage: 'Contacted', count: deals.filter((d) => d.stage === 'contacted').length, value: deals.filter((d) => d.stage === 'contacted').reduce((a, b) => a + Number(b.value), 0) },
    { stage: 'Demo', count: deals.filter((d) => d.stage === 'demo_scheduled').length, value: deals.filter((d) => d.stage === 'demo_scheduled').reduce((a, b) => a + Number(b.value), 0) },
    { stage: 'Proposal', count: deals.filter((d) => d.stage === 'proposal_sent').length, value: deals.filter((d) => d.stage === 'proposal_sent').reduce((a, b) => a + Number(b.value), 0) },
    { stage: 'Negotiation', count: deals.filter((d) => d.stage === 'negotiation').length, value: deals.filter((d) => d.stage === 'negotiation').reduce((a, b) => a + Number(b.value), 0) },
    { stage: 'Won', count: deals.filter((d) => d.stage === 'closed_won').length, value: deals.filter((d) => d.stage === 'closed_won').reduce((a, b) => a + Number(b.value), 0) },
  ];

  const upcomingTasks = tasks.filter((t) => t.status === 'pending').slice(0, 5);
  const recentActivities = activities.slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-card to-muted/50 p-6 rounded-2xl border border-border shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
              Sales & Operations Command Center
            </h1>
            <Badge variant="default" className="hidden sm:inline-flex">Live Telemetry</Badge>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Real-time tracking of pipeline health, customer engagements, and revenue targets.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            onClick={openAIAssistant}
            className="gap-1.5 border-primary/30 text-primary hover:bg-primary/5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            AI Daily Briefing
          </Button>
          <Button
            size="sm"
            onClick={() => openQuickActionModal('lead')}
            className="gap-1.5"
          >
            <ArrowUpRight className="w-3.5 h-3.5" />
            Add Lead
          </Button>
        </div>
      </div>

      {/* Top 4 Primary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Revenue */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription className="font-medium text-xs">Closed Won Revenue</CardDescription>
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <DollarSign className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {formatCurrency(metrics.wonRevenue)}
            </div>
            <div className="flex items-center gap-1 mt-1 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>+18.4% from last month</span>
            </div>
          </CardContent>
        </Card>

        {/* Pipeline Value */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription className="font-medium text-xs">Active Pipeline Value</CardDescription>
            <div className="p-2 rounded-lg bg-primary/10 text-primary">
              <TrendingUp className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {formatCurrency(metrics.pipelineValue)}
            </div>
            <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
              <span>{metrics.activeDeals} deals in active stages</span>
            </div>
          </CardContent>
        </Card>

        {/* Total Clients */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription className="font-medium text-xs">Total Active Clients</CardDescription>
            <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              <Building className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{metrics.totalClients}</div>
            <div className="flex items-center gap-1 mt-1 text-xs text-indigo-600 dark:text-indigo-400 font-medium">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>+2 new this month</span>
            </div>
          </CardContent>
        </Card>

        {/* Win Conversion Rate */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription className="font-medium text-xs">Conversion Rate</CardDescription>
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Target className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{metrics.conversionRate}%</div>
            <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
              <span>{metrics.totalLeads} total leads evaluated</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Secondary Metrics Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl border border-border bg-card">
          <p className="text-xs text-muted-foreground">Pending Invoices</p>
          <p className="text-lg font-bold text-amber-600 mt-0.5">{formatCurrency(metrics.pendingRevenue)}</p>
        </div>
        <div className="p-4 rounded-xl border border-border bg-card">
          <p className="text-xs text-muted-foreground">Overdue Balance</p>
          <p className="text-lg font-bold text-rose-600 mt-0.5">{formatCurrency(metrics.overdueRevenue)}</p>
        </div>
        <div className="p-4 rounded-xl border border-border bg-card">
          <p className="text-xs text-muted-foreground">New Leads (30d)</p>
          <p className="text-lg font-bold text-primary mt-0.5">{metrics.newLeadsThisMonth}</p>
        </div>
        <div className="p-4 rounded-xl border border-border bg-card">
          <p className="text-xs text-muted-foreground">Completed Deliverables</p>
          <p className="text-lg font-bold text-emerald-600 mt-0.5">{metrics.completedProjects} Projects</p>
        </div>
      </div>

      {/* Charts Section: Revenue Area & Pipeline Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Performance Area Chart */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Revenue & Deal Velocity</CardTitle>
              <CardDescription>Monthly earned revenue progression</CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={() => setCurrentTab('reports')}>
              Details
            </Button>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyRevenueData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0c8fe6" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#0c8fe6" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} />
                  <YAxis
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    tickLine={false}
                    tickFormatter={(val) => `$${val / 1000}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      borderColor: 'hsl(var(--border))',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                    formatter={(value: any) => [formatCurrency(Number(value)), 'Revenue']}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#0c8fe6"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#revenueGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Lead Source Analytics (Donut) */}
        <Card>
          <CardHeader>
            <CardTitle>Lead Acquisition Channels</CardTitle>
            <CardDescription>Source distribution of prospect pipeline</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-52 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={leadSourceData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {leadSourceData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={SOURCE_COLORS[index % SOURCE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      borderColor: 'hsl(var(--border))',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-border">
              {leadSourceData.map((entry, idx) => (
                <div key={entry.name} className="flex items-center gap-1.5 text-xs">
                  <div
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: SOURCE_COLORS[idx % SOURCE_COLORS.length] }}
                  />
                  <span className="text-muted-foreground truncate">{entry.name}</span>
                  <span className="font-semibold text-foreground ml-auto">{entry.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pipeline Funnel Bar Breakdown */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Sales Pipeline Stage Values</CardTitle>
            <CardDescription>Capital concentration across deal stages</CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={() => setCurrentTab('pipeline')}>
            Open Kanban Board
          </Button>
        </CardHeader>
        <CardContent>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={pipelineStages} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="stage" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} />
                <YAxis
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={11}
                  tickLine={false}
                  tickFormatter={(val) => `$${val / 1000}k`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    borderColor: 'hsl(var(--border))',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                  formatter={(val: any) => [formatCurrency(Number(val)), 'Stage Value']}
                />
                <Bar dataKey="value" fill="#0070c4" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Bottom Grid: Recent Activity & Upcoming Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Tasks */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-primary" />
              <CardTitle>Priority Action Items</CardTitle>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setCurrentTab('tasks')}>
              View All
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {upcomingTasks.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-6">All tasks completed! 🎉</p>
            ) : (
              upcomingTasks.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between p-3 rounded-lg border border-border bg-muted/20 hover:bg-muted/40 transition-colors"
                >
                  <div className="min-w-0 flex-1 pr-3">
                    <p className="text-xs font-semibold text-foreground truncate">{t.title}</p>
                    <p className="text-[11px] text-muted-foreground flex items-center gap-1.5 mt-0.5">
                      <Clock className="w-3 h-3" />
                      Due {formatDate(t.due_date)}
                    </p>
                  </div>
                  <Badge variant="outline" className={getPriorityBadgeColor(t.priority)}>
                    {t.priority}
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Recent Communication & Activities */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-primary" />
              <CardTitle>Recent Touchpoints</CardTitle>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setCurrentTab('communication')}>
              Activity Feed
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentActivities.map((act) => (
              <div
                key={act.id}
                className="flex items-start gap-3 p-3 rounded-lg border border-border bg-muted/10"
              >
                <div className="w-2 h-2 rounded-full bg-primary mt-1.5 shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-foreground truncate">{act.title}</p>
                    <span className="text-[10px] text-muted-foreground shrink-0">{formatDate(act.created_at)}</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground line-clamp-1 mt-0.5">{act.description}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
