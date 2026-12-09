# SpendSense – Intelligent Expense and Subscription Tracker

## 1. Project Introduction

**SpendSense** is a full-stack personal finance web application built with the **MERN stack** (MongoDB, Express.js, React.js, Node.js). It helps users track daily income and expenses, enforce monthly category budgets, monitor recurring subscriptions, visualize spending patterns with interactive charts, and automatically detect unusual spending spikes with plain-English explanations.

Designed with a clean dark-mode SaaS dashboard aesthetic, SpendSense avoids external banking integrations or complex machine learning dependencies, making it transparent, privacy-friendly, and easy to understand and demonstrate.

---

## 2. Problem Statement

Students and young professionals frequently struggle to understand where their money goes each month. Common problems include:
- Scattered records of cash, UPI, and card transactions.
- Missing recurring subscription renewals until money is already debited.
- Exceeding monthly category limits without timely warnings.
- Failing to notice sudden, abnormally high expenses compared to regular habits.

Existing banking apps can be cluttered or require linking live bank credentials. There is a need for a lightweight, self-contained personal finance tracker that provides clear visual insights and explainable spending alerts.

---

## 3. Project Objectives

- Build a responsive, intuitive React dashboard with persistent navigation and dark-theme UI.
- Implement secure user registration and login using **JWT** and **bcryptjs** password hashing.
- Provide complete **CRUD** (Create, Read, Update, Delete) operations for transactions, monthly budgets, and subscriptions backed by **MongoDB** and **Mongoose**.
- Calculate all dashboard metrics, budget utilization percentages, and subscription costs dynamically from database records.
- Visualize financial trends using **Chart.js** (`react-chartjs-2`).
- Implement an **explainable statistical anomaly detection** algorithm in pure JavaScript without black-box ML libraries.

---

## 4. Technologies Used and Their Purposes

### Frontend
| Technology | Purpose |
| :--- | :--- |
| **React.js (Vite)** | Fast component-based UI rendering and modern development bundling |
| **JavaScript (ES6+)** | Application logic across frontend and backend |
| **Tailwind CSS** | Utility-first styling for the dark navy/charcoal SaaS interface |
| **React Router DOM** | Client-side routing and protected route guards |
| **Axios** | HTTP client with JWT interceptor for communicating with Express APIs |
| **Chart.js & react-chartjs-2** | Bar, Doughnut, and Line charts for financial analytics |
| **Lucide React** | Clean, consistent SVG iconography |

### Backend & Database
| Technology | Purpose |
| :--- | :--- |
| **Node.js** | JavaScript runtime for the server |
| **Express.js** | REST API routing, middleware, and request/response handling |
| **MongoDB** | NoSQL document database storing users, transactions, budgets, and subscriptions |
| **Mongoose** | Schema modeling, validation, and aggregation queries |
| **jsonwebtoken (JWT)** | Stateless token-based authentication |
| **bcryptjs** | Salted password hashing before storing user credentials |
| **dotenv & cors** | Environment configuration and cross-origin request handling |

---

## 5. Features and Modules

1. **Authentication Module**: Register, login, logout, hashed passwords, protected routes, and user-scoped data isolation.
2. **Overview Dashboard**: Dynamic summary cards (Total Income, Total Expenses, Current Balance, Monthly Savings), charts, recent transactions, budget progress, upcoming subscription renewals, and unusual spending alerts.
3. **Transaction Management**: Add, edit, delete, search, and filter transactions by type (`Income`/`Expense`), category, and date range.
4. **Monthly Budget Management**: Set spending limits per expense category and month, track actual spent via MongoDB aggregations, and display warnings at **80%** and **100%** consumption.
5. **Subscription Tracker**: Manage Weekly/Monthly/Yearly subscriptions, compute estimated monthly recurring cost, and highlight renewals due within the next **7 days**.
6. **Analytics & Charts**: Interactive Monthly Income vs Expenses bar chart, Category-wise Expenses doughnut chart, Spending Trend line chart, and Budget Utilisation bar chart with month/year filters.
7. **Explainable Unusual Expense Detection**: Statistical outlier detection per category with transparent human-readable explanations.
8. **Settings**: Update user profile (name, email), select display currency (`INR ₹` default, `USD $`, `EUR €`, `GBP £`), and manage session logout.

---

## 6. System Architecture

```text
+--------------------------+        HTTP / JSON (Axios + JWT)       +--------------------------+
|   React Frontend (Vite)  |  <---------------------------------->  |   Express.js REST API    |
|  - Dashboard & Charts    |                                        |  - Auth Middleware (JWT) |
|  - Transactions / Budgets|                                        |  - Controllers & Routes  |
|  - Subscriptions / Alerts|                                        |  - Anomaly Detector (JS) |
+--------------------------+                                        +------------+-------------+
                                                                                 |
                                                                      Mongoose ODM
                                                                                 |
                                                                    +------------v-------------+
                                                                    |     MongoDB Database     |
                                                                    |  - users                 |
                                                                    |  - transactions          |
                                                                    |  - budgets               |
                                                                    |  - subscriptions         |
                                                                    +--------------------------+
```

---

## 7. Database Schema Explanation

### `User` (`server/models/User.js`)
- `name` (String, required)
- `email` (String, required, unique, lowercase)
- `password` (String, required, hashed with bcryptjs)
- `currency` (String, enum: `INR`, `USD`, `EUR`, `GBP`, default: `INR`)

### `Transaction` (`server/models/Transaction.js`)
- `userId` (ObjectId ref `User`, indexed)
- `title` (String, required)
- `amount` (Number, required, min `0.01`)
- `type` (String, enum: `Income` | `Expense`)
- `category` (String, enum: `Food`, `Shopping`, `Transport`, `Entertainment`, `Education`, `Healthcare`, `Bills`, `Travel`, `Salary`, `Freelance`, `Other`)
- `date` (Date, required)
- `paymentMethod` (String, default `UPI`)
- `description` (String, optional)

