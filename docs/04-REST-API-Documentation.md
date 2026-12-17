# REST API Documentation

**Base URL:** `http://localhost:5000/api`  
**Authentication:** `Authorization: Bearer <JWT_TOKEN>`

## Health & Public Stats
- `GET /health` — Service health & database mode check.
- `GET /stats/public` — Live counts (`registeredFarmers`, `availableProducts`, `completedOrders`, `availableLands`, `activeDeals`, `totalUsers`).
- `GET /stats/farmer` *(Farmer, Admin)* — Farmer revenue, order breakdown, and low-stock alerts.

## Authentication & User Profile
- `POST /auth/register` *(Rate limited)* — Public registration (`farmer`, `customer`, `agricultural_shop`, `juice_business`, `goshala`, `landowner`). Rejects `admin`.
- `POST /auth/login` *(Rate limited)* — Authenticate user and issue JWT.
- `GET /auth/me` *(Protected)* — Get authenticated user profile.
- `PUT /auth/profile` / `PUT /users/profile` *(Protected)* — Update profile, farm details, address, or password.
- `GET /users/profile` *(Protected)* — Fetch sanitized profile.
- `GET /users/notifications` *(Protected)* — Role-aware notifications feed.

## Agricultural Marketplace (`/produce`)
- `GET /produce` — Query params: `search`, `category`, `location`, `farmer`, `availableOnly`, `minPrice`, `maxPrice`, `sort` (`newest` | `price_asc` | `price_desc`), `page`, `limit`.
- `GET /produce/my` *(Farmer, Admin)* — List logged-in farmer's products.
- `GET /produce/:id` — Product detail with farmer contact info.
- `POST /produce` *(Farmer, Admin, multipart/form-data `imageFile`)* — Create produce listing.
- `PUT /produce/:id` *(Owner Farmer, Admin)* — Update product/stock/availability.
- `DELETE /produce/:id` *(Owner Farmer, Admin)* — Delete product.

## Daily & Weekly Deals (`/deals`)
- `GET /deals` — Query params: `dealType` (`daily` | `weekly`), `activeOnly=true`.
- `GET /deals/my` *(Farmer, Admin)* — List farmer's deals.
- `POST /deals` *(Farmer, Admin)* — Create deal (accepts `offerPrice` or `discountPercent`; auto-computes the other).
- `PUT /deals/:id` *(Owner Farmer, Admin)* — Update deal or toggle `isActive`.
- `DELETE /deals/:id` *(Owner Farmer, Admin)* — Delete deal.

## Order Management (`/orders`)
- `POST /orders` *(Authenticated non-admin/non-landowner buyers)* — Atomic stock check & decrement, multi-farmer split, `paymentMethod` (`Cash on Delivery`, `UPI / Online (Demo)`, `Bank Transfer (Demo)`).
- `GET /orders/my` *(Protected)* — Buyer order history.
- `GET /orders/incoming` *(Farmer, Admin)* — Farmer incoming orders.
- `GET /orders/:id` *(Buyer, Farmer, Admin)* — Order detail.
- `PATCH /orders/:id/status` *(Buyer can cancel `Pending`; Farmer/Admin can progress `Confirmed`, `Processing`, `Ready for Delivery`, `Shipped`, `Delivered`, `Rejected`, `Cancelled`)* — Automatically restores stock on `Cancelled`/`Rejected`.

## Land Leasing (`/lands` & `/leases`)
- `GET /lands` — Query params: `location`, `minAcreage`, `maxAcreage`, `maxPrice`, `soilType`, `landType`, `availableOnly`, `page`, `limit`.
- `GET /lands/my` *(Landowner, Admin)* — Landowner's plots.
- `GET /lands/:id` — Land detail.
- `POST /lands` *(Landowner, Admin, multipart `imageFiles` up to 4)* — Publish land listing.
- `PUT /lands/:id` *(Owner Landowner, Admin)* — Update land or toggle availability.
- `DELETE /lands/:id` *(Owner Landowner, Admin)* — Delete land listing.
- `POST /leases` *(Farmer, Admin)* — Submit lease request.
- `GET /leases/my` *(Farmer, Admin)* — Farmer's lease applications.
- `GET /leases/incoming` *(Landowner, Admin)* — Landowner's incoming requests.
- `PATCH /leases/:id/status` *(Landowner/Admin: `Approved`, `Rejected`, `Active`, `Completed`; Farmer: `Cancelled` while `Pending`)* — Updates land `isAvailable` automatically.

## Complaints (`/complaints`)
- `POST /complaints` *(Protected)* — Submit complaint (`CMP-...` ID generated, default status `Submitted`).
- `GET /complaints/my` *(Protected)* — User's submitted complaints.
- `GET /complaints/track/:code` *(Owner or Admin)* — Lookup by `CMP-...` ID.
- `PATCH /complaints/:id/status` *(Admin)* — Update status (`Submitted`, `Under Review`, `Resolved`, `Rejected`) & `adminResponse`.

## Administrator Operations (`/admin`, *Admin Only*)
- `GET /admin/overview` — Aggregated 12 KPI counts + `recentActivities`.
- `GET /admin/users` — Search/filter user directory (`role`, `search`).
- `PATCH /admin/users/:id/toggle` — Activate/deactivate user account.
- `DELETE /admin/users/:id` — Remove non-admin user.
- `GET /admin/orders` — All platform orders.
- `GET /admin/deals` — All daily & weekly deals.
- `GET /admin/leases` — All lease requests.
- `GET /admin/complaints` — All user complaints.
