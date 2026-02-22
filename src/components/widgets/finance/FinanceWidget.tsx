'use client';

import { useState, useMemo } from 'react';
import { useFinanceStore } from '@/stores/useFinanceStore';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { EXPENSE_CATEGORIES } from '@/lib/constants';
import { downloadCSV } from '@/lib/export';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const CHART_COLORS = ['#ef4444', '#f97316', '#3b82f6', '#8b5cf6', '#22c55e'];

export default function FinanceWidget() {
  const { transactions, config, addTransaction, deleteTransaction, updateConfig } = useFinanceStore();
  const [formOpen, setFormOpen] = useState(false);
  const [configOpen, setConfigOpen] = useState(false);
  const [form, setForm] = useState({
    type: 'expense' as 'income' | 'expense',
    amount: '',
    category: EXPENSE_CATEGORIES[0] as string,
    description: '',
    date: new Date().toISOString().split('T')[0],
  });

  // Current month calculations
  const now = new Date();
  const monthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const monthlyTransactions = transactions.filter((t) => t.date.startsWith(monthStr));
  const totalSpent = monthlyTransactions.filter((t) => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  const totalIncome = monthlyTransactions.filter((t) => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const budget = config.monthlyIncome - config.fixedExpenses;
  const remaining = budget - totalSpent;
  const savingsProgress = config.savingsGoal > 0 ? Math.min(100, ((config.monthlyIncome - totalSpent) / config.savingsGoal) * 100) : 0;

  // Chart data by category
  const chartData = useMemo(() => {
    return EXPENSE_CATEGORIES.map((cat) => ({
      name: cat,
      amount: monthlyTransactions
        .filter((t) => t.type === 'expense' && t.category === cat)
        .reduce((sum, t) => sum + t.amount, 0),
    })).filter((d) => d.amount > 0);
  }, [monthlyTransactions]);

  const handleAdd = () => {
    if (!form.amount || parseFloat(form.amount) <= 0) return;
    addTransaction({
      type: form.type,
      amount: parseFloat(form.amount),
      category: form.category,
      description: form.description,
      date: form.date,
    });
    setFormOpen(false);
    setForm({ type: 'expense', amount: '', category: EXPENSE_CATEGORIES[0], description: '', date: new Date().toISOString().split('T')[0] });
  };

  const handleExportCSV = () => {
    const headers = ['Date', 'Type', 'Category', 'Amount', 'Description'];
    const rows = transactions.map((t) => [t.date, t.type, t.category, t.amount.toString(), t.description]);
    downloadCSV(headers, rows, 'life-os-finance.csv');
  };

  return (
    <div className="flex h-full flex-col gap-3">
      {/* Summary */}
      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-lg bg-surface-hover p-2 text-center">
          <p className="text-[10px] text-text-muted">Spent</p>
          <p className="text-sm font-semibold text-danger">${totalSpent.toFixed(0)}</p>
        </div>
        <div className="rounded-lg bg-surface-hover p-2 text-center">
          <p className="text-[10px] text-text-muted">Remaining</p>
          <p className={`text-sm font-semibold ${remaining >= 0 ? 'text-success' : 'text-danger'}`}>${remaining.toFixed(0)}</p>
        </div>
        <div className="rounded-lg bg-surface-hover p-2 text-center">
          <p className="text-[10px] text-text-muted">Savings</p>
          <p className="text-sm font-semibold text-accent">{savingsProgress.toFixed(0)}%</p>
        </div>
      </div>

      {/* Savings progress bar */}
      {config.savingsGoal > 0 && (
        <div className="h-1.5 overflow-hidden rounded-full bg-surface-hover">
          <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${savingsProgress}%` }} />
        </div>
      )}

      {/* Chart */}
      {chartData.length > 0 && (
        <div className="h-28">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'var(--color-text-muted)' }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip
                contentStyle={{
                  background: 'var(--color-surface-raised)',
                  border: '1px solid var(--color-border)',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
                labelStyle={{ color: 'var(--color-text-primary)' }}
              />
              <Bar dataKey="amount" radius={[4, 4, 0, 0]}>
                {chartData.map((_, i) => (
                  <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-1 mt-auto">
        <Button size="sm" onClick={() => setFormOpen(true)} className="flex-1">+ Transaction</Button>
        <Button size="sm" variant="ghost" onClick={() => setConfigOpen(true)}>Setup</Button>
        <Button size="sm" variant="ghost" onClick={handleExportCSV}>CSV</Button>
      </div>

      {/* Transaction Modal */}
      <Modal open={formOpen} onClose={() => setFormOpen(false)} title="Add Transaction">
        <div className="space-y-3">
          <div className="flex gap-2">
            {(['expense', 'income'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setForm({ ...form, type: t })}
                className={`flex-1 rounded-lg py-1.5 text-xs capitalize ${
                  form.type === t ? (t === 'expense' ? 'bg-danger/20 text-danger' : 'bg-success/20 text-success') : 'text-text-muted hover:bg-surface-hover'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <Input label="Amount" type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} placeholder="0.00" />
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-text-secondary">Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="rounded-lg border border-border bg-surface px-3 py-1.5 text-sm text-text-primary"
            >
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <Input label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Lunch" />
          <Input label="Date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          <Button onClick={handleAdd} className="w-full">Add</Button>
        </div>
      </Modal>

      {/* Config Modal */}
      <Modal open={configOpen} onClose={() => setConfigOpen(false)} title="Finance Setup">
        <div className="space-y-3">
          <Input label="Monthly Income" type="number" value={config.monthlyIncome.toString()} onChange={(e) => updateConfig({ monthlyIncome: parseFloat(e.target.value) || 0 })} />
          <Input label="Fixed Expenses" type="number" value={config.fixedExpenses.toString()} onChange={(e) => updateConfig({ fixedExpenses: parseFloat(e.target.value) || 0 })} />
          <Input label="Savings Goal" type="number" value={config.savingsGoal.toString()} onChange={(e) => updateConfig({ savingsGoal: parseFloat(e.target.value) || 0 })} />
          <Button onClick={() => setConfigOpen(false)} className="w-full">Done</Button>
        </div>
      </Modal>
    </div>
  );
}
