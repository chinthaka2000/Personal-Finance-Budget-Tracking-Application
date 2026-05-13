# Personal Finance & Budget Tracking Application

A full-stack web application designed to help users track their income, expenses, and manage budgets with a beautiful glassmorphic UI.

## Features Implemented
- **Dashboard**: Summary cards, Expenses by Category chart, Budget Usage tracking, and Recent Transactions.
- **Transactions**: Full CRUD (Create, Read, Update, Delete) operations.
- **Categories**: Full CRUD operations for custom income/expense categories.
- **Budgets**: Full CRUD operations for monthly limits.
- **Authentication**: JWT-based Login and Registration.

## Tech Stack
- **Backend**: Django REST Framework, PostgreSQL (or SQLite).
- **Frontend**: Next.js 14, Recharts, Vanilla CSS.

---

## Setup Instructions

### Prerequisites
- Python 3.9+
- Node.js 18+
- PostgreSQL (running locally or accessible via network)

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Run migrations:
   ```bash
   python manage.py migrate
   ```

5. Start the development server:
   ```bash
   python manage.py runserver
   ```
   The API will be available at `http://localhost:8000`.

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```
   The application will be available at `http://localhost:3000`.

---

## Database Architecture (ER Diagram)

### Current Implementation (Assignment Requirements)

This diagram represents the current database structure that fulfills the core assignment requirements.

```mermaid
erDiagram
    USER ||--o{ CATEGORY : "creates"
    USER ||--o{ TRANSACTION : "records"
    USER ||--o{ BUDGET : "sets"
    
    CATEGORY ||--o{ TRANSACTION : "categorizes"
    CATEGORY ||--o| BUDGET : "defines limit for"
    
    USER {
        int id PK
        string email
        string name
        string password
    }
    
    CATEGORY {
        int id PK
        int user_id FK
        string name
        string type
        datetime created_at
    }
    
    TRANSACTION {
        int id PK
        int user_id FK
        int category_id FK
        string title
        decimal amount
        string type
        date date
        string note
        datetime created_at
    }
    
    BUDGET {
        int id PK
        int user_id FK
        int category_id FK
        decimal amount
        string period
        datetime created_at
    }
```

### Proposed Advanced Design (System Design Improvements)

This diagram shows how the application can be scaled for a production environment by adding Accounts, Tags, and Audit fields.

```mermaid
erDiagram
    USER ||--o{ ACCOUNT : "owns"
    USER ||--o{ CATEGORY : "creates"
    USER ||--o{ BUDGET : "sets"
    USER ||--o{ TRANSACTION : "records"
    
    ACCOUNT ||--o{ TRANSACTION : "holds"
    
    CATEGORY ||--o{ TRANSACTION : "categorizes"
    CATEGORY ||--o| BUDGET : "defines limit for"
    
    TRANSACTION ||--o{ TRANSACTION_TAG : "has"
    TAG ||--o{ TRANSACTION_TAG : "belongs to"
    
    TRANSACTION ||--o{ ATTACHMENT : "contains"

    USER {
        int id PK
        string email
        string name
        string password
    }
    
    ACCOUNT {
        int id PK
        int user_id FK
        string account_name
        string account_type
        decimal current_balance
        string currency
        datetime created_at
        datetime updated_at
    }
    
    CATEGORY {
        int id PK
        int user_id FK
        string name
        string type
        boolean is_deleted
        datetime created_at
    }
    
    TRANSACTION {
        int id PK
        int user_id FK
        int account_id FK
        int category_id FK
        string title
        decimal amount
        string type
        date date
        string note
        datetime created_at
        datetime updated_at
    }
    
    TAG {
        int id PK
        int user_id FK
        string name
    }
    
    TRANSACTION_TAG {
        int transaction_id FK
        int tag_id FK
    }
    
    BUDGET {
        int id PK
        int user_id FK
        int category_id FK
        decimal amount
        string period
        datetime created_at
    }
    
    ATTACHMENT {
        int id PK
        int transaction_id FK
        string file_path
        string file_type
    }
```

## Testing Credentials
- **Superuser**: `abcd@gmail.com` / `abcd`
