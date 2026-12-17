# Database Schema Documentation (MongoDB & Mongoose)

## Entity-Relationship Overview

```mermaid
erDiagram
    User ||--o{ Produce : lists
    User ||--o{ Deal : publishes
    User ||--o{ Order : places_or_fulfills
    User ||--o{ Land : owns
    User ||--o{ Lease : requests_or_reviews
    User ||--o{ Complaint : submits
    Produce ||--o{ Deal : featured_in
    Land ||--o{ Lease : leased_via
```

## Collections & Key Fields

### 1. `users` (`User.js`)
- `name`, `email` (unique), `password` (`select: false`, bcrypt hashed), `role` (`farmer`, `customer`, `agricultural_shop`, `juice_business`, `goshala`, `landowner`, `admin`), `phone`, `location`, `address`, `village`, `district`, `state`, `businessName`, `farmDetails` (`farmSizeAcres`, `primaryCrops`, `farmingMethod`), `bio`, `isActive`, `timestamps`.
- **Index**: `{ role: 1, isActive: 1 }`.

### 2. `produces` (`Produce.js`)
- `farmer` (ObjectId → `User`), `name`, `category` (`Vegetables`, `Fresh Vegetables`, `Fruits`, `Grains`, `Pulses`, `Dairy Products`, `Seeds`, `Organic Products`, `Other Agricultural Produce`), `pricePerKg`, `availableQuantity`, `unit`, `description`, `location`, `harvestDate`, `image`, `organic`, `isAvailable`, `timestamps`.
- **Hooks & Indexes**: `pre('save')` sets `isAvailable = false` when `availableQuantity <= 0`. Indexes on text (`name`, `description`, `location`), `{ category: 1, isAvailable: 1, pricePerKg: 1 }`, `{ farmer: 1, createdAt: -1 }`.

### 3. `deals` (`Deal.js`)
- `farmer` (ObjectId → `User`), `produce` (ObjectId → `Produce`), `productName`, `category`, `dealType` (`daily` | `weekly`), `originalPrice`, `offerPrice`, `discountPercent`, `startDate`, `endDate`, `availableQuantity`, `image`, `description`, `isActive`, `isExpired` (virtual).
- **Hooks & Indexes**: `pre('validate')` computes `offerPrice` from `discountPercent` or `discountPercent` from `offerPrice`, and validates `offerPrice < originalPrice` and `endDate > startDate`. Indexes on `{ dealType: 1, isActive: 1, endDate: 1 }`, `{ farmer: 1, createdAt: -1 }`.

### 4. `orders` (`Order.js`)
- `orderNumber` (unique `ORD-...`), `buyer` (ObjectId → `User`), `buyerRole`, `farmer` (ObjectId → `User`), `items[]` (`produce`, `deal`, `productName`, `pricePerKg`, `unit`, `quantity`, `subtotal`, `image`), `totalAmount`, `shippingAddress`, `paymentMethod`, `paymentStatus` (`Pending (COD)`, `Demo Paid (Simulated)`, `Unpaid`), `status` (`Pending`, `Confirmed`, `Processing`, `Ready for Delivery`, `Shipped`, `Delivered`, `Cancelled`, `Rejected`), `statusHistory[]`.
- **Indexes**: `{ buyer: 1, createdAt: -1 }`, `{ farmer: 1, createdAt: -1 }`, `{ status: 1, createdAt: -1 }`.

### 5. `lands` (`Land.js`)
- `landowner` (ObjectId → `User`), `title`, `location`, `district`, `state`, `acreage`, `soilType`, `waterAvailability`, `electricityAvailability`, `landType`, `leaseDuration`, `rentalPrice`, `pricePeriod` (`month` | `season` | `year`), `images[]`, `description`, `isAvailable`.
- **Indexes**: Text (`title`, `location`, `soilType`, `district`, `state`), `{ isAvailable: 1, rentalPrice: 1, acreage: 1 }`, `{ landowner: 1, createdAt: -1 }`.

### 6. `leases` (`Lease.js`)
- `land` (ObjectId → `Land`), `farmer` (ObjectId → `User`), `landowner` (ObjectId → `User`), `durationMonths`, `proposedStartDate`, `intendedCrop`, `message`, `status` (`Pending`, `Approved`, `Rejected`, `Active`, `Completed`, `Cancelled`), `landownerNote`.
- **Indexes**: `{ farmer: 1, status: 1 }`, `{ landowner: 1, status: 1 }`.

### 7. `complaints` (`Complaint.js`)
- `complaintId` (unique `CMP-...`), `user` (ObjectId → `User`), `userRole`, `subject`, `category`, `description`, `status` (`Submitted`, `Under Review`, `Resolved`, `Rejected`, plus legacy `Open`/`In Review`/`Closed`), `adminResponse`, `resolvedAt`.
- **Indexes**: `{ user: 1, createdAt: -1 }`, `{ status: 1, createdAt: -1 }`.
