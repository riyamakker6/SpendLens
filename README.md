
# 💸 SpendLens
https://candid-axolotl-3365af.netlify.app/


### Subscription Overlap & Cost Leak Detector

SpendLens is a **full-stack subscription management and expense analysis web application** that helps users track recurring subscriptions, monitor spending, identify potential overlaps and cost leaks, and make smarter budget decisions.

The project was developed progressively across **CE1, CE2, and FE**, evolving from a simple browser-based application into a complete full-stack system with a **React frontend, Node.js/Express backend, REST APIs, authentication, and MongoDB Atlas**.

> **"Where is my subscription money going, and what can I cut?"**

---

## 🌟 Overview

Managing multiple subscriptions can make it difficult to understand how much money is actually being spent every month.

For example:

- Netflix
- Spotify
- Amazon Prime
- Disney+
- YouTube
- Canva
- Google One

Individually, these subscriptions may not seem expensive, but together they can become a significant recurring expense.

**SpendLens** brings subscription information into one place and helps users:

- 📊 Track their subscriptions
- 💰 Calculate monthly and yearly spending
- 🔄 Identify possible subscription overlaps
- 💸 Detect potential cost leaks
- 🎯 Set and monitor a monthly budget
- 🧠 Get subscription recommendations
- 📈 Understand their recurring expenses

---

# 🚀 Project Evolution

SpendLens was developed in multiple stages.

```text
                    SpendLens
                       │
          ┌────────────┴────────────┐
          │                         │
         CE1                       CE2
          │                         │
HTML + CSS + JS             Node.js + Express
Local Storage               REST APIs
Frontend Logic              MongoDB + Mongoose
                             Authentication
          │                         │
          └────────────┬────────────┘
                       │
                      FE
                       │
                   React.js
                       │
                  Fetch API
                       │
                  Backend API
                       │
                 MongoDB Atlas
```

### Development Stages

| Stage                 | Main Focus                     | Technologies                                      |
| --------------------- | ------------------------------ | ------------------------------------------------- |
| **CE1**               | Initial frontend application   | HTML, CSS, JavaScript, Local Storage              |
| **CE2**               | Backend & database integration | Node.js, Express.js, MongoDB, Mongoose, REST APIs |
| **FE / Client**       | Modern frontend integration    | React.js, JavaScript, Fetch API                   |
| **Final Application** | Complete full-stack system     | React + Express + MongoDB                         |

---

# ✨ Features

## 🔐 Authentication

SpendLens provides user authentication so that users can securely access their own subscription data.

### Features

- User signup
- User login
- Logout
- Password hashing using `bcrypt`
- Session-based authentication
- Protected API routes
- User-specific subscription data

```text
User
  ↓
Signup / Login
  ↓
Authentication
  ↓
Session / Cookie
  ↓
Protected API
  ↓
User-specific Data
```

---

## 📋 Subscription Management

Users can completely manage their subscriptions.

### Supported Operations

- ➕ Add subscription
- 👀 View subscriptions
- ✏️ Edit subscription
- 🗑️ Delete subscription

Each subscription can contain information such as:

- Subscription name
- Category
- Price
- Billing cycle
- User association

The backend provides REST APIs for these operations.

---

## 📊 Dashboard

The dashboard provides a centralized overview of subscription expenses.

It can display:

- Total number of subscriptions
- Monthly spending
- Yearly spending
- Current budget
- Potential savings
- Spending information
- Subscription breakdown

This allows users to understand their recurring expenses at a glance.

---

## 🔄 Billing Cycle Normalization

Subscriptions can have different billing cycles such as:

- Weekly
- Monthly
- Quarterly
- Yearly

SpendLens normalizes subscription costs so they can be compared consistently.

For example:

```text
₹500 / month
      ↓
₹6,000 / year
```

This makes it easier to calculate total spending and compare subscriptions.

---

## 🔀 Subscription Overlap Detection

SpendLens identifies subscriptions that may provide similar services.

### Example

```text
Streaming
├── Netflix
├── Prime Video
└── Disney+

Music
├── Spotify
└── YouTube Music
```

The application highlights possible overlaps so users can decide whether they actually need multiple services in the same category.

---

## 💸 Cost Leak Detection

SpendLens identifies potential areas where users may be spending more than necessary.

Possible cost leaks include:

- Multiple subscriptions in similar categories
- Expensive subscriptions
- Excessive recurring expenses
- Spending above the monthly budget

The purpose is not to automatically cancel services, but to **help users make informed financial decisions**.

---

## 🎯 Budget Optimization

Users can set a monthly subscription budget.

SpendLens compares the user's spending with the selected budget.

```text
Monthly Spending
       ↓
Budget Comparison
       ↓
┌─────────────────────┐
│ Within Budget       │
│        OR           │
│ Over Budget         │
└─────────────────────┘
```

If spending exceeds the budget, the application highlights possible areas where expenses can be reduced.

---

## 🧠 Subscription Recommendations

SpendLens provides recommendation logic to help users decide which subscriptions may fit within their budget.

The recommendation logic considers factors such as:

- Subscription price
- Category
- Potential overlap
- Monthly budget

The system suggests possible combinations rather than automatically cancelling subscriptions.

---

# ⚛️ React Frontend

The final frontend of SpendLens is built using **React.js**.

