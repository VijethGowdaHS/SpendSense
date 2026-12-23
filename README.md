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

### 📋 What you need

- [Node.js](https://nodejs.org/) **20.19+** or **22.12+** (the installed version of Vite needs it)
- [MongoDB](https://www.mongodb.com/try/download/community) running locally, or a [MongoDB Atlas](https://www.mongodb.com/atlas) connection string

### 1. Clone the project

```bash
git clone https://github.com/VijethGowdaHS/SpendSense.git
cd SpendSense
```

### 2. Create the environment file

```bash
cp .env.example server/.env
```

In the Windows Command Prompt, use `copy .env.example server\.env` instead.

### 3. Start the backend

```bash
cd server
npm install
npm run seed   # optional: loads the demo account
npm run dev
```

The API runs at `http://localhost:5001`. You can check it at [`/api/health`](http://localhost:5001/api/health).

### 4. Start the frontend

Open a second terminal in the project folder:

```bash
cd client
npm install
npm run dev
```

Open **http://localhost:5173**. Vite forwards `/api` requests to the backend.

### 🧪 Demo account

`npm run seed` creates an account with 41 transactions over 5 months, 4 budgets, 5 subscriptions and 3 deliberate spending spikes.

| Email | Password |
| :--- | :--- |
| `demo@spendsense.app` | `demo1234` |

> [!NOTE]
> Running the seed again resets the demo account. Other accounts are not touched.

### 🔧 Environment variables

| Variable | Default | Purpose |
| :--- | :--- | :--- |
| `PORT` | `5001` | Port for the API server |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/spendsense` | MongoDB connection string |
| `JWT_SECRET` | placeholder value | Key that signs login tokens |
| `JWT_EXPIRES_IN` | `7d` | How long a login lasts |
| `CLIENT_URL` | `http://localhost:5173` | Frontend address allowed by CORS |

> [!IMPORTANT]
> Change `JWT_SECRET` to a long random value before you deploy.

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

```mermaid
flowchart LR
    UI["React app<br/>(Vite, Tailwind, Chart.js)"] -->|"Axios + JWT"| API["Express REST API"]
    API --> Auth["JWT auth middleware"]
    Auth --> Ctrl["Controllers"]
    Ctrl --> Detector["Anomaly detector"]
    Ctrl -->|Mongoose| DB[("MongoDB")]
```

### 📁 Project structure

```text
SpendSense/
├── client/                 # React frontend
│   └── src/
│       ├── charts/         # Chart.js components
│       ├── components/     # Layout, cards, dialogs and badges
│       ├── context/        # Login state and toast messages
│       ├── pages/          # One file per screen
│       ├── services/       # Axios setup
│       └── utils/          # Constants and formatters
├── server/                 # Express backend
│   ├── config/             # MongoDB connection
│   ├── controllers/        # Request handlers
│   ├── middleware/         # JWT check
│   ├── models/             # Mongoose schemas
│   ├── routes/             # API routes
│   ├── seed/               # Sample data script
│   └── utils/              # Anomaly detector and currency formatting
└── .env.example            # Copy to server/.env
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
