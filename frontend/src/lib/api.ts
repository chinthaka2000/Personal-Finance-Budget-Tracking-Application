const API_BASE_URL = 'http://localhost:8000/api';

export const fetchWithAuth = async (endpoint: string, options: RequestInit = {}) => {
  const token = localStorage.getItem('access_token');
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    // Handle token refresh logic here in a real scenario
    console.error("Unauthorized! Redirecting to login...");
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
  }

  return response;
};

export const login = async (email: string, password: string) => {
  const response = await fetch(`${API_BASE_URL}/auth/login/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    throw new Error('Invalid credentials');
  }

  const data = await response.json();
  localStorage.setItem('access_token', data.access);
  localStorage.setItem('refresh_token', data.refresh);
  return data;
};

export const register = async (name: string, email: string, password: string) => {
  const response = await fetch(`${API_BASE_URL}/auth/register/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ name, email, password }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || 'Registration failed. Please check your inputs.');
  }

  return await response.json();
};

export const getCategories = async () => {
  const response = await fetchWithAuth('/categories/');
  if (!response.ok) throw new Error('Failed to fetch categories');
  return await response.json();
};

export const createCategory = async (name: string, type: 'INCOME' | 'EXPENSE') => {
  const response = await fetchWithAuth('/categories/', {
    method: 'POST',
    body: JSON.stringify({ name, type }),
  });
  if (!response.ok) throw new Error('Failed to create category');
  return await response.json();
};

export const updateCategory = async (id: number, data: { name?: string, type?: 'INCOME' | 'EXPENSE' }) => {
  const response = await fetchWithAuth(`/categories/${id}/`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error('Failed to update category');
  return await response.json();
};

export const deleteCategory = async (id: number) => {
  const response = await fetchWithAuth(`/categories/${id}/`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete category');
  return true;
};

export const getTransactions = async () => {
  const response = await fetchWithAuth('/transactions/');
  if (!response.ok) throw new Error('Failed to fetch transactions');
  return await response.json();
};

export const createTransaction = async (data: {
  title: string;
  amount: string;
  type: 'INCOME' | 'EXPENSE';
  category: number;
  date: string;
  note?: string;
}) => {
  const response = await fetchWithAuth('/transactions/', {
    method: 'POST',
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error('Failed to create transaction');
  return await response.json();
};

export const updateTransaction = async (id: number, data: {
  title?: string;
  amount?: string;
  type?: 'INCOME' | 'EXPENSE';
  category?: number;
  date?: string;
  note?: string;
}) => {
  const response = await fetchWithAuth(`/transactions/${id}/`, {
    method: 'PATCH', // Using PATCH for partial updates
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error('Failed to update transaction');
  return await response.json();
};

export const deleteTransaction = async (id: number) => {
  const response = await fetchWithAuth(`/transactions/${id}/`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete transaction');
  return true;
};

export const getDashboardSummary = async () => {
  const response = await fetchWithAuth('/dashboard/summary/');
  if (!response.ok) throw new Error('Failed to fetch dashboard summary');
  return await response.json();
};

export const getProfile = async () => {
  const response = await fetchWithAuth('/auth/profile/');
  if (!response.ok) throw new Error('Failed to fetch profile');
  return await response.json();
};

export const getBudgets = async () => {
  const response = await fetchWithAuth('/budgets/');
  if (!response.ok) throw new Error('Failed to fetch budgets');
  return await response.json();
};

export const createBudget = async (category: number, amount: string) => {
  const response = await fetchWithAuth('/budgets/', {
    method: 'POST',
    body: JSON.stringify({ category, amount, period: 'MONTHLY' }),
  });
  if (!response.ok) throw new Error('Failed to create budget');
  return await response.json();
};

export const updateBudget = async (id: number, data: { category?: number, amount?: string }) => {
  const response = await fetchWithAuth(`/budgets/${id}/`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error('Failed to update budget');
  return await response.json();
};

export const deleteBudget = async (id: number) => {
  const response = await fetchWithAuth(`/budgets/${id}/`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete budget');
  return true;
};

export const logout = () => {
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
  if (typeof window !== 'undefined') {
    window.location.href = '/login';
  }
};
