# AgriTech – Empowering Farmers Through Digital Technology

A complete, production-style **MERN Stack** (MongoDB, Express.js, React.js, Node.js) Digital Agriculture Marketplace, Daily & Weekly Deals Hub, Agricultural Land Leasing Platform, Complaint Tracking System, and Role-Based Operations Suite.

---

## Key Capabilities
- **7 Distinct User Roles with Strict RBAC**: `farmer`, `customer`, `agricultural_shop`, `juice_business`, `goshala`, `landowner`, and `admin` (admin seeded securely; blocked from public registration).
- **Direct Farm Marketplace**: 8 produce categories (`Vegetables`, `Fruits`, `Grains`, `Pulses`, `Dairy Products`, `Seeds`, `Organic Products`, `Other Agricultural Produce`), image uploads (Multer + optional Cloudinary), harvest dates, unit pricing, price-range & location filtering, sorting, and pagination.
- **Daily & Weekly Deals**: Farmers create time-bound deals with automatic two-way discount % / offer price calculation, availability toggling, and automatic expiration detection.
- **Atomic Order Management**: Multi-farmer cart splitting, atomic MongoDB stock decrements to prevent overselling, Cash on Delivery & clearly labelled simulated demo payment statuses, full status history (`Pending` → `Confirmed` → `Processing` → `Ready for Delivery` → `Shipped` → `Delivered`, plus `Cancelled` and `Rejected` with automatic stock restoration).
- **Agricultural Land Leasing**: Landowners list verified plots with district/state, acreage, soil type, water availability, electricity availability, land type, and lease duration; farmers browse, filter, submit lease proposals, and track approvals.
- **Complaint Management**: Auto-generated tracking IDs (`CMP-...`), status progression (`Submitted` → `Under Review` → `Resolved` / `Rejected`), and administrator resolution notes.
- **Administrator Dashboard**: MongoDB aggregation pipelines powering 12 live KPI metrics, recent platform activities feed, user search/filtering/activation/profile inspection, and moderation of products, deals, orders, lands, leases, and complaints.
- **Security Hardening**: `bcryptjs` password hashing, JWT authentication, role-based authorization middleware, Helmet headers, CORS, sliding-window auth rate limiting, NoSQL operator sanitization, and Multer file type/size validation.

---

## Project Structure

```text
agritech/
├── client/                  # React + Vite + Tailwind + Three.js frontend
│   ├── src/
│   │   ├── components/      # Navbar, Footer, Sidebar, Cards, Modal, Loading, AgriHero3D
│   │   ├── context/         # AuthContext, CartContext, ToastContext
│   │   ├── dashboards/      # Farmer, Customer, Business, Landowner, Admin + shared panels
│   │   ├── hooks/           # useAuth, useCart, useToast
│   │   ├── layouts/         # PublicLayout, DashboardLayout
│   │   ├── pages/           # Home, Marketplace, Deals, LandLeasing, Cart, Orders, Leases, Complaints, Profile
│   │   └── services/        # api.js (Axios), authService.js
│   └── package.json
├── server/                  # Node.js + Express + Mongoose REST API
│   ├── config/              # db.js, upload.js
│   ├── controllers/         # auth, user, produce, deal, order, land, lease, complaint, stats, admin
│   ├── middleware/          # authMiddleware, roleMiddleware, securityMiddleware, errorMiddleware
│   ├── models/              # User, Produce, Deal, Order, Land, Lease, Complaint
│   ├── routes/              # REST route modules
│   ├── tests/               # unit.test.js, api.test.js
│   ├── uploads/             # Local Multer image storage
│   ├── utils/               # asyncHandler, generateToken, idGenerator, seed.js
│   ├── .env.example
│   └── server.js
└── docs/                    # SRS, Architecture, Schema, API Docs, Phase Reports & Demo Guide
```

---

## Installation & Local Execution

### Prerequisites
- **Node.js** v18+ (verified on v26.14.0)
- **MongoDB** Server (verified on MongoDB v9.0.9) or MongoDB Atlas connection string

### 1. Start MongoDB
```powershell
New-Item -ItemType Directory -Force -Path ".\data\db"
& "C:\Program Files\MongoDB\Server\9.0\bin\mongod.exe" --dbpath ".\data\db" --port 27017 --bind_ip 127.0.0.1
```

### 2. Configure & Start Backend (`server/`)
```powershell
cd server
npm install
copy .env.example .env   # Edit JWT_SECRET and MONGO_URI as needed
npm run seed             # Seeds 8 accounts, 11 products, 4 deals, 3 lands, 4 orders, lease & complaint
npm run dev              # Starts API on http://localhost:5000
```

### 3. Start Frontend (`client/`)
```powershell
cd client
npm install
npm run dev              # Starts Vite dev server on http://localhost:5173
```

### 4. Run Tests & Production Build
```powershell
# Backend unit & integration tests
cd server
npm test
npm run test:integration

# Frontend production bundle
cd client
npm run build
```

---

## Seeded Demo Accounts (Password: `Password123!`)
| Role | Email | Dashboard Route |
|---|---|---|
| Farmer | `farmer@agritech.com` | `/dashboard/farmer` |
| Farmer 2 | `sunita.farmer@agritech.com` | `/dashboard/farmer` |
| Customer | `customer@agritech.com` | `/dashboard/customer` |
| Agricultural Shop | `shop@agritech.com` | `/dashboard/shop` |
| Juice Business | `juice@agritech.com` | `/dashboard/juice` |
| Goshala | `goshala@agritech.com` | `/dashboard/goshala` |
| Landowner | `landowner@agritech.com` | `/dashboard/landowner` |
| Administrator | `admin@agritech.com` | `/dashboard/admin` |

---

## Documentation Index
- [01 - Software Requirement Specification (SRS)](docs/01-SRS.md)
- [02 - System Architecture](docs/02-System-Architecture.md)
- [03 - Database Schema Documentation](docs/03-Database-Schema.md)
- [04 - REST API Documentation](docs/04-REST-API-Documentation.md)
- [05 - User Roles & Workflows](docs/05-User-Roles-and-Workflows.md)
- [06 - Phase 1: Planning & Design](docs/06-Phase1-Planning-and-Design.md)
- [07 - Phase 2: Development](docs/07-Phase2-Development.md)
- [08 - Phase 3: Testing & Validation Report](docs/08-Phase3-Testing-and-Validation-Report.md)
- [09 - Final Project Demonstration Guide](docs/09-Final-Project-Demonstration-Guide.md)
