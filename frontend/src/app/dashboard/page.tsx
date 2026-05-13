"use client";

import { useEffect, useState } from "react";
import { getDashboardSummary } from "@/lib/api";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface SummaryData {
  total_income: number;
  total_expense: number;
  current_balance: number;
}

interface BudgetUsage {
  category_name: string;
  budget_amount: number;
  spent: number;
  remaining: number;
  progress: number;
}

interface ExpenseByCategory {
  name: string;
  value: number;
}

interface Transaction {
  id: number;
  title: string;
  amount: string;
  type: 'INCOME' | 'EXPENSE';
  date: string;
  category_detail?: { name: string };
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#AF19FF'];

export default function DashboardPage() {
  const [summary, setSummary] = useState<SummaryData>({
    total_income: 0,
    total_expense: 0,
    current_balance: 0
  });
  const [budgetUsage, setBudgetUsage] = useState<BudgetUsage[]>([]);
  const [expenseByCategory, setExpenseByCategory] = useState<ExpenseByCategory[]>([]);
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadDashboardData() {
      try {
        const data = await getDashboardSummary();
        setSummary(data.summary);
        setBudgetUsage(data.budget_usage);
        setExpenseByCategory(data.expense_by_category);
        setRecentTransactions(data.recent_transactions || []);
      } catch (err) {
        console.error("Failed to load dashboard summary", err);
      } finally {
        setIsLoading(false);
      }
    }

    loadDashboardData();
  }, []);

  if (isLoading) {
    return <div className="loading-overlay">Loading Dashboard...</div>;
  }

  return (
    <div>
      <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '2rem' }}>
        Dashboard
      </h1>

      {/* Summary Cards */}
      <div className="summary-grid">
        <div className="summary-card">
          <div className="card-title">Current Balance</div>
          <div className={`card-amount ${summary.current_balance >= 0 ? 'amount-positive' : 'amount-negative'}`}>
            LKR {summary.current_balance.toFixed(2)}
          </div>
        </div>
        
        <div className="summary-card">
          <div className="card-title">Total Income</div>
          <div className="card-amount amount-positive">
            +LKR {summary.total_income.toFixed(2)}
          </div>
        </div>

        <div className="summary-card">
          <div className="card-title">Total Expenses</div>
          <div className="card-amount amount-negative">
            -LKR {summary.total_expense.toFixed(2)}
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem', marginTop: '2rem' }}>
        {/* Expenses by Category Chart */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem' }}>
            Expenses by Category
          </h2>
          {expenseByCategory.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)' }}>No expenses recorded yet.</p>
          ) : (
            <div style={{ width: '100%', height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={expenseByCategory} layout="vertical" margin={{ left: 20, right: 20 }}>
                  <XAxis type="number" stroke="var(--text-secondary)" />
                  <YAxis dataKey="name" type="category" stroke="var(--text-secondary)" width={100} />
                  <Tooltip 
                    contentStyle={{ 
                      background: 'var(--bg-surface)', 
                      border: '1px solid var(--glass-border)',
                      borderRadius: 'var(--radius-md)'
                    }}
                    labelStyle={{ color: 'var(--text-primary)' }}
                  />
                  <Bar dataKey="value" fill="#8884d8" radius={[0, 4, 4, 0]}>
                    {expenseByCategory.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Budget Usage */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem' }}>
            Budget Usage
          </h2>
          {budgetUsage.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)' }}>No budgets set or transactions recorded for this month.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {budgetUsage.map((budget, index) => (
                <div key={index}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span style={{ fontWeight: 500 }}>{budget.category_name}</span>
                    <span style={{ color: 'var(--text-secondary)' }}>
                      LKR {budget.spent.toFixed(2)} / LKR {budget.budget_amount.toFixed(2)}
                    </span>
                  </div>
                  <div style={{ width: '100%', background: 'rgba(255,255,255,0.05)', borderRadius: '10px', height: '10px', border: '1px solid var(--glass-border)' }}>
                    <div 
                      style={{ 
                        width: `${Math.min(budget.progress, 100)}%`, 
                        background: budget.progress > 90 ? 'var(--accent-danger)' : 'var(--accent-success)', 
                        height: '100%', 
                        borderRadius: '10px',
                        transition: 'width 0.3s ease'
                      }} 
                    />
                  </div>
                  <div style={{ textAlign: 'right', fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                    {budget.progress.toFixed(1)}% used
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="glass-panel" style={{ padding: '2rem', marginTop: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem' }}>
          Recent Transactions
        </h2>
        {recentTransactions.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)' }}>No transactions recorded yet.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr>
                  <th style={{ padding: '0.75rem 1rem', borderBottom: '1px solid var(--glass-border)', color: 'var(--text-secondary)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Date</th>
                  <th style={{ padding: '0.75rem 1rem', borderBottom: '1px solid var(--glass-border)', color: 'var(--text-secondary)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Title</th>
                  <th style={{ padding: '0.75rem 1rem', borderBottom: '1px solid var(--glass-border)', color: 'var(--text-secondary)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Category</th>
                  <th style={{ padding: '0.75rem 1rem', borderBottom: '1px solid var(--glass-border)', color: 'var(--text-secondary)', fontSize: '0.75rem', textTransform: 'uppercase', textAlign: 'right' }}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {recentTransactions.map((tx) => (
                  <tr key={tx.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '0.75rem 1rem', fontSize: '0.875rem' }}>{tx.date}</td>
                    <td style={{ padding: '0.75rem 1rem', fontSize: '0.875rem', fontWeight: 500 }}>{tx.title}</td>
                    <td style={{ padding: '0.75rem 1rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{tx.category_detail?.name || "N/A"}</td>
                    <td style={{ padding: '0.75rem 1rem', fontSize: '0.875rem', fontWeight: 600, textAlign: 'right', color: tx.type === 'INCOME' ? 'var(--accent-success)' : 'var(--accent-danger)' }}>
                      {tx.type === 'INCOME' ? '+' : '-'}LKR {parseFloat(tx.amount).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
