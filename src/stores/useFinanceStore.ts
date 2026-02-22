import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Transaction, FinanceConfig } from '@/types/transaction';
import { generateId } from '@/lib/utils';

interface FinanceState {
  transactions: Transaction[];
  config: FinanceConfig;
  addTransaction: (tx: Omit<Transaction, 'id'>) => void;
  updateTransaction: (id: string, updates: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;
  updateConfig: (updates: Partial<FinanceConfig>) => void;
}

export const useFinanceStore = create<FinanceState>()(
  persist(
    (set) => ({
      transactions: [],
      config: { monthlyIncome: 0, fixedExpenses: 0, savingsGoal: 0 },
      addTransaction: (tx) => set((s) => ({
        transactions: [...s.transactions, { ...tx, id: generateId() }],
      })),
      updateTransaction: (id, updates) => set((s) => ({
        transactions: s.transactions.map(t => t.id === id ? { ...t, ...updates } : t),
      })),
      deleteTransaction: (id) => set((s) => ({
        transactions: s.transactions.filter(t => t.id !== id),
      })),
      updateConfig: (updates) => set((s) => ({
        config: { ...s.config, ...updates },
      })),
    }),
    { name: 'life-os-finance' }
  )
);
