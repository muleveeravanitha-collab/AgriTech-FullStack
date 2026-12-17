# Phase 2 – Development Document

## 1. Backend Implementation (`server/`)
- **Models & Validation**: Implemented 7 Mongoose schemas with field validation, pre-save/pre-validate hooks (`User` bcrypt hashing, `Produce` zero-stock availability sync, `Deal` bidirectional discount calculation, `Order` status history, `Complaint` unique tracking IDs).
- **Atomic Inventory Safety**: `orderController.js` uses `findOneAndUpdate` with `availableQuantity: { $gte: qty }` and deterministic rollback on multi-item failures to prevent overselling.
- **Security Hardening**: Added `helmet`, `cors`, `roleMiddleware.js`, `securityMiddleware.js` (sliding-window auth rate limiting & NoSQL operator sanitization), and Multer MIME/size restrictions.
- **MongoDB Aggregation**: `adminController.js` executes `$group` aggregation pipelines across `User`, `Order`, `Lease`, and `Complaint` collections for real-time KPI computation.

## 2. Frontend Implementation (`client/`)
- **Public Marketplace & Detail Views**: Implemented `Home.jsx` (all 10 sections including 3D hero, live stats, About AgriTech, 8 categories, featured products, How It Works, special deals, land leasing, benefits, and support callout), `ExploreProducts.jsx` (price range, category, location, sort, pagination), `ProductDetail.jsx`, `DealsPage.jsx`, `LandLeasing.jsx`, `LandDetail.jsx`, and `CartPage.jsx`.
- **Authenticated Pages & Dashboards**: Implemented `FarmerDashboard`, `CustomerDashboard`, `BusinessDashboard`, `LandownerDashboard`, `AdminDashboard`, plus standalone `/orders`, `/leases`, `/complaints`, `/profile`, and `/404` routes.
