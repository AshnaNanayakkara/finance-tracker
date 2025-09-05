// pages/Budget.tsx
import { useState, useEffect } from 'react';
import { useFinanceStore } from '@/store/financeStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { TrendingUp } from 'lucide-react';

export const BudgetPage = () => {
  const { budgets, setBudget, updateBudget, deleteBudget, categories, transactions, summary } = useFinanceStore();
  const [category, setCategory] = useState('');
  const [limit, setLimit] = useState<number | ''>('');
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);

  const handleAddBudget = () => {
    if (!category || !limit || limit <= 0) return;
    setBudget({ category, limit, period: 'monthly' });
    setCategory('');
    setLimit('');
  };

  const calculateSpent = (category: string) => {
    return transactions
      .filter(t => t.type === 'expense' && t.category === category)
      .reduce((sum, t) => sum + t.amount, 0);
  };

  // AI Insights
  useEffect(() => {
    const suggestions: string[] = [];

    budgets.forEach(b => {
      const spent = calculateSpent(b.category);
      const percent = (spent / b.limit) * 100;

      if (percent >= 90) suggestions.push(`⚠️ You're almost over budget in ${b.category}`);
      else if (percent >= 70) suggestions.push(`📌 Spending is high in ${b.category}, consider reviewing`);
      else suggestions.push(`✅ ${b.category} budget is under control`);
    });

    // Suggest new budgets for categories with high expenses but no budget
    categories.forEach(cat => {
      const spent = calculateSpent(cat);
      const hasBudget = budgets.find(b => b.category === cat);
      if (!hasBudget && spent > 0) suggestions.push(`💡 Consider adding a budget for ${cat} (spent $${spent})`);
    });

    // Savings goal suggestions
    const totalExpenses = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    if (summary.monthlyIncome - totalExpenses < summary.monthlyIncome * 0.2)
      suggestions.push(`💰 Try saving at least 20% of your income this month`);

    setAiSuggestions(suggestions);
  }, [budgets, transactions, categories, summary]);

  return (
    <div className="space-y-6 lg:flex lg:space-x-6 lg:space-y-0">
      {/* Budget Form Column */}
      <div className="flex-1 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Create New Budget</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex flex-wrap gap-3 items-center">
              <Select onValueChange={setCategory} value={category}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Select Category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Input
                type="number"
                placeholder="Limit"
                value={limit}
                onChange={(e) => setLimit(Number(e.target.value))}
              />

              <Button onClick={handleAddBudget}>Add Budget</Button>
            </div>
          </CardContent>
        </Card>

        {/* Budget List */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {budgets.map((b) => {
            const spent = calculateSpent(b.category);
            const percent = Math.min((spent / b.limit) * 100, 100);

            return (
              <Card key={b.id}>
                <CardHeader>
                  <CardTitle>{b.category}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <p>Limit: ${b.limit}</p>
                  <p>Spent: ${spent}</p>
                  <Progress value={percent} className="h-3 rounded-full" />
                  
                  <div className="flex gap-2 mt-2">
                    <Button size="sm" variant="outline" onClick={() => updateBudget(b.id, { limit: b.limit + 50 })}>+50</Button>
                    <Button size="sm" variant="outline" onClick={() => updateBudget(b.id, { limit: b.limit - 50 > 0 ? b.limit - 50 : 0 })}>-50</Button>
                    <Button size="sm" variant="destructive" onClick={() => deleteBudget(b.id)}>Delete</Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* AI Insights Column */}
      <div className="flex-1 space-y-6">
        <Card className="glass-card glow-primary">
          <CardHeader>
            <CardTitle className="flex items-center">
              <TrendingUp className="mr-2 h-5 w-5 text-primary" />
              AI Budget Insights
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {aiSuggestions.length > 0 
              ? aiSuggestions.map((s, idx) => <p key={idx} className="text-sm text-muted-foreground">{s}</p>) 
              : <p className="text-sm text-muted-foreground">AI suggestions will appear here based on your budgets and spending.</p>
            }
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
