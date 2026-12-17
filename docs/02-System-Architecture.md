# System Architecture Documentation

## 1. High-Level Architecture

```mermaid
flowchart LR
    Client["React + Vite + Tailwind + Three.js\n(client/)"] -->|HTTPS / REST + JWT| API["Express.js REST API\n(server/server.js)"]
    API --> Security["Helmet + CORS + Rate Limiter\n+ Sanitizer + Multer"]
    Security --> Controllers["Controllers & RBAC Middleware"]
    Controllers -->|Mongoose ODM| MongoDB[("MongoDB 9.0 Database\n(agritech)")]
    Controllers -->|Local /uploads or Cloudinary| Storage["Image Media Storage"]
```

## 2. Layered Backend Design
1. **Routes (`server/routes/*.js`)**: Map REST resources (`/api/auth`, `/api/users`, `/api/produce`, `/api/deals`, `/api/orders`, `/api/lands`, `/api/leases`, `/api/complaints`, `/api/stats`, `/api/admin`) and attach authentication, role authorization, rate limiting, and upload middleware.
2. **Middleware (`server/middleware/*.js`)**:
   - `authMiddleware.js`: Verifies JWT bearer tokens and ensures account `isActive === true`.
   - `roleMiddleware.js`: Enforces `authorize(...roles)` RBAC checks.
   - `securityMiddleware.js`: Applies sliding-window auth rate limiting and strips `$` / `.` MongoDB injection keys.
   - `errorMiddleware.js`: Centralized 404 and Mongoose/Multer error formatting without leaking production stack traces.
3. **Controllers (`server/controllers/*.js`)**: Implement business validation, atomic stock updates, aggregations, and response formatting.
4. **Models (`server/models/*.js`)**: Enforce schema validation, pre-save hooks, virtuals, and database indexes.

## 3. Frontend Architecture
- **Context Layer**: `AuthContext` (session persistence & role redirect), `CartContext` (localStorage-backed cart state), `ToastContext` (action feedback).
- **Layout Layer**: `PublicLayout` (Navbar + Footer) and `DashboardLayout` (role-specific Sidebar + quick cart access).
- **Protected Routing**: `ProtectedRoute` restricts dashboards and authenticated pages (`/orders`, `/leases`, `/complaints`, `/profile`) by `allowedRoles`.
