import { create } from 'zustand';

export interface Transaction {
  id: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  date: string;
  description: string;
  notes?: string;
}

export interface Budget {
  id: string;
  category: string;
  limit: number;
  spent: number;
  period: 'monthly' | 'weekly' | 'yearly';
}

export interface FinancialSummary {
  totalIncome: number;
  totalExpenses: number;
  currentBalance: number;
  monthlyIncome: number;
  monthlyExpenses: number;
}

interface FinanceState {
  transactions: Transaction[];
  budgets: Budget[];
  summary: FinancialSummary;
  categories: string[];
  isLoading: boolean;
  
  // Actions
  addTransaction: (transaction: Omit<Transaction, 'id'>) => void;
  updateTransaction: (id: string, transaction: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;
  setBudget: (budget: Omit<Budget, 'id' | 'spent'>) => void;
  updateBudget: (id: string, budget: Partial<Budget>) => void;
  deleteBudget: (id: string) => void;
  calculateSummary: () => void;
  setLoading: (loading: boolean) => void;
}

const defaultCategories = [
  'Food & Dining',
  'Transportation',
  'Shopping',
  'Entertainment',
  'Bills & Utilities',
  'Healthcare',
  'Education',
  'Travel',
  'Income',
  'Investment',
  'Other'
];

const mockTransactions: Transaction[] = [
  {
    id: '1',
    amount: 3500,
    type: 'income',
    category: 'Income',
    date: '2024-01-15',
    description: 'Salary',
    notes: 'Monthly salary payment'
  },
  {
    id: '2',
    amount: 45.50,
    type: 'expense',
    category: 'Food & Dining',
    date: '2024-01-14',
    description: 'Lunch at restaurant',
  },
  {
    id: '3',
    amount: 120,
    type: 'expense',
    category: 'Bills & Utilities',
    date: '2024-01-13',
    description: 'Electricity bill',
  },
  {
    id: '4',
    amount: 80,
    type: 'expense',
    category: 'Transportation',
    date: '2024-01-12',
    description: 'Gas station',
  }
];

export const useFinanceStore = create<FinanceState>((set, get) => ({
  transactions: mockTransactions,
  budgets: [],
  summary: {
    totalIncome: 0,
    totalExpenses: 0,
    currentBalance: 0,
    monthlyIncome: 0,
    monthlyExpenses: 0,
  },
  categories: defaultCategories,
  isLoading: false,
  
  addTransaction: (transaction) => {
    const newTransaction: Transaction = {
      ...transaction,
      id: Math.random().toString(36).substr(2, 9),
    };
    
    set((state) => ({
      transactions: [newTransaction, ...state.transactions]
    }));
    
    get().calculateSummary();
  },
  
  updateTransaction: (id, updates) => {
    set((state) => ({
      transactions: state.transactions.map(t => 
        t.id === id ? { ...t, ...updates } : t
      )
    }));
    
    get().calculateSummary();
  },
  
  deleteTransaction: (id) => {
    set((state) => ({
      transactions: state.transactions.filter(t => t.id !== id)
    }));
    
    get().calculateSummary();
  },
  
  setBudget: (budget) => {
    const newBudget: Budget = {
      ...budget,
      id: Math.random().toString(36).substr(2, 9),
      spent: 0,
    };
    
    set((state) => ({
      budgets: [...state.budgets, newBudget]
    }));
  },
  
  updateBudget: (id, updates) => {
    set((state) => ({
      budgets: state.budgets.map(b => 
        b.id === id ? { ...b, ...updates } : b
      )
    }));
  },
  
  deleteBudget: (id) => {
    set((state) => ({
      budgets: state.budgets.filter(b => b.id !== id)
    }));
  },
  
  calculateSummary: () => {
    const { transactions } = get();
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    const totalIncome = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
      
    const totalExpenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const monthlyTransactions = transactions.filter(t => {
      const transactionDate = new Date(t.date);
      return transactionDate.getMonth() === currentMonth && 
             transactionDate.getFullYear() === currentYear;
    });
    
    const monthlyIncome = monthlyTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
      
    const monthlyExpenses = monthlyTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    
    set({
      summary: {
        totalIncome,
        totalExpenses,
        currentBalance: totalIncome - totalExpenses,
        monthlyIncome,
        monthlyExpenses,
      }
    });
  },
  
  setLoading: (loading) => set({ isLoading: loading }),
}));

// Initialize summary calculation
useFinanceStore.getState().calculateSummary();