React provides a component-based structure for building and managing the application's user interface.

### React is used for:

- Building reusable UI components
- Managing frontend state
- Handling user interactions
- Rendering subscription data
- Connecting the frontend with backend APIs
- Updating the UI dynamically
- Managing forms and user input

The React frontend communicates with the Express backend through API requests.

```text
React Components
       ↓
   Fetch API
       ↓
 Express Backend
       ↓
    REST API
       ↓
    Mongoose
       ↓
 MongoDB Atlas
```

---

# 🌐 Full-Stack Architecture

The final application follows a client-server architecture.

```text
┌─────────────────────────┐
│       React Client      │
│                         │
│  Components / UI / JS   │
└────────────┬────────────┘
             │
             │ HTTP Requests
             │ Fetch API
             ▼
┌─────────────────────────┐
│      Express Server     │
│                         │
│ Routes + Middleware     │
│ Authentication + Logic  │
└────────────┬────────────┘
             │
             ▼
┌─────────────────────────┐
│        Mongoose         │
│          ODM            │
└────────────┬────────────┘
             │
             ▼
┌─────────────────────────┐
│      MongoDB Atlas      │
│       Database          │
└─────────────────────────┘
```

---

### Database

- MongoDB
- MongoDB Atlas
- Mongoose

### Authentication & Security

- bcrypt
- Sessions
- Cookies
- Protected Routes
- Environment Variables

### Development & Testing

- NPM
- Nodemon
- Postman
- Git
- GitHub

### Deployment

- Netlify
- Render
- MongoDB Atlas

---

# 🔄 Complete Application Flow

When a user adds a subscription, the request flows through the complete application:

```text
User enters subscription
          ↓
React Form
          ↓
Fetch API
          ↓
POST /api/subscriptions
          ↓
Express Server
          ↓
Authentication Middleware
          ↓
Route Handler
          ↓
Mongoose
          ↓
MongoDB Atlas
          ↓
JSON Response
          ↓
React State Update
          ↓
Updated Dashboard
```

This demonstrates the complete interaction between the **frontend, backend, API layer, and database**.

---

# 📚 Concepts Demonstrated

## Frontend

- React components
- State management
- Event handling
- Forms
- API integration
- Fetch API
- Async/Await
- JSON
- Dynamic rendering

## JavaScript

- Variables and functions
- DOM manipulation
- Local Storage
- Callbacks
- Promises
- Promise chaining
- Async/Await
- Error handling
- Array methods
- Objects

## Node.js

- V8 Engine
- Event Loop
- Call Stack
- Non-blocking I/O
- NPM
- Modules
- Environment Variables
- HTTP
- File System
- Events
- Buffers
- Streams

## Express.js

- Routing
- Middleware
- REST APIs
- Request/Response handling
- Authentication
- Protected routes
- Error handling

## Database

- MongoDB
- MongoDB Atlas
- Mongoose
- Schemas
- Models
- CRUD operations
- Data validation

---


# 🌍 Deployment

SpendLens uses a separated frontend/backend architecture.

```text
┌──────────────┐
│   Netlify    │
│ React Client │
└──────┬───────┘
       │
       │ API Requests
       ▼
┌──────────────┐
│    Render    │
│ Express API  │
└──────┬───────┘
       │
       ▼
┌──────────────┐
│ MongoDB Atlas│
│   Database   │
└──────────────┘
```

### Deployment Stack

- **Frontend:** Netlify
- **Backend:** Render
- **Database:** MongoDB Atlas

---

# 🔮 Future Improvements

Some possible future improvements include:

- 🔔 Subscription renewal reminders
- 💳 Bank statement integration
- 📈 Advanced analytics
- 🤖 ML-based personalized recommendations
- 📊 Spending prediction
- 📧 Email notifications
- 📱 Mobile application
- 🔍 Automatic subscription detection
- 💰 Price-change alerts
- 📌 Subscription usage tracking

---

# 🎓 Learning Outcomes

SpendLens demonstrates the complete journey from frontend development to full-stack application development.

```text
CE1
HTML + CSS + JavaScript
        ↓
Local Storage
        ↓
CE2
Node.js + Express.js
        ↓
REST APIs
        ↓
MongoDB + Mongoose
        ↓
Authentication
        ↓
FE
React.js
        ↓
API Integration
        ↓
Full-Stack Application
```

Through this project, we gained practical experience with:

- Frontend development
- React.js
- Backend development
- REST API design
- Authentication
- Database management
- CRUD operations
- API testing
- Full-stack architecture
- Deployment

---

# 👥 Team

### SpendLens Team

A full-stack web application project focused on:

**Subscription Management • Expense Analysis • Budget Optimization • Cost Leak Detection • REST APIs • Authentication • MongoDB • React**

---

# 💡 Final Thought

SpendLens started with a simple idea:

> **Too many subscriptions make it difficult to understand where your money is going.**

What started as a **CE1 frontend + Local Storage project** evolved through **CE2 backend and database integration** and finally into a **React-based full-stack application**.

Today, SpendLens combines:

**React + Node.js + Express.js + REST APIs + Mongoose + MongoDB Atlas**

to help users understand their recurring expenses and make better decisions about their subscriptions.

### 💸 Spend smarter. Subscribe smarter. With SpendLens.

