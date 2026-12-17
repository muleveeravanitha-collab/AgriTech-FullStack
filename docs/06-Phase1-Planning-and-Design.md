# Phase 1 – Planning and Design Document

## 1. Problem Statement
Smallholder farmers frequently lose margin to intermediaries, lack visibility into wholesale demand from shops, juice businesses, and goshalas, and struggle to discover fertile agricultural land for seasonal expansion.

## 2. Design Objectives
- Unified MERN architecture with strict separation between public discovery, authenticated buyer/seller workflows, and admin governance.
- Clean green-and-harvest visual system (`Forest Green`, `Fresh Leaf Green`, `Cream/Light Green`, `Warm Yellow`, `Dark Charcoal`) for readability and agricultural identity.
- Seven-collection MongoDB schema (`User`, `Produce`, `Deal`, `Order`, `Land`, `Lease`, `Complaint`) linked via `ObjectId` references and indexed for search and aggregation.

## 3. Architecture & UI Decisions
- **Multi-farmer Order Splitting**: A single buyer checkout containing items from multiple farmers automatically generates separate per-farmer `Order` documents so each farmer controls their own fulfillment lifecycle.
- **Role-Aware Dashboards**: Buyers share a modular `BuyerWorkspace` component parameterized by role config (`Customer`, `Agricultural Shop`, `Juice Business`, `Goshala`), avoiding duplicated UI logic.
- **Lightweight 3D Visual**: `AgriHero3D.jsx` renders an interactive Three.js agricultural scene on the homepage without blocking data fetching.
