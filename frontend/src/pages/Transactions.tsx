import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Edit, Trash2, TrendingUp, Lightbulb, Target } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useFinanceStore, Transaction } from '@/store/financeStore';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';

const TransactionRow = ({ transaction, onEdit, onDelete }: {
  transaction: Transaction;
  onEdit: (t: Transaction) => void;
  onDelete: (id: string) => void;
}) => (
  <motion.tr initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
    <TableCell>
      {transaction.description}
      {transaction.notes && <p className="text-sm text-muted-foreground">{transaction.notes}</p>}
    </TableCell>
    <TableCell>
      <Badge variant="outline">{transaction.category}</Badge>
    </TableCell>
    <TableCell>{new Date(transaction.date).toLocaleDateString()}</TableCell>
    <TableCell>
      <span className={transaction.type === 'income' ? 'text-success' : 'text-destructive'}>
        {transaction.type === 'income' ? '+' : '-'}${transaction.amount.toFixed(2)}
      </span>
    </TableCell>
    <TableCell>
      <Button variant="ghost" size="sm" onClick={() => onEdit(transaction)}><Edit /></Button>
      <Button variant="ghost" size="sm" onClick={() => onDelete(transaction.id)}><Trash2 /></Button>
    </TableCell>
  </motion.tr>
);

export const Transactions = () => {
  const { transactions, deleteTransaction, categories } = useFinanceStore();
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
  const [moneyTips, setMoneyTips] = useState<string[]>([]);

  const handleEdit = (t: Transaction) => console.log('Edit:', t);
  const handleDelete = (id: string) => {
    if (window.confirm('Delete this transaction?')) deleteTransaction(id);
  };

  // AI Insights & Suggestions
  useEffect(() => {
    const suggestions: string[] = [];
    const tips: string[] = [];

    // High spending alerts
    categories.forEach(cat => {
      const spent = transactions.filter(t => t.type === 'expense' && t.category === cat)
                                .reduce((sum, t) => sum + t.amount, 0);
      if (spent > 500) suggestions.push(`⚠️ High spending in ${cat}: $${spent.toFixed(2)}`);
    });

    // Recurring transactions
    const freqMap: Record<string, number> = {};
    transactions.forEach(t => { freqMap[t.description] = (freqMap[t.description] || 0) + 1; });
    Object.entries(freqMap).forEach(([desc, count]) => {
      if (count > 3) suggestions.push(`📌 Recurring transaction detected: ${desc} (${count} times)`);
    });

    // Savings suggestion
    const totalExpenses = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    if (totalIncome - totalExpenses < totalIncome * 0.2) {
      suggestions.push(`💰 Consider saving more; your expenses are high relative to income`);
      tips.push("💡 Tip: Automate savings for recurring expenses.");
      tips.push("💡 Tip: Review subscriptions monthly to cut unused services.");
      tips.push("💡 Tip: Try to save at least 10% of your income.");
    }

    // Smart category-specific tips
    categories.forEach(cat => {
      const spent = transactions.filter(t => t.type === 'expense' && t.category === cat)
                                .reduce((sum, t) => sum + t.amount, 0);
      if (spent > 300) tips.push(`💡 Tip: Reduce spending in ${cat} by 10-20% to save more.`);
    });

    setAiSuggestions(suggestions);
    setMoneyTips(tips);
  }, [transactions, categories]);

  return (
    <div className="space-y-6 lg:flex lg:space-x-6 lg:space-y-0">
      <div className="flex-1 space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Transactions</h1>
          <Button asChild className="gradient-primary">
            <Link to="/transactions/add"><Plus /> Add Transaction</Link>
          </Button>
        </div>

        <Card className="glass-card">
          <CardHeader>
            <CardTitle>{transactions.length} Transaction{transactions.length !== 1 ? 's' : ''}</CardTitle>
          </CardHeader>
          <CardContent>
            {transactions.length === 0 ? (
              <div className="text-center py-12">
                <h3 className="text-lg font-semibold mb-2">No transactions yet</h3>
                <p className="text-muted-foreground mb-4">Start by adding your first transaction</p>
                <Button asChild className="gradient-primary">
                  <Link to="/transactions/add"><Plus /> Add Transaction</Link>
                </Button>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Description</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.map(t => (
                    <TransactionRow key={t.id} transaction={t} onEdit={handleEdit} onDelete={handleDelete} />
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      {/* AI Suggestions Panel */}
      <div className="flex-1 space-y-6">
        <Card className="glass-card glow-primary">
          <CardHeader>
            <CardTitle className="flex items-center">
              <TrendingUp className="mr-2 h-5 w-5 text-primary" />
              AI Transaction Insights
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {aiSuggestions.length > 0
              ? aiSuggestions.map((s, idx) => <p key={idx} className="text-sm text-muted-foreground">{s}</p>)
              : <p className="text-sm text-muted-foreground">AI suggestions will appear here based on your transactions.</p>
            }
          </CardContent>
        </Card>

        <Card className="glass-card glow-yellow-400">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Lightbulb className="mr-2 h-5 w-5 text-yellow-400" />
              Money-Saving Tips
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {moneyTips.length > 0
              ? moneyTips.map((tip, idx) => <p key={idx} className="text-sm text-muted-foreground">{tip}</p>)
              : <p className="text-sm text-muted-foreground">Tips will appear based on your spending habits.</p>
            }
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
