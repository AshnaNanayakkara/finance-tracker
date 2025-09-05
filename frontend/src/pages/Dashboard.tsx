import { motion } from 'framer-motion';
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  Target,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  DollarSign
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useFinanceStore } from '@/store/financeStore';
import { useAuthStore } from '@/store/authStore';
import { Link } from 'react-router-dom';
import heroImage from '@/assets/finance-hero.jpg';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
ChartJS.register(ArcElement, Tooltip, Legend);

const StatCard = ({ title, value, change, icon: Icon, variant = 'default' }: any) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'positive': return 'glow-success border-success/20';
      case 'negative': return 'border-destructive/20';
      default: return 'glow-primary border-primary/20';
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} whileHover={{ y: -5 }} transition={{ duration: 0.3 }}>
      <Card className={`glass-card hover-lift ${getVariantStyles()}`}>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-1">{title}</p>
              <p className="text-2xl font-bold">{value}</p>
              {change && (
                <div className="flex items-center mt-1">
                  {variant === 'positive' ? <ArrowUpRight className="h-4 w-4 text-success mr-1" /> :
                   variant === 'negative' ? <ArrowDownRight className="h-4 w-4 text-destructive mr-1" /> :
                   <TrendingUp className="h-4 w-4 text-primary mr-1" />}
                  <span className={`text-sm font-medium ${variant === 'positive' ? 'text-success' : variant === 'negative' ? 'text-destructive' : 'text-primary'}`}>{change}</span>
                </div>
              )}
            </div>
            <div className={`p-3 rounded-xl ${variant === 'positive' ? 'gradient-secondary' : variant === 'negative' ? 'bg-destructive' : 'gradient-primary'}`}>
              <Icon className="h-6 w-6 text-white" />
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

