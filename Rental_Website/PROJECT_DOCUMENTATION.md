# Crawl Up - Rental Management System
## Complete Project Documentation

---

# Table of Contents

1. [Project Overview](#1-project-overview)
2. [Technology Stack](#2-technology-stack)
3. [Project Structure](#3-project-structure)
4. [Frontend Architecture](#4-frontend-architecture)
5. [Backend Architecture](#5-backend-architecture)
6. [Database Schema](#6-database-schema)
7. [API Endpoints](#7-api-endpoints)
8. [Authentication Flow](#8-authentication-flow)
9. [Data Flow](#9-data-flow)
10. [How to Run the Project](#10-how-to-run-the-project)

---

# 1. Project Overview

**Crawl Up** is a modern rental property management system designed for property owners to manage their rental properties, tenants, rent payments, and expenses efficiently.

## Key Features

| Feature | Description |
|---------|-------------|
| **Property Management** | Add and manage multiple properties |
| **Floor & Room Management** | Organize rooms by floors |
| **Tenant Management** | Track tenant details, move-in dates, rent amounts |
| **Rent Collection** | Record and track monthly rent payments |
| **Utility Bills** | Manage electricity, water, and other bills |
| **Expense Tracking** | Record property maintenance expenses |
| **Complaint Handling** | Track and resolve tenant complaints |
| **Reports & Analytics** | View financial summaries and occupancy stats |
| **Dual Login System** | Separate portals for owners and tenants |

---

# 2. Technology Stack

## 2.1 Frontend Technologies

| Technology | Version | Purpose |
|------------|---------|---------|
| **React** | 18+ | Building user interface components |
| **Vite** | 5.4 | Fast build tool and development server |
| **React Router DOM** | 6 | Client-side page navigation |
| **Lucide React** | - | Icon library |
| **CSS** | 3 | Styling and animations |
| **Google Fonts** | - | Inter font family |
| **JavaScript** | ES6+ | Programming language |

## 2.2 Backend Technologies

| Technology | Version | Purpose |
|------------|---------|---------|
| **Python** | 3.11+ | Backend programming language |
| **FastAPI** | - | REST API framework |
| **Uvicorn** | - | ASGI server to run FastAPI |
| **SQLModel** | - | ORM (Database models) |
| **PyMySQL** | - | MySQL database connector |
| **Pydantic** | 2 | Data validation |

## 2.3 Authentication Technologies

| Technology | Purpose |
|------------|---------|
| **bcrypt** | Password hashing |
| **python-jose (JWT)** | Token-based authentication |
| **CORS Middleware** | Cross-origin request handling |

## 2.4 Database

| Technology | Purpose |
|------------|---------|
| **MySQL** | Relational database for data storage |

## 2.5 Development Tools

| Tool | Purpose |
|------|---------|
| **npm** | Frontend package manager |
| **pip** | Python package manager |
| **Alembic** | Database migrations |

---

# 3. Project Structure

```
📂 Rental_Website/
│
├── 📂 src/                          ← FRONTEND (React)
│   ├── 📄 main.jsx                  ← Application entry point
│   ├── 📄 App.jsx                   ← Routes definition
│   ├── 📄 index.css                 ← Global styles
│   │
│   ├── 📂 context/                  ← Global State Management
│   │   ├── 📄 AuthContext.jsx       ← Authentication state
│   │   └── 📄 DataContext.jsx       ← Application data state
│   │
│   ├── 📂 services/                 ← API Communication
│   │   └── 📄 api.js                ← All API call functions
│   │
│   ├── 📂 pages/                    ← Page Components (18 files)
│   │   ├── 📄 Dashboard.jsx
│   │   ├── 📄 Tenants.jsx
│   │   ├── 📄 RentPayments.jsx
│   │   └── ... (15 more pages)
│   │
│   └── 📂 components/               ← Reusable Components
│       ├── 📂 UI/                   ← UI Components
│       │   ├── 📄 Button.jsx
│       │   ├── 📄 Modal.jsx
│       │   └── ... (6 more)
│       │
│       └── 📂 Layout/               ← Layout Components
│           ├── 📄 MainLayout.jsx
│           ├── 📄 Sidebar.jsx
│           └── ... (2 more)
│
├── 📂 backend_py/                   ← BACKEND (Python)
│   ├── 📄 main.py                   ← FastAPI application
│   ├── 📄 database.py               ← Database connection
│   ├── 📄 models.py                 ← Database models
│   ├── 📄 auth_utils.py             ← Authentication helpers
│   │
│   └── 📂 routers/                  ← API Route Handlers
│       ├── 📄 auth.py
│       ├── 📄 tenants.py
│       ├── 📄 payments.py
│       └── ... (9 more routers)
│
├── 📂 server/                       ← Database Schema
│   └── 📄 schema.sql
│
├── 📄 index.html                    ← HTML entry point
├── 📄 vite.config.js                ← Vite configuration
└── 📄 package.json                  ← npm dependencies
```

---

# 4. Frontend Architecture

## 4.1 File Types

| Extension | Language | Purpose |
|-----------|----------|---------|
| `.jsx` | JavaScript + React | Components with HTML-like syntax |
| `.js` | JavaScript | API service functions |
| `.css` | CSS | Styling |

## 4.2 Key Frontend Files

### main.jsx - Application Entry Point
```jsx
// Renders the root React component
ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <AuthProvider>
      <DataProvider>
        <App />
      </DataProvider>
    </AuthProvider>
  </BrowserRouter>
)
```

### App.jsx - Route Definitions
Defines all application routes:
- `/login` - Role selection
- `/owner-login` - Owner login page
- `/tenant-login` - Tenant login page
- `/` - Owner dashboard (protected)
- `/tenant/dashboard` - Tenant dashboard (protected)

### AuthContext.jsx - Authentication State
Manages:
- User login/logout
- Token storage in localStorage
- Protected route checking

### DataContext.jsx - Application Data
Manages:
- Fetching all data from backend
- CRUD operations for all entities
- Real-time data updates

### api.js - API Communication
Contains functions for:
- All HTTP requests to backend
- Data transformation (snake_case ↔ camelCase)
- Error handling

---

# 5. Backend Architecture

## 5.1 Key Backend Files

### main.py - FastAPI Application
```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

# CORS configuration for frontend
app.add_middleware(CORSMiddleware, ...)

# Register all routers
app.include_router(auth_router, prefix="/api/auth")
app.include_router(tenants_router, prefix="/api/tenants")
# ... more routers
```

### database.py - Database Connection
```python
from sqlmodel import create_engine, Session

DATABASE_URL = "mysql+pymysql://user:pass@localhost:3306/hyd_house"
engine = create_engine(DATABASE_URL)

def get_session():
    with Session(engine) as session:
        yield session
```

### models.py - Database Models
Defines Python classes that map to database tables:
```python
class Tenant(SQLModel, table=True):
    __tablename__ = "tenants"
    id: int = Field(primary_key=True)
    name: str
    mobile: str
    room_id: int
    rent: float
    # ... more fields
```

### auth_utils.py - Authentication Helpers
```python
import bcrypt
from jose import jwt

def verify_password(plain, hashed):
    return bcrypt.checkpw(plain.encode(), hashed.encode())

def create_access_token(data):
    return jwt.encode(data, SECRET_KEY, algorithm="HS256")
```

## 5.2 Router Files

Each router handles CRUD operations for one entity:

| Router | Endpoints | Purpose |
|--------|-----------|---------|
| `auth.py` | POST /login | User authentication |
| `properties.py` | GET, POST, PUT, DELETE | Manage properties |
| `floors.py` | GET, POST, PUT, DELETE | Manage floors |
| `rooms.py` | GET, POST, PUT, DELETE | Manage rooms |
| `tenants.py` | GET, POST, PUT, DELETE | Manage tenants |
| `people.py` | GET, POST, PUT, DELETE | Manage room occupants |
| `payments.py` | GET, POST, PUT, DELETE | Manage rent payments |
| `bills.py` | GET, POST, PUT, DELETE | Manage utility bills |
| `expenses.py` | GET, POST, PUT, DELETE | Manage expenses |
| `complaints.py` | GET, POST, PUT, DELETE | Manage complaints |
| `approvals.py` | GET, POST, PUT, DELETE | Manage approvals |
| `stats.py` | GET, PUT | Dashboard stats & settings |

---

# 6. Database Schema

## 6.1 Database Tables

| Table | Purpose |
|-------|---------|
| `users` | Owner and tenant login credentials |
| `properties` | Property information |
| `floors` | Floors within properties |
| `rooms` | Individual rooms |
| `tenants` | Tenant information |
| `people` | Additional people in rooms |
| `payments` | Rent payment records |
| `bills` | Utility bill records |
| `expenses` | Property expenses |
| `complaints` | Tenant complaints |
| `approval_requests` | Pending approvals |
| `settings` | Application settings |
| `notices` | Notices to tenants |
| `audit_logs` | Activity logs |

## 6.2 Key Relationships

```
Property (1) ──────► (Many) Floor
Floor (1) ────────► (Many) Room
Room (1) ─────────► (Many) Tenant
Tenant (1) ────────► (Many) Payment
Room (1) ─────────► (Many) Bill
Tenant (1) ────────► (Many) Complaint
```

---

# 7. API Endpoints

## 7.1 Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | User login |

## 7.2 Properties

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/properties` | Get all properties |
| POST | `/api/properties` | Create property |
| PUT | `/api/properties/{id}` | Update property |
| DELETE | `/api/properties/{id}` | Delete property |

## 7.3 Tenants

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tenants` | Get all tenants |
| POST | `/api/tenants` | Create tenant |
| PUT | `/api/tenants/{id}` | Update tenant |
| DELETE | `/api/tenants/{id}` | Delete tenant |
| PUT | `/api/tenants/{id}/vacate` | Vacate tenant |

## 7.4 Payments

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/payments` | Get all payments |
| POST | `/api/payments` | Create payment |
| PUT | `/api/payments/{id}` | Update payment |
| DELETE | `/api/payments/{id}` | Delete payment |

*(Similar endpoints exist for floors, rooms, bills, expenses, complaints, approvals)*

---

# 8. Authentication Flow

```
┌──────────────┐      ┌──────────────┐      ┌──────────────┐
│   USER       │      │   FRONTEND   │      │   BACKEND    │
│              │      │   (React)    │      │   (FastAPI)  │
└──────┬───────┘      └──────┬───────┘      └──────┬───────┘
       │                     │                     │
       │  Enter credentials  │                     │
       │────────────────────►│                     │
       │                     │                     │
       │                     │  POST /api/auth/login
       │                     │────────────────────►│
       │                     │                     │
       │                     │                     │ Verify password
       │                     │                     │ Generate JWT
       │                     │                     │
       │                     │  {token, user}      │
       │                     │◄────────────────────│
       │                     │                     │
       │                     │  Store token in     │
       │                     │  localStorage       │
       │                     │                     │
       │  Redirect to        │                     │
       │  Dashboard          │                     │
       │◄────────────────────│                     │
       │                     │                     │
```

---

# 9. Data Flow

## 9.1 Creating a New Tenant (Example)

```
Step 1: User fills form in browser
        ↓
Step 2: React captures form data
        ↓
Step 3: api.js sends POST request
        POST /api/tenants
        Body: {name, mobile, room_id, rent, ...}
        ↓
Step 4: FastAPI receives request
        ↓
Step 5: Pydantic validates data
        ↓
Step 6: SQLModel inserts into MySQL
        INSERT INTO tenants (...)
        ↓
Step 7: MySQL saves data
        ↓
Step 8: FastAPI returns {id, name, ...}
        ↓
Step 9: DataContext updates state
        ↓
Step 10: React re-renders UI
         "Tenant added successfully!"
```

---

# 10. How to Run the Project

## 10.1 Prerequisites

- Python 3.11+
- Node.js 18+
- MySQL 8+

## 10.2 Backend Setup

```bash
# Navigate to backend folder
cd backend_py

# Install dependencies
pip install -r requirements.txt

# Run the server
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

## 10.3 Frontend Setup

```bash
# Navigate to project root
cd Rental_Website

# Install dependencies
npm install

# Run development server
npm run dev
```

## 10.4 Access the Application

| URL | Description |
|-----|-------------|
| http://localhost:3000 | Frontend application |
| http://localhost:8000/docs | API documentation (Swagger) |

## 10.5 Default Login Credentials

| Role | Email | Password |
|------|-------|----------|
| Owner | owner@demo.com | owner123 |

---

# Summary

| Component | Technology | Files |
|-----------|------------|-------|
| Frontend | React + Vite | ~50 files |
| Backend | FastAPI + Python | ~18 files |
| Database | MySQL | 14 tables |
| **Total** | **20 technologies** | **~75 files** |

---

*Documentation created for Crawl Up Rental Management System*
*Last updated: January 2026*
