"use client";

import { useEffect, useState } from "react";
import { getTransactions, createTransaction, getCategories, updateTransaction, deleteTransaction } from "@/lib/api";
import Link from "next/link";
import "./transactions.css";

interface Transaction {
  id: number;
  title: string;
  amount: string;
  type: 'INCOME' | 'EXPENSE';
  date: string;
  category_name?: string; // Optional depending on serializer
  category?: number;
  note?: string;
}

interface Category {
  id: number;
  name: string;
  type: 'INCOME' | 'EXPENSE';
}

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  
  // Form state
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState<'INCOME' | 'EXPENSE'>('EXPENSE');
  const [category, setCategory] = useState<string>("");
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [note, setNote] = useState("");
  
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [transData, catData] = await Promise.all([
        getTransactions(),
        getCategories()
      ]);
      setTransactions(transData);
      setCategories(catData);
      
      // Set default category if available and not editing
      if (!editingTransaction) {
        const filteredCats = catData.filter((c: Category) => c.type === type);
        if (filteredCats.length > 0) {
          setCategory(filteredCats[0].id.toString());
        }
      }
    } catch (err) {
      console.error("Failed to load data", err);
    }
  };

  // Update category selection when type changes (only if not editing)
  useEffect(() => {
    if (!editingTransaction) {
      const filteredCats = categories.filter(c => c.type === type);
      if (filteredCats.length > 0) {
        setCategory(filteredCats[0].id.toString());
      } else {
        setCategory("");
      }
    }
  }, [type, categories, editingTransaction]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    
    if (!category) {
      setError("Please select a category. Create one first if needed.");
      return;
    }

    setIsLoading(true);

    try {
      if (editingTransaction) {
        await updateTransaction(editingTransaction.id, {
          title,
          amount,
          type,
          category: parseInt(category),
          date,
          note
        });
        setEditingTransaction(null);
      } else {
        await createTransaction({
          title,
          amount,
          type,
          category: parseInt(category),
          date,
          note
        });
      }
      
      // Reset form
      setTitle("");
      setAmount("");
      setNote("");
      setDate(new Date().toISOString().split('T')[0]);
      
      loadData(); // Reload list
    } catch (err: any) {
      setError(err.message || "Failed to save transaction");
    } finally {
      setIsLoading(false);
    }
  };

  const startEdit = (tx: Transaction) => {
    setEditingTransaction(tx);
    setTitle(tx.title);
    setAmount(tx.amount);
    setType(tx.type);
    setCategory(tx.category?.toString() || "");
    setDate(tx.date);
    setNote(tx.note || "");
    // Scroll to top to see the form
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingTransaction(null);
    setTitle("");
    setAmount("");
    setType('EXPENSE');
    setNote("");
    setDate(new Date().toISOString().split('T')[0]);
    // Reset category to default for EXPENSE
    const filteredCats = categories.filter(c => c.type === 'EXPENSE');
    if (filteredCats.length > 0) {
      setCategory(filteredCats[0].id.toString());
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this transaction?")) return;
    
    try {
      await deleteTransaction(id);
      loadData();
    } catch (err: any) {
      alert(err.message || "Failed to delete transaction");
    }
  };

  return (
    <div className="transactions-container">
      <h1 style={{ fontSize: '2rem', fontWeight: 700 }}>
        Transactions
      </h1>

      {/* Add/Edit Transaction Form */}
      <div className="glass-panel" style={{ padding: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem' }}>
          {editingTransaction ? "Edit Transaction" : "Add New Transaction"}
        </h2>

        {error && (
          <div className="error-message" style={{ marginBottom: '1rem' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="transaction-form">
          <div className="form-group">
            <label className="form-label" htmlFor="title">Title</label>
            <input
              id="title"
              type="text"
              className="form-input"
              placeholder="e.g., Grocery Shopping"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="amount">Amount</label>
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

          <div className="form-group">
            <label className="form-label" htmlFor="type">Type</label>
            <select
              id="type"
              className="form-input"
              value={type}
              onChange={(e) => setType(e.target.value as 'INCOME' | 'EXPENSE')}
              required
              style={{ background: 'rgba(15, 23, 42, 0.5)', color: 'var(--text-primary)' }}
              disabled={!!editingTransaction} // Disable type change on edit to avoid category mismatch
            >
              <option value="EXPENSE" style={{ background: 'var(--bg-surface)' }}>Expense</option>
              <option value="INCOME" style={{ background: 'var(--bg-surface)' }}>Income</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="category">Category</label>
            {categories.length === 0 ? (
              <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                No categories found. <Link href="/dashboard/categories" style={{ color: 'var(--accent-primary)' }}>Create one</Link>
              </div>
            ) : (
              <select
                id="category"
                className="form-input"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
                style={{ background: 'rgba(15, 23, 42, 0.5)', color: 'var(--text-primary)' }}
              >
                {categories
                  .filter(c => c.type === type)
                  .map(c => (
                    <option key={c.id} value={c.id} style={{ background: 'var(--bg-surface)' }}>
                      {c.name}
                    </option>
                  ))
                }
              </select>
            )}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="date">Date</label>
            <input
              id="date"
              type="date"
              className="form-input"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end' }}>
            <button 
              type="submit" 
              className="primary-btn"
              disabled={isLoading || categories.length === 0}
              style={{ flex: 1 }}
            >
              {isLoading ? "Saving..." : (editingTransaction ? "Update" : "Add")}
            </button>
            
            {editingTransaction && (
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

      {/* Transactions Table */}
      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Description</th>
              <th>Category</th>
              <th>Type</th>
              <th>Amount</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {transactions.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
                  No transactions found. Add your first transaction above.
                </td>
              </tr>
            ) : (
              transactions.map((tx) => (
                <tr key={tx.id}>
                  <td>{tx.date}</td>
                  <td style={{ fontWeight: 500 }}>{tx.title}</td>
                  <td>{tx.category_name || "N/A"}</td>
                  <td>
                    <span className={`status-badge ${tx.type === 'INCOME' ? 'status-income' : 'status-expense'}`}>
                      {tx.type}
                    </span>
                  </td>
                  <td className={`amount-col ${tx.type === 'INCOME' ? 'amount-positive' : 'amount-negative'}`}>
                    {tx.type === 'INCOME' ? '+' : '-'}LKR {parseFloat(tx.amount).toFixed(2)}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button 
                        onClick={() => startEdit(tx)}
                        style={{ background: 'none', border: 'none', color: 'var(--accent-primary)', cursor: 'pointer', fontWeight: 500 }}
                      >
                        Edit
                      </button>
                      <button 
                        onClick={() => handleDelete(tx.id)}
                        style={{ background: 'none', border: 'none', color: 'var(--accent-danger)', cursor: 'pointer', fontWeight: 500 }}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
