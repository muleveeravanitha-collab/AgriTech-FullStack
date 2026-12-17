# User Roles & End-to-End Workflows

## 1. Seven Role Matrix
| Role | Registration | Primary Dashboard | Core Capabilities |
|---|---|---|---|
| **Farmer** (`farmer`) | Public | `/dashboard/farmer` | Manage farm profile, CRUD produce + photos, update stock, create daily/weekly deals, accept/reject/ship orders, apply for land leases, view notifications & complaints |
| **Customer** (`customer`) | Public | `/dashboard/customer` | Browse/search/filter produce & deals, add to cart, checkout, track orders, cancel pending orders, submit complaints |
| **Agricultural Shop** (`agricultural_shop`) | Public | `/dashboard/shop` | Wholesale-oriented catalog (grains, vegetables, produce), deals, bulk cart & tracking |
| **Juice Business** (`juice_business`) | Public | `/dashboard/juice` | Bulk fruit & vegetable sourcing, weekly deals, order tracking, complaints |
| **Goshala** (`goshala`) | Public | `/dashboard/goshala` | Fodder, grains, pulses, seeds & dairy procurement, order tracking, complaints |
| **Landowner** (`landowner`) | Public | `/dashboard/landowner` | Add/edit/delete land listings with photos, toggle availability, approve/reject/complete farmer lease requests, complaints |
| **Administrator** (`admin`) | Seeded Only | `/dashboard/admin` | Platform-wide 12 KPIs, recent activities, user search/filter/activation, oversee products, deals, orders, lands, leases & complaints |

## 2. Verified Acceptance Workflows
1. **Farmer Produce & Deals**: Register/login → update farm details → publish product with photo & harvest date → update stock → publish daily/weekly deal (auto discount %).
2. **Customer Order Flow**: Register/login → filter & search marketplace → add to cart → checkout (Cash on Delivery / Demo status) → track status milestones.
3. **Business Procurement Flow**: Agricultural Shop / Juice Business / Goshala logs in → views category-tailored recommendations → places order → tracks fulfillment.
4. **Landowner Leasing**: Register/login → publish land with soil/water/electricity/land type → review farmer request → Approve/Reject.
5. **Farmer Land Discovery**: Farmer logs in → filters lands by location, acreage, price, soil & land type → submits lease request → tracks status.
6. **Complaint Resolution**: Any user submits complaint (`CMP-...`) → Admin reviews in `/dashboard/admin` → sets status (`Under Review` / `Resolved` / `Rejected`) + response → user tracks status.
7. **Admin Governance**: Admin logs in → inspects 12 aggregated KPIs, recent activities, manages users, products, deals, orders, lands, leases & complaints.
