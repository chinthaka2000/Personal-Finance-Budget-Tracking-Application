"use client";

import { useEffect, useState } from "react";
import { getCategories, createCategory, updateCategory, deleteCategory } from "@/lib/api";

interface Category {
  id: number;
  name: string;
  type: 'INCOME' | 'EXPENSE';
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [type, setType] = useState<'INCOME' | 'EXPENSE'>('EXPENSE');
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const data = await getCategories();
      setCategories(data);
    } catch (err) {
      console.error("Failed to load categories", err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      if (editingCategory) {
        await updateCategory(editingCategory.id, { name, type });
        setEditingCategory(null);
      } else {
        await createCategory(name, type);
      }
      setName("");
      setType('EXPENSE');
      loadCategories(); // Reload the list
    } catch (err: any) {
      setError(err.message || "Failed to save category");
    } finally {
      setIsLoading(false);
    }
  };

  const startEdit = (cat: Category) => {
    setEditingCategory(cat);
    setName(cat.name);
    setType(cat.type);
  };

  const cancelEdit = () => {
    setEditingCategory(null);
    setName("");
    setType('EXPENSE');
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this category? This may affect transactions using this category.")) return;
    
    try {
      await deleteCategory(id);
      loadCategories();
    } catch (err: any) {
      alert(err.message || "Failed to delete category");
    }
  };

  return (
    <div>
      <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '2rem' }}>
        Manage Categories
      </h1>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
        {/* Add/Edit Category Form */}
        <div className="glass-panel" style={{ padding: '2rem', height: 'fit-content' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem' }}>
            {editingCategory ? "Edit Category" : "Add New Category"}
          </h2>

          {error && (
            <div className="error-message" style={{ marginBottom: '1rem' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="cat-name">Category Name</label>
              <input
                id="cat-name"
                type="text"
                className="form-input"
                placeholder="e.g., Groceries, Salary"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="cat-type">Type</label>
              <select
                id="cat-type"
                className="form-input"
                value={type}
                onChange={(e) => setType(e.target.value as 'INCOME' | 'EXPENSE')}
                required
                style={{ background: 'rgba(15, 23, 42, 0.5)', color: 'var(--text-primary)' }}
                disabled={!!editingCategory} // Disable type change on edit to avoid breaking transactions
              >
                <option value="EXPENSE" style={{ background: 'var(--bg-surface)' }}>Expense</option>
                <option value="INCOME" style={{ background: 'var(--bg-surface)' }}>Income</option>
              </select>
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
              <button 
                type="submit" 
                className="primary-btn" 
                style={{ flex: 1 }}
                disabled={isLoading}
              >
                {isLoading ? "Saving..." : (editingCategory ? "Update" : "Add Category")}
              </button>
              
              {editingCategory && (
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

        {/* Categories List */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem' }}>
            Your Categories
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {categories.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)' }}>No categories created yet.</p>
            ) : (
              categories.map((cat) => (
                <div 
                  key={cat.id} 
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
                    <span style={{ fontWeight: 500, marginRight: '1rem' }}>{cat.name}</span>
                    <span 
                      style={{ 
                        fontSize: '0.8rem', 
                        padding: '0.25rem 0.5rem', 
                        borderRadius: '1rem',
                        fontWeight: 600,
                        background: cat.type === 'INCOME' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                        color: cat.type === 'INCOME' ? 'var(--accent-success)' : 'var(--accent-danger)'
                      }}
                    >
                      {cat.type}
                    </span>
                  </div>
                  
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button 
                      onClick={() => startEdit(cat)}
                      style={{ background: 'none', border: 'none', color: 'var(--accent-primary)', cursor: 'pointer', fontWeight: 500 }}
                    >
                      Edit
                    </button>
                    <button 
                      onClick={() => handleDelete(cat.id)}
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
