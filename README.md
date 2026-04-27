# LocalBizConnect

  A full-stack marketplace platform connecting users with local service providers and product vendors.

  ## What It Does

  LocalBizConnect has two main flows:

  **Service Flow** — Book home service professionals:
  - Plumbers, Electricians, Carpenters
  - Browse vendor cards with ratings and availability
  - Submit a booking with date, time, and job description
  - Track booking status (Pending → Confirmed → Completed)

  **Product Flow** — Shop daily essentials:
  - Groceries, Medicine, Food (from local restaurants)
  - Browse shops/vendors with product listings
  - Add to cart, manage quantities, checkout
  - Track order status and history

  ## Project Structure

  ```
  LocalBizConnect/
  ├── client/               # React frontend (Vite + Tailwind CSS)
  │   ├── src/
  │   │   ├── components/   # UI components (Radix UI + shadcn-style)
  │   │   │   └── layout/   # App-wide layout and navigation
  │   │   ├── hooks/        # Custom React hooks (auth, toast, mobile)
  │   │   ├── lib/
  │   │   │   └── api/      # Generated API client (React Query hooks)
  │   │   └── pages/        # Route-level page components
  │   │       ├── auth/     # Login and Register pages
  │   │       ├── home.js   # Landing page with categories and vendors
  │   │       ├── category.js
  │   │       ├── vendor.js
  │   │       ├── booking.js
  │   │       ├── my-bookings.js
  │   │       ├── shop.js
  │   │       ├── cart.js
  │   │       └── orders.js
  │   ├── .env              # Frontend environment variables
  │   ├── index.html
  │   ├── vite.config.js
  │   └── package.json
  │
  └── backend/              # Express API (Node.js + MongoDB)
      ├── src/
      │   ├── models/       # Mongoose data models
      │   │   ├── User.js
      │   │   ├── Vendor.js
      │   │   ├── Booking.js
      │   │   ├── Product.js
      │   │   ├── CartItem.js
      │   │   └── Order.js
      │   ├── routes/       # Express route handlers
      │   │   ├── auth.js       # Register, login, logout, /me
      │   │   ├── vendors.js    # List and get vendors
      │   │   ├── services.js   # Book, list, and update bookings
      │   │   ├── products.js   # List products by vendor
      │   │   ├── cart.js       # Cart CRUD
      │   │   ├── orders.js     # Place and list orders
      │   │   └── categories.js # Category summary and vendor listing
      │   ├── lib/
      │   │   └── auth.js       # JWT sign, verify, and protect middleware
      │   ├── app.js            # Express app + MongoDB connection
      │   └── index.js          # Server entry point
      ├── .env              # Backend environment variables
      └── package.json
  ```

  ## Tech Stack

  | Layer      | Technology |
  |------------|-----------|
  | Frontend   | React 18, Vite, Tailwind CSS v4 |
  | Routing    | Wouter |
  | State      | React Query (TanStack Query) |
  | Forms      | React Hook Form + Zod |
  | UI         | Radix UI primitives |
  | Backend    | Express 5, Node.js (ESM) |
  | Database   | MongoDB + Mongoose |
  | Auth       | JWT (jsonwebtoken) + bcryptjs |

  ## Getting Started

  ### Prerequisites
  - Node.js 18+
  - MongoDB (local or Atlas)

  ---

  ### 1. Backend Setup

  ```bash
  cd backend
  npm install
  ```

  Open `backend/.env` and fill in your values:

  ```env
  PORT=5000
  MONGO_URL=mongodb://localhost:27017/localbizconnect
  JWT_SECRET=your_super_secret_jwt_key_here
  NODE_ENV=development
  ```

  Start the backend:

  ```bash
  npm run dev
  ```

  The API will be available at `http://localhost:5000`.

  ---

  ### 2. Client Setup

  ```bash
  cd client
  npm install
  npm run dev
  ```

  The frontend will be available at `http://localhost:3000`.

  ---

  ## API Reference

  All endpoints are prefixed with `/api`.

  ### Auth
  | Method | Endpoint | Auth | Description |
  |--------|----------|------|-------------|
  | POST | /auth/register | No | Create account |
  | POST | /auth/login | No | Login |
  | POST | /auth/logout | No | Logout |
  | GET | /auth/me | Yes | Get current user |

  ### Vendors
  | Method | Endpoint | Auth | Description |
  |--------|----------|------|-------------|
  | GET | /vendors | No | List all vendors (optional ?category=) |
  | GET | /vendors/:id | No | Get vendor by ID |

  ### Services (Bookings)
  | Method | Endpoint | Auth | Description |
  |--------|----------|------|-------------|
  | POST | /services/book | Yes | Create booking |
  | GET | /services/my-bookings | Yes | Get user's bookings |
  | PATCH | /services/bookings/:id/status | Yes | Update booking status |

  ### Products
  | Method | Endpoint | Auth | Description |
  |--------|----------|------|-------------|
  | GET | /products | No | List products by ?vendorId= |

  ### Cart
  | Method | Endpoint | Auth | Description |
  |--------|----------|------|-------------|
  | GET | /cart | Yes | Get user cart |
  | POST | /cart/add | Yes | Add item to cart |
  | DELETE | /cart/remove/:productId | Yes | Remove item |
  | DELETE | /cart/clear | Yes | Clear cart |

  ### Orders
  | Method | Endpoint | Auth | Description |
  |--------|----------|------|-------------|
  | POST | /orders | Yes | Place order from cart |
  | GET | /orders/my | Yes | Get user's orders |

  ### Categories
  | Method | Endpoint | Auth | Description |
  |--------|----------|------|-------------|
  | GET | /categories/summary | No | Category list with vendor counts |
  | GET | /categories/:category/vendors | No | Vendors by category |

  ---

  ## Environment Variables

  ### backend/.env
  | Variable | Description |
  |----------|-------------|
  | PORT | Port the API server listens on (default: 5000) |
  | MONGO_URL | MongoDB connection string |
  | JWT_SECRET | Secret key for signing JWT tokens (keep this private) |
  | NODE_ENV | development or production |

  ### client/.env
  | Variable | Description |
  |----------|-------------|
  | VITE_API_URL | Base URL of the backend API |

  ---

  ## Authentication

  The app uses JWT tokens stored in localStorage. After login or register, the token is automatically attached to all subsequent API requests via the `Authorization: Bearer <token>` header.

  ---

  ## Data Models

  ### User
  ```
  name, email, password (hashed), role (user|vendor)
  ```

  ### Vendor
  ```
  name, category, description, rating, reviewCount, imageUrl, location, priceRange, isAvailable, tags
  ```

  ### Booking
  ```
  userId, vendorId, date, time, description, status (pending|confirmed|completed|cancelled)
  ```

  ### Product
  ```
  name, price, description, imageUrl, vendorId, category, inStock, unit
  ```

  ### CartItem
  ```
  userId, productId, quantity
  ```

  ### Order
  ```
  userId, items[], total, status, deliveryAddress, notes
  ```
  