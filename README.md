ShelfSense AI

Intelligent Food Expiry & Food Waste Management Platform

---

**Transforming Food Safety Through Smart Inventory Intelligence**

ShelfSense AI is an enterprise-grade food inventory management platform designed to help supermarkets, restaurants, warehouses, food manufacturers, and distributors reduce food waste, improve food safety, and optimize inventory management.

The platform intelligently tracks food batches, monitors expiry dates, generates automated alerts, recommends FEFO (First Expired First Out) inventory movement, and provides actionable analytics for better business decisions.

---

**Problem Statement**

Every year millions of tons of edible food are wasted because businesses fail to monitor inventory efficiently.

Major challenges include:

- Products expiring unnoticed
- Manual inventory tracking
- Poor stock rotation
- Lack of expiry visibility
- Financial losses due to food waste
- Food safety risks
- Inefficient warehouse management

ShelfSense AI addresses these challenges through intelligent inventory monitoring and predictive analytics.

---

**Project Objectives**

- Reduce food waste
- Improve food safety
- Prevent expired products from reaching customers
- Optimize warehouse inventory
- Enable smart stock rotation (FEFO)
- Provide business intelligence dashboards
- Improve operational efficiency

---

**Key Features**

**Authentication**

- User Registration
- Secure Login
- JWT Authentication
- Role-Based Access Control
- Protected Routes

---

**Enterprise Dashboard**

Real-time business insights including:

- Total Products
- Total Inventory Value
- Safe Products
- Expiring Products
- Expired Products
- Waste Cost
- Recent Alerts
- Monthly Analytics
- Inventory Health Score

---

**Inventory Management**

- Add Products
- Update Products
- Delete Products
- Batch Tracking
- Search Products
- Filter Products
- Category Management
- Storage Location Tracking

---

**Smart Expiry Engine**

Automatically calculates:

- Days Remaining
- Expiry Priority
- Critical Alerts
- Warning Alerts
- Safe Inventory Status

Priority Levels:

- Safe
- Warning
- High Priority
- Critical

---

**Analytics & Reports**

Interactive dashboards displaying:

- Monthly Waste Trends
- Inventory Distribution
- Category Analysis
- Product Status
- Expiry Forecast
- Inventory Value
- Product Performance

---

**Alert Center**

Automatically notifies users about:

- Products Expiring Today
- Products Expiring This Week
- Expired Products
- Low Stock
- Critical Inventory

---

**Reports**

Generate:

- Inventory Reports
- Waste Reports
- Expiry Reports
- Product Reports

---

**System Architecture**

```text
React Frontend
        │
        ▼
Express REST API
        │
        ▼
Business Logic Layer
        │
        ▼
Database
```

---

**Technology Stack**

**Frontend**

- React
- TypeScript
- Tailwind CSS
- React Router
- Axios

**Backend**

- Node.js
- Express.js
- TypeScript

**Database**

- Drizzle ORM
- PostgreSQL

**Authentication**

- JWT
- bcrypt

**Deployment**

- Replit
- Vercel (In Progress)

---

**Project Structure**

```text
ShelfSense-AI

├── artifacts
│   ├── api-server
│   ├── web
│
├── lib
│
├── packages
│
├── pnpm-workspace.yaml
│
└── README.md
```

---

**Installation**

Clone Repository

```bash
git clone https://github.com/nihanth2006/food_expiry.git
```

Install Dependencies

```bash
pnpm install
```

Run Development Server

```bash
pnpm dev
```

Build Project

```bash
pnpm build
```

---

**Environment Variables**

Create a `.env` file.

```env
DATABASE_URL=

JWT_SECRET=

PORT=5000
```

---

**API Modules**

Authentication

```http
POST /api/auth/register
POST /api/auth/login
```

Inventory

```http
GET    /api/products
POST   /api/products
PUT    /api/products/:id
DELETE /api/products/:id
```

Dashboard

```http
GET /api/dashboard
```

Analytics

```http
GET /api/analytics
```

Reports

```http
GET /api/reports
```

---

**Business Benefits**

- Reduce Food Waste
- Improve Inventory Accuracy
- Prevent Expired Product Sales
- Increase Operational Efficiency
- Improve Food Safety
- Better Business Insights
- Smart Inventory Decisions

---

**Future Enhancements**

- AI Shelf-Life Prediction
- Barcode Scanner
- QR Code Tracking
- Supplier Management
- IoT Temperature Monitoring
- Email Notifications
- SMS Alerts
- Mobile Application
- AI Waste Prediction
- Cloud Dashboard

---

**Target Industries**

- Supermarkets
- Restaurants
- Hotels
- Food Warehouses
- Food Manufacturers
- Cloud Kitchens
- Food Distribution Companies
- Retail Chains
- 
**Vision**

Building smarter food management systems to reduce waste, improve safety, and create a more sustainable food supply chain through modern technology.

---

**License**

MIT License

Copyright © 2026 ShelfSense AI. All Rights Reserved.
