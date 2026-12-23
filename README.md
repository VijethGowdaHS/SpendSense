<div align="center">

# 💸 SpendSense

**Track your spending, stay on budget, and find out when an expense looks unusual, in plain English.**

<p>
  <img alt="React" src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB">
  <img alt="Vite" src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white">
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind%20CSS-0F172A?style=for-the-badge&logo=tailwindcss&logoColor=06B6D4">
  <img alt="Node.js" src="https://img.shields.io/badge/Node.js-5FA04E?style=for-the-badge&logo=nodedotjs&logoColor=white">
  <img alt="Express" src="https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white">
  <img alt="MongoDB" src="https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white">
  <img alt="Chart.js" src="https://img.shields.io/badge/Chart.js-FF6384?style=for-the-badge&logo=chartdotjs&logoColor=white">
</p>

[Features](#-features) • [Screenshots](#-screenshots) • [Quick start](#-quick-start) • [Architecture](#-architecture) • [API](#-api-reference) • [Anomaly detection](#-how-anomaly-detection-works)

</div>

---

## 📖 About

SpendSense is a full-stack personal finance app built with the **MERN stack** (MongoDB, Express, React, Node.js). It brings income, expenses, budgets and subscriptions into one dark-mode dashboard, and explains any expense that is far above your usual spending.

It is made for students and young professionals whose cash, UPI and card payments are scattered across different places. You enter your own transactions, so there is no bank account to link, and the spending alerts use simple statistics that anyone can follow.

---

## ✨ Features

| | Feature | What it does |
| :---: | :--- | :--- |
| 📊 | **Dashboard** | Shows total income, expenses, balance and monthly savings, with charts, recent transactions and alerts |
| 💳 | **Transactions** | Add, edit, delete and search entries, and filter them by type, category and date range |
| 🎯 | **Budgets** | Set monthly limits per category, with warnings at **80%** and **100%** of the limit |
| 🔁 | **Subscriptions** | Track weekly, monthly and yearly plans, their estimated monthly cost, and renewals due in the next **7 days** |
| 📈 | **Analytics** | Compare income with expenses, category share, spending trend and budget use, with month and year filters |
| 🚨 | **Unusual expense alerts** | Flags spending spikes in each category and explains why each one was flagged |
| 🔐 | **Accounts** | Sign up and log in with JWT and hashed passwords, and each user sees only their own data |
| 🌍 | **Currencies** | Display amounts in INR ₹ (default), USD $, EUR € or GBP £ |

---

## 📸 Screenshots

These use the sample data from `npm run seed`.

![SpendSense dashboard](docs/screenshots/dashboard.png)

| 🎯 Budgets | 🔁 Subscriptions |
| :---: | :---: |
| ![Budgets page](docs/screenshots/budgets.png) | ![Subscriptions page](docs/screenshots/subscriptions.png) |
| **💳 Transactions** | **📈 Analytics** |
| ![Transactions page](docs/screenshots/transactions.png) | ![Analytics page](docs/screenshots/analytics.png) |

---

## 🚀 Quick start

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

### Environment Variables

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

### Run the App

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

### Load Sample Data

Run the seed script from the `server` directory to populate a ready-to-demo account with 39+ realistic transactions across 5 months, monthly budgets, recurring subscriptions, and 3 deliberate unusual expenses:

```bash
cd server
npm run seed
```

After seeding, sign in on the Login page using:
- **Email:** `demo@spendsense.app`
- **Password:** `demo1234`

---

## 🧰 Tech stack

### 🎨 Frontend
| Technology | Purpose |
| :--- | :--- |
| **React.js (Vite)** | Fast component-based UI rendering and modern development bundling |
| **JavaScript (ES6+)** | Application logic across frontend and backend |
| **Tailwind CSS** | Utility-first styling for the dark navy/charcoal SaaS interface |
| **React Router DOM** | Client-side routing and protected route guards |
| **Axios** | HTTP client with JWT interceptor for communicating with Express APIs |
| **Chart.js & react-chartjs-2** | Bar, Doughnut, and Line charts for financial analytics |
| **Lucide React** | Clean, consistent SVG iconography |

### 🔌 Backend and database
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

## 🏗 Architecture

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

## 📡 API reference

All endpoints except `/api/auth/register`, `/api/auth/login`, and `/api/health` require an `Authorization: Bearer <token>` header.

### 🔐 Authentication
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register a new user and return JWT token |
| `POST` | `/api/auth/login` | Authenticate user and return JWT token |
| `GET` | `/api/auth/me` | Fetch currently logged-in user profile |
| `PUT` | `/api/auth/profile` | Update user name, email, and currency preference |

### 💳 Transactions
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/transactions` | List user transactions (supports `search`, `type`, `category`, `startDate`, `endDate`) |
| `POST` | `/api/transactions` | Create a transaction (returns `anomalyAlert` if unusual expense detected) |
| `PUT` | `/api/transactions/:id` | Update a user-owned transaction |
| `DELETE` | `/api/transactions/:id` | Delete a user-owned transaction |

### 🎯 Budgets
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/budgets` | Get monthly budgets (`?month=&year=`) with dynamically calculated `spent`, `remaining`, `percentage`, and `warningLevel` |
| `POST` | `/api/budgets` | Create a monthly category budget |
| `PUT` | `/api/budgets/:id` | Update a user-owned budget |
| `DELETE` | `/api/budgets/:id` | Delete a user-owned budget |

### 🔁 Subscriptions
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/subscriptions` | Get user subscriptions, `estimatedMonthlyCost`, and `upcomingReminders` (next 7 days) |
| `POST` | `/api/subscriptions` | Add a new recurring subscription |
| `PUT` | `/api/subscriptions/:id` | Update a subscription |
| `DELETE` | `/api/subscriptions/:id` | Delete a subscription |

### 📈 Analytics
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/analytics/overview` | Dashboard summary cards, recent transactions, budget overview, upcoming renewals, and alerts |
| `GET` | `/api/analytics/monthly` | Monthly income vs expenses and net savings (`?months=6`) |
| `GET` | `/api/analytics/categories` | Category-wise expense breakdown (`?month=&year=`) |
| `GET` | `/api/analytics/anomalies` | Run explainable anomaly detection and return alerts + category baselines |

---

## 🗃 Database models

<details>
<summary>Show the fields of each model</summary>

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

</details>

---

## 🧠 How anomaly detection works

The detector in [`server/utils/anomalyDetector.js`](server/utils/anomalyDetector.js) is plain JavaScript, with no machine learning library. For each category, it goes through your expenses from oldest to newest:

1. **Wait for enough history.** It needs at least **5** earlier expenses in the category before it judges a new one.
2. **Work out what is normal.** It takes the average (μ) and standard deviation (σ) of the earlier expenses.
3. **Check for a spike.** An expense is flagged only if both of these are true:
   - the amount is more than **μ + 2σ**
   - the amount is at least **50%** above the average
4. **Keep the baseline clean.** A flagged expense is left out of later averages.
5. **Explain it.** Each alert says what happened in plain English:

> 🚨 *Your shopping expense of ₹12,000 is significantly higher than your historical average of ₹1,500. This transaction is approximately 8 times your normal spending in this category.*
