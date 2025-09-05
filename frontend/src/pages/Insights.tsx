import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useFinanceStore } from "@/store/financeStore";
import { Bar, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { DollarSign, Lightbulb, Target } from "lucide-react";

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

export const Insights = () => {
  const { transactions, categories } = useFinanceStore();

  const categorySummary = useMemo(() => {
    const summary: Record<string, { income: number; expense: number }> = {};
    transactions.forEach((t) => {
      if (!summary[t.category]) summary[t.category] = { income: 0, expense: 0 };
      if (t.type === "income") summary[t.category].income += t.amount;
      if (t.type === "expense") summary[t.category].expense += t.amount;
    });
    return summary;
  }, [transactions]);

  const totalIncome = useMemo(
    () => transactions.filter(t => t.type === "income").reduce((sum, t) => sum + t.amount, 0),
    [transactions]
  );
  const totalExpense = useMemo(
    () => transactions.filter(t => t.type === "expense").reduce((sum, t) => sum + t.amount, 0),
    [transactions]
  );

  const totalChartData = {
    labels: ["Income", "Expense"],
    datasets: [
      {
        data: [totalIncome, totalExpense],
        backgroundColor: ["rgba(16, 185, 129,0.6)", "rgba(239,68,68,0.6)"],
        borderWidth: 2,
        borderColor: ["rgba(16, 185, 129,1)", "rgba(239,68,68,1)"],
      },
    ],
  };

  const incomeCategories = Object.entries(categorySummary)
    .filter(([_, v]) => v.income > 0)
    .map(([cat, v]) => ({ cat, amount: v.income }));

  const expenseCategories = Object.entries(categorySummary)
    .filter(([_, v]) => v.expense > 0)
    .map(([cat, v]) => ({ cat, amount: v.expense }));

  // AI Insights & Tips
  const insights = useMemo(() => {
    const ins: string[] = [];

    if (totalIncome === 0) ins.push("💸 No income recorded. Add income transactions to get better insights.");

    if (totalExpense > totalIncome * 0.7)
      ins.push("⚠️ Spending >70% of income. Consider reducing expenses.");
    else if (totalExpense > totalIncome * 0.5)
      ins.push("💡 Your spending is moderate. Track categories carefully.");
    else
      ins.push("✅ Spending under control. Keep it up!");

    // Category-based insights
    expenseCategories.forEach(e => {
      if (e.amount > totalIncome * 0.2) {
        ins.push(`⚠️ High spending in ${e.cat}: $${e.amount}. Try setting a budget or limit.`);
      } else {
        ins.push(`💡 ${e.cat} expenses are reasonable: $${e.amount}.`);
      }
    });

    incomeCategories.forEach(i => {
      ins.push(`💰 Income from ${i.cat}: $${i.amount}.`);
    });

    // Money-saving tips
    if (transactions.length > 0) {
      ins.push("💡 Tip: Automate savings for recurring expenses to avoid overspending.");
      ins.push("💡 Tip: Review subscriptions monthly to identify unused services.");
      ins.push("💡 Tip: Set aside at least 10% of income as emergency savings.");
      ins.push("💡 Tip: Try reducing discretionary spending by $50-$100 this month.");
    }

    if (transactions.length === 0) ins.push("📌 Add transactions to unlock AI insights and savings tips.");
    return ins;
  }, [totalIncome, totalExpense, expenseCategories, incomeCategories, transactions]);

  return (
    <div className="space-y-6">
      {/* Total Overview */}
      {transactions.length > 0 && (
        <Card className="glass-card">
          <CardHeader>
            <CardTitle>Total Overview</CardTitle>
          </CardHeader>
          <CardContent className="flex justify-center items-center" style={{ height: "250px" }}>
            <Doughnut
              data={totalChartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { position: "bottom", labels: { font: { size: 14 }, color: "#ffffff" } },
                },
              }}
            />
          </CardContent>
        </Card>
      )}

      {/* Mini Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {incomeCategories.length > 0 && (
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Income Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <Bar
                data={{
                  labels: incomeCategories.map(i => i.cat),
                  datasets: [{ label: "Income", data: incomeCategories.map(i => i.amount), backgroundColor: "rgba(16,185,129,0.7)", borderRadius: 4 }],
                }}
                options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }}
                height={200}
              />
            </CardContent>
          </Card>
        )}
        {expenseCategories.length > 0 && (
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Expense Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <Bar
                data={{
                  labels: expenseCategories.map(e => e.cat),
                  datasets: [{ label: "Expense", data: expenseCategories.map(e => e.amount), backgroundColor: "rgba(239,68,68,0.7)", borderRadius: 4 }],
                }}
                options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }}
                height={200}
              />
            </CardContent>
          </Card>
        )}
      </div>

      {/* AI Insights & Money-Saving Tips */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {insights.map((ins, idx) => (
          <Card key={idx} className="glass-card glow-primary">
            <CardHeader>
              <CardTitle className="flex items-center">
                {ins.includes("Tip") ? <Lightbulb className="mr-2 h-5 w-5 text-yellow-400" /> : <DollarSign className="mr-2 h-5 w-5 text-primary" />}
                AI Insight
                <Badge variant="secondary" className="ml-2">{transactions.length === 0 ? "Start" : "New"}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm">{ins}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