### `Budget` (`server/models/Budget.js`)
- `userId` (ObjectId ref `User`)
- `category` (String, expense categories)
- `amount` (Number, monthly limit)
- `month` (Number, `1–12`)
- `year` (Number)
- Compound unique index on `{ userId, category, month, year }`

### `Subscription` (`server/models/Subscription.js`)
- `userId` (ObjectId ref `User`)
- `name` (String, required)
- `amount` (Number, required)
- `billingCycle` (String, enum: `Weekly` | `Monthly` | `Yearly`)
- `nextPaymentDate` (Date, required)
- `category` (String, required)
- `status` (String, enum: `Active` | `Paused` | `Cancelled`)

---

## 8. API Endpoint Documentation

All endpoints except `/api/auth/register`, `/api/auth/login`, and `/api/health` require an `Authorization: Bearer <token>` header.

### Authentication
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register a new user and return JWT token |
| `POST` | `/api/auth/login` | Authenticate user and return JWT token |
| `GET` | `/api/auth/me` | Fetch currently logged-in user profile |
| `PUT` | `/api/auth/profile` | Update user name, email, and currency preference |

### Transactions
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/transactions` | List user transactions (supports `search`, `type`, `category`, `startDate`, `endDate`) |
| `POST` | `/api/transactions` | Create a transaction (returns `anomalyAlert` if unusual expense detected) |
| `PUT` | `/api/transactions/:id` | Update a user-owned transaction |
| `DELETE` | `/api/transactions/:id` | Delete a user-owned transaction |

### Budgets
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/budgets` | Get monthly budgets (`?month=&year=`) with dynamically calculated `spent`, `remaining`, `percentage`, and `warningLevel` |
| `POST` | `/api/budgets` | Create a monthly category budget |
| `PUT` | `/api/budgets/:id` | Update a user-owned budget |
| `DELETE` | `/api/budgets/:id` | Delete a user-owned budget |

### Subscriptions
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/subscriptions` | Get user subscriptions, `estimatedMonthlyCost`, and `upcomingReminders` (next 7 days) |
| `POST` | `/api/subscriptions` | Add a new recurring subscription |
| `PUT` | `/api/subscriptions/:id` | Update a subscription |
| `DELETE` | `/api/subscriptions/:id` | Delete a subscription |

### Analytics
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/analytics/overview` | Dashboard summary cards, recent transactions, budget overview, upcoming renewals, and alerts |
| `GET` | `/api/analytics/monthly` | Monthly income vs expenses and net savings (`?months=6`) |
| `GET` | `/api/analytics/categories` | Category-wise expense breakdown (`?month=&year=`) |
| `GET` | `/api/analytics/anomalies` | Run explainable anomaly detection and return alerts + category baselines |

---

## 9. Anomaly Detection Algorithm Explanation

SpendSense implements **Explainable Statistical Anomaly Detection** in `server/utils/anomalyDetector.js` using pure JavaScript:

1. **Retrieve & Group**: Fetch all `Expense` transactions for the user, sort chronologically, and group by `category`.
2. **Minimum History Guard**: Require at least **5 prior historical transactions** (`MIN_HISTORICAL_TRANSACTIONS = 5`) in a category before evaluating new transactions. When insufficient history exists, the API returns a clear informational message instead of unreliable alerts.
3. **Compute Category Baseline**: For the prior normal transactions in that category:
   - Mean ($\mu$) = $\frac{\sum x_i}{n}$
   - Standard Deviation ($\sigma$) = $\sqrt{\frac{\sum (x_i - \mu)^2}{n}}$
4. **Statistical + Practical Threshold**: A transaction $T$ is flagged if BOTH conditions hold:
   - $T_{\text{amount}} > \mu + (2 \times \sigma)$
   - Percentage increase above average $\ge 50\%$ (prevents minor variations from causing false alarms).
5. **Explainable Output**: Each flagged transaction includes the transaction name, amount, category, historical average, percentage increase, and a plain-English sentence, for example:
   > *"Your shopping expense of ₹12,000 is significantly higher than your historical average of ₹1,500. This transaction is approximately 8 times your normal spending in this category."*

---

## 10. Installation Instructions

### Prerequisites
- **Node.js** (v18 or higher)
- **npm**
- **MongoDB** (local MongoDB Community Server or MongoDB Atlas connection URI)

### Install Dependencies
```bash
# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

---

## 11. Environment Variable Setup

Copy `.env.example` to `server/.env`:
```bash
cp .env.example server/.env
```

Example `server/.env`:
```env
PORT=5001
MONGO_URI=mongodb://127.0.0.1:27017/spendsense
JWT_SECRET=spendsense_super_secret_jwt_key_change_in_production
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

---

## 12. How to Run the Frontend and Backend

Start MongoDB locally (if not already running as a service), then open two terminals:

**Terminal 1 – Start Backend Server:**
```bash
cd server
npm run dev
```
The API server will run on `http://localhost:5001`.

**Terminal 2 – Start Frontend Development Server:**
```bash
cd client
npm run dev
```
The React application will open at `http://localhost:5173` (Vite proxies `/api` requests to `http://localhost:5001`).

---

## 13. How to Load Sample Data

Run the seed script from the `server` directory to populate a ready-to-demo account with 39+ realistic transactions across 5 months, monthly budgets, recurring subscriptions, and 3 deliberate unusual expenses:

```bash
cd server
npm run seed
```

After seeding, sign in on the Login page using:
- **Email:** `demo@spendsense.app`
- **Password:** `demo1234`