const RecentTransaction = ({ transaction }: any) => (
  <div className="flex items-center justify-between p-3 rounded-lg hover:bg-hover transition-colors">
    <div className="flex items-center space-x-3">
      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${transaction.type === 'income' ? 'bg-success/10' : 'bg-destructive/10'}`}>
        {transaction.type === 'income' ? <ArrowUpRight className="h-5 w-5 text-success" /> : <ArrowDownRight className="h-5 w-5 text-destructive" />}
      </div>
      <div>
        <p className="font-medium">{transaction.description}</p>
        <p className="text-sm text-muted-foreground">{transaction.category}</p>
      </div>
    </div>
    <div className="text-right">
      <p className={`font-semibold ${transaction.type === 'income' ? 'text-success' : 'text-destructive'}`}>
        {transaction.type === 'income' ? '+' : '-'}${transaction.amount}
      </p>
      <p className="text-sm text-muted-foreground">{new Date(transaction.date).toLocaleDateString()}</p>
    </div>
  </div>
);

export const Dashboard = () => {
  const { user } = useAuthStore();
  const { summary, transactions } = useFinanceStore();
  const recentTransactions = transactions.slice(0, 5);

  // Total income and expense
  const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);

  // Chart data
  const totalOverviewData = {
    labels: ['Income', 'Expense'],
    datasets: [
      { data: [totalIncome, totalExpense], backgroundColor: ['rgba(16,185,129,0.7)', 'rgba(239,68,68,0.7)'], borderColor: ['rgba(16,185,129,1)', 'rgba(239,68,68,1)'], borderWidth: 2 },
    ],
  };

  // AI Insights
  const categorySummary = transactions.reduce((acc: Record<string, { income: number; expense: number }>, t) => {
    if (!acc[t.category]) acc[t.category] = { income: 0, expense: 0 };
    if (t.type === 'income') acc[t.category].income += t.amount;
    if (t.type === 'expense') acc[t.category].expense += t.amount;
    return acc;
  }, {});

  const incomeCategories = Object.entries(categorySummary)
    .filter(([_, v]) => v.income > 0)
    .map(([cat, v]) => ({ cat, amount: v.income }));

  const expenseCategories = Object.entries(categorySummary)
    .filter(([_, v]) => v.expense > 0)
    .map(([cat, v]) => ({ cat, amount: v.expense }));

  const aiInsights = [];
  if (totalIncome === 0) aiInsights.push("💸 No income recorded. Add income transactions.");
  if (totalExpense > totalIncome * 0.7) aiInsights.push("⚠️ Spending >70% of income. Reduce expenses.");
  else if (totalIncome > 0) aiInsights.push("✅ Spending under control.");

  incomeCategories.forEach(i => aiInsights.push(`💰 Income in ${i.cat}: $${i.amount}`));
  expenseCategories.forEach(e => aiInsights.push(`💡 Spending in ${e.cat}: $${e.amount}`));
  if (transactions.length === 0) aiInsights.push("📌 Add transactions to see insights.");

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative overflow-hidden rounded-2xl">
        <div className="absolute inset-0 bg-gradient-hero opacity-90" style={{ backgroundImage: `url(${heroImage})`, backgroundSize: 'cover', backgroundPosition: 'center' }} />
        <div className="relative p-8 text-white">
          <div className="max-w-2xl">
            <h1 className="text-3xl font-bold mb-2">Welcome back, {user?.username}! 👋</h1>
            <p className="text-lg opacity-90 mb-6">Here's your financial overview for this month</p>
            <div className="flex flex-wrap gap-3">
              <Button asChild className="bg-white/20 hover:bg-white/30 border border-white/30 text-white">
                <Link to="/transactions/add"><Plus className="h-4 w-4 mr-2" />Add Transaction</Link>
              </Button>
              <Button variant="outline" asChild className="border-white/30 text-white hover:bg-white/10">
                <Link to="/budget"><Target className="h-4 w-4 mr-2" />Set Budget</Link>
              </Button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Current Balance" value={`$${summary.currentBalance.toLocaleString()}`} change="+12.5%" icon={Wallet} variant={summary.currentBalance >= 0 ? 'positive' : 'negative'} />
        <StatCard title="Monthly Income" value={`$${summary.monthlyIncome.toLocaleString()}`} change="+8.2%" icon={TrendingUp} variant="positive" />
        <StatCard title="Monthly Expenses" value={`$${summary.monthlyExpenses.toLocaleString()}`} change="-3.1%" icon={TrendingDown} variant="negative" />
        <StatCard title="Savings Rate" value={`${Math.round(((summary.monthlyIncome - summary.monthlyExpenses) / summary.monthlyIncome) * 100) || 0}%`} change="+5.2%" icon={Target} variant="positive" />
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Transactions */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="lg:col-span-2">
          <Card className="glass-card">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Recent Transactions</CardTitle>
                  <CardDescription>Your latest financial activity</CardDescription>
                </div>
                <Button variant="outline" size="sm" asChild>
                  <Link to="/transactions">View All</Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              {recentTransactions.length > 0 ? recentTransactions.map((transaction) => <RecentTransaction key={transaction.id} transaction={transaction} />) : (
                <div className="text-center py-8">
                  <DollarSign className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No transactions yet</p>
                  <Button asChild className="mt-4"><Link to="/transactions/add">Add Your First Transaction</Link></Button>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Right Column: Quick Actions, Total Overview & AI Insights */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }} className="space-y-6">
          {/* Quick Actions */}
          <Card className="glass-card">
            <CardHeader><CardTitle>Quick Actions</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <Button asChild className="w-full gradient-primary"><Link to="/transactions/add"><Plus className="h-4 w-4 mr-2" />Add Transaction</Link></Button>
              <Button variant="outline" asChild className="w-full"><Link to="/budget"><Target className="h-4 w-4 mr-2" />Manage Budget</Link></Button>
              <Button variant="outline" asChild className="w-full"><Link to="/insights"><TrendingUp className="h-4 w-4 mr-2" />View Insights</Link></Button>
            </CardContent>
          </Card>

          {/* Total Overview Chart */}
          <Card className="glass-card glow-primary">
            <CardHeader>
              <CardTitle className="flex items-center">
                <DollarSign className="mr-2 h-5 w-5 text-primary" />
                Total Overview
                <Badge variant="secondary" className="ml-2">{transactions.length === 0 ? 'Start' : 'Updated'}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="flex justify-center items-center" style={{ height: '250px' }}>
              {transactions.length > 0 ? (
                <Doughnut data={totalOverviewData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { font: { size: 14 }, color: '#ffffff' } } } }} />
              ) : (
                <p className="text-muted-foreground text-center">Add transactions to see overview</p>
              )}
            </CardContent>
          </Card>

          {/* AI Insights */}
          <Card className="glass-card glow-primary">
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="mr-2 h-5 w-5 text-primary" />
                AI Insights
                <Badge variant="secondary" className="ml-2">{transactions.length === 0 ? 'Start' : 'New'}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {aiInsights.map((ins, idx) => (
                <p key={idx} className="text-sm text-muted-foreground">{ins}</p>
              ))}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};
