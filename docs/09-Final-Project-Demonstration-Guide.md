# Final Project Demonstration Guide (B.Tech Evaluation)

## 1. Pre-Demo Checklist
1. Start local MongoDB (`mongod.exe --dbpath .\data\db --port 27017 --bind_ip 127.0.0.1`).
2. Confirm database is seeded (`cd server && npm run seed`).
3. Start backend (`cd server && npm run dev`) on port `5000`.
4. Start frontend (`cd client && npm run dev`) on port `5173`.
5. Optionally open **MongoDB Compass** to `mongodb://127.0.0.1:27017/agritech` to show live collections (`users`, `produces`, `deals`, `orders`, `lands`, `leases`, `complaints`) updating in real time during the demo.

## 2. Live 7-Workflow Demo Sequence
1. **Homepage & Public Marketplace**: Showcase the Three.js 3D hero, live MongoDB statistics bar, 8 produce categories, price-range filters, and product detail page.
2. **Farmer Workflow (`farmer@agritech.com` / `Password123!`)**: Add a product with image upload, unit, and harvest date; adjust stock inline; create a Daily Deal using Discount % auto-calculation.
3. **Customer & Business Workflows (`customer@agritech.com`, `shop@agritech.com`, `juice@agritech.com`, `goshala@agritech.com`)**: Add produce/deals to cart, demonstrate oversell protection, place a Cash on Delivery order, and track order stepper.
4. **Farmer Order Fulfillment**: Log back in as Farmer → Accept/Confirm order → progress to `Ready for Delivery` and `Delivered`.
5. **Landowner & Farmer Leasing (`landowner@agritech.com` → `sunita.farmer@agritech.com`)**: Landowner adds/edits a plot; Farmer searches by soil/acreage/price and applies; Landowner approves request and plot availability updates automatically.
6. **Complaint Tracking**: Customer submits a complaint and receives a `CMP-...` ID; tracks status in real time.
7. **Administrator Governance (`admin@agritech.com` / `Password123!`)**: Demonstrate all 12 MongoDB-aggregated KPIs, recent platform activities, user search & profile modal, deal moderation, and resolving the submitted complaint with an admin response.
