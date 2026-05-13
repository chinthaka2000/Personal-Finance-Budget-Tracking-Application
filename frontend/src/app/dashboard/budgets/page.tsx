"use client";

import { useEffect, useState } from "react";
import { getBudgets, createBudget, updateBudget, deleteBudget, getCategories } from "@/lib/api";
import Link from "next/link";

interface Budget {
  id: number;
  category: number;
  category_name?: string; // Optional depending on serializer
  amount: string;
  period: string;
}

interface Category {
  id: number;
  name: string;
  type: 'INCOME' | 'EXPENSE';
}

export default function BudgetsPage() {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [amount, setAmount] = useState("");
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [budgetData, catData] = await Promise.all([
        getBudgets(),
        getCategories()
      ]);
      setBudgets(budgetData);
      
      // Filter categories to only show expenses (usually people set budgets for expenses)
      const expenseCats = catData.filter((c: Category) => c.type === 'EXPENSE');
      setCategories(expenseCats);
      
      if (expenseCats.length > 0 && !editingBudget) {
        setSelectedCategory(expenseCats[0].id.toString());
      }
    } catch (err) {
      console.error("Failed to load data", err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    
    if (!selectedCategory) {
      setError("Please select a category. Create one first if needed.");
      return;
    }

    setIsLoading(true);

    try {
      if (editingBudget) {
        await updateBudget(editingBudget.id, { category: parseInt(selectedCategory), amount });
        setEditingBudget(null);
      } else {
        await createBudget(parseInt(selectedCategory), amount);
      }
      setAmount("");
      loadData(); // Reload list
    } catch (err: any) {
      setError(err.message || "Failed to save budget");
    } finally {
      setIsLoading(false);
    }
  };

  const startEdit = (budget: Budget) => {
    setEditingBudget(budget);
    setSelectedCategory(budget.category.toString());
    setAmount(budget.amount);
  };

  const cancelEdit = () => {
    setEditingBudget(null);
    setAmount("");
    if (categories.length > 0) {
      setSelectedCategory(categories[0].id.toString());
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this budget?")) return;
    
    try {
      await deleteBudget(id);
      loadData();
    } catch (err: any) {
      alert(err.message || "Failed to delete budget");
    }
  };

  return (
    <div>
      <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '2rem' }}>
        Manage Budgets
      </h1>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
        {/* Set Budget Form */}
        <div className="glass-panel" style={{ padding: '2rem', height: 'fit-content' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem' }}>
            {editingBudget ? "Edit Budget" : "Set a Budget"}
          </h2>

          {error && (
            <div className="error-message" style={{ marginBottom: '1rem' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="cat-select">Category</label>
              {categories.length === 0 ? (
                <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                  No expense categories found. <Link href="/dashboard/categories" style={{ color: 'var(--accent-primary)' }}>Create one</Link>
                </div>
              ) : (
                <select
                  id="cat-select"
                  className="form-input"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  required
                  style={{ background: 'rgba(15, 23, 42, 0.5)', color: 'var(--text-primary)' }}
                  disabled={!!editingBudget} // Disable category change on edit to avoid duplicate budgets for same category
                >
                  {categories.map(c => (
                    <option key={c.id} value={c.id} style={{ background: 'var(--bg-surface)' }}>
                      {c.name}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="amount">Monthly Limit</label>
              <input
                id="amount"
                type="number"
                step="0.01"
                className="form-input"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
              <button 
                type="submit" 
                className="primary-btn" 
                style={{ flex: 1 }}
                disabled={isLoading || categories.length === 0}
              >
                {isLoading ? "Saving..." : (editingBudget ? "Update" : "Set Budget")}
              </button>
              
              {editingBudget && (
                <button 
                  type="button" 
                  className="secondary-btn"
                  onClick={cancelEdit}
                  style={{ flex: 1, background: 'rgba(255,255,255,0.1)', color: 'var(--text-primary)' }}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Budgets List */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem' }}>
            Active Budgets
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {budgets.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)' }}>No budgets set yet.</p>
            ) : (
              budgets.map((budget) => (
                <div 
                  key={budget.id} 
                  style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    padding: '1rem',
                    background: 'rgba(255, 255, 255, 0.05)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--glass-border)'
                  }}
                >
                  <div>
                    <span style={{ fontWeight: 500 }}>{budget.category_name || "Category"}</span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginLeft: '0.5rem' }}>
                      ({budget.period})
                    </span>
                    <div style={{ fontWeight: 600, color: 'var(--accent-primary)', marginTop: '0.25rem' }}>
                      LKR {parseFloat(budget.amount).toFixed(2)}
                    </div>
                  </div>
                  
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button 
                      onClick={() => startEdit(budget)}
                      style={{ background: 'none', border: 'none', color: 'var(--accent-primary)', cursor: 'pointer', fontWeight: 500 }}
                    >
                      Edit
                    </button>
                    <button 
                      onClick={() => handleDelete(budget.id)}
                      style={{ background: 'none', border: 'none', color: 'var(--accent-danger)', cursor: 'pointer', fontWeight: 500 }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
