# Software Requirement Specification (SRS)
**Project:** AgriTech – Empowering Farmers Through Digital Technology

## 1. Purpose & Scope
AgriTech is a full-stack web platform engineered to eliminate agricultural supply-chain friction by connecting farmers directly with individual consumers, agricultural shops, juice businesses, goshalas, and agricultural landowners under unified administrator governance.

## 2. Functional Requirements
### 2.1 User Authentication & RBAC
- Public registration for 6 roles: `farmer`, `customer`, `agricultural_shop`, `juice_business`, `goshala`, `landowner`.
- `admin` accounts cannot be registered via public APIs and are provisioned exclusively through secure database seeding (`server/utils/seed.js`).
- JWT bearer token authentication and role-based route protection on both backend APIs and React Router routes.

### 2.2 Farmer Operations
- Manage farmer profile (name, phone, email, address, village, district, state, farm size, primary crops, farming method).
- CRUD agricultural produce with category, unit (`kg`, `litre`, `piece`, `dozen`, `quintal`, `crate`, `bundle`), harvest date, stock, and photo upload.
- Manage stock and availability inline.
- Create and manage daily/weekly deals with automatic discount percentage / offer price calculation and expiry tracking.
- Accept, reject, or progress incoming orders (`Pending` → `Confirmed` → `Processing` → `Ready for Delivery` → `Shipped` → `Delivered` / `Rejected`).
- Browse and apply for agricultural land leases, view notifications, and submit/track support complaints.

### 2.3 Marketplace & Buyer Workflows
- Search by keyword, filter by 8 agricultural categories, filter by price range and location, sort by price/recency, and paginate.
- Tailored dashboards for Customer, Agricultural Shop, Juice Business, and Goshala accounts.
- Persistent shopping cart, stock-validated checkout, multi-farmer order splitting, Cash on Delivery and clearly labelled simulated demo payment statuses, and live order tracking.

### 2.4 Agricultural Land Leasing
- Landowners create, edit, pause, and delete land listings with location, district, state, acreage, soil type, water availability, electricity availability, land type, lease duration, rental price, and photos.
- Farmers filter available plots and submit lease proposals; landowners approve, reject, mark active, or complete leases.

### 2.5 Complaint & Admin Governance
- Authenticated users submit categorized complaints receiving unique `CMP-...` tracking IDs.
- Administrators monitor 12 platform KPIs via MongoDB aggregation pipelines, inspect recent activities, manage user activation, moderate listings/deals/orders/lands, and resolve complaints.

## 3. Non-Functional Requirements
- **Security**: `bcryptjs` password hashing (10 salt rounds), Helmet security headers, CORS origin restriction, auth rate limiting, NoSQL operator sanitization, and Multer file MIME/size (5 MB) validation.
- **Reliability**: Atomic MongoDB `findOneAndUpdate` stock deductions with rollback to prevent overselling.
- **Usability & Responsiveness**: Mobile-first Tailwind CSS layout with accessible contrast and clear empty/loading/toast states.
