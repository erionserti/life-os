export interface Transaction {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  description: string;
  date: string;
}

export interface FinanceConfig {
  monthlyIncome: number;
  fixedExpenses: number;
  savingsGoal: number;
}
