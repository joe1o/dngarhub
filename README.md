# DngarHub

DngarHub is a full-stack livestock and agriculture marketplace built with the MERN stack. It connects buyers, sellers, and vendors on a single platform where they can list, browse, and purchase animals and agriculture products with dedicated dashboards per role and real-time chat between users.

---

## Features

### Buyers
- Browse animal and product listings from the home page
- Filter by category, location, price, and mandi
- Add items to cart or favorites
- Place orders with **cash on delivery** or **online payment**
- View full order history and individual order details
- Real-time chat with sellers

### Sellers / Vendors
- Dashboard with listing stats and recent activity
- Create, edit, and delete animal or product listings
- Upload up to 5 images and 1 video per listing
- **AI-powered image analysis**: upload a photo and auto-fill the breed and estimated weight using Google Gemini
- Track orders placed by buyers
- View analytics for listing performance (views, sales)
- Manage seller profile

### Admins
- Full user management — view, ban, and unban accounts
- Moderate all listings (approve, reject, remove)
- Manage mandis (markets) — create, update, assign listings
- Generate and download **PDF and Excel reports** for sales, users, and listings

---

## AI Image Analysis

Sellers can click **Analyze with AI** while creating a listing to automatically identify the animal's breed and estimate its weight from the uploaded photo.

- **Endpoint**: `POST /api/ai/analyze` (requires seller auth)
- **Model**: Google Gemini via `@google/generative-ai`
- **Returns**: `breed`, `estimated_weight_kg`, `confidence_score`
- **Mock mode**: set `USE_MOCK_AI=true` in `server/.env` to skip API calls during development

---

## Tech Stack

**Frontend**
- React 19 + Vite
- React Router v7
- TailwindCSS v4
- Axios (cookie-based auth)
- Socket.io-client
- Framer Motion

**Backend**
- Node.js + Express
- MongoDB + Mongoose
- JWT authentication via HTTP-only cookies
- Socket.io (real-time chat)
- Cloudinary (image/video uploads)
- PDFKit + ExcelJS (report exports)
- Stripe (online payments)
- Google Gemini AI

---

## Project Structure

```
├── client/         # React SPA (Vite)
│   └── src/
│       ├── pages/
│       │   ├── shared/     # Home, Login, Signup, Chat
│       │   ├── buyer/      # Animal/Product detail, Cart, Orders, Mandis, etc.
│       │   ├── seller/     # Dashboard, Add/Edit listing, Analytics, etc.
│       │   └── admin/      # Users, Reports, Mandis, Listings management
│       ├── components/     # Shared UI components (Navbar, Sidebar, ProtectedRoute)
│       ├── context/        # AuthContext
│       └── services/       # Axios API helpers
│
└── server/         # Express REST API
    ├── controllers/        # Route handlers (auth, animals, products, orders, admin, ai, etc.)
    ├── models/             # Mongoose schemas (User, Animal, Product, Order, Cart, etc.)
    ├── routes/             # Express routers
    ├── middleware/         # Auth, role checks
    └── config/             # DB and Cloudinary connections
```

---

## Getting Started

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)
- A [Cloudinary](https://cloudinary.com) account
- A [Google AI Studio](https://ai.google.dev/) API key (for the AI feature)

### 1. Clone the repo

```bash
git clone https://github.com/joe1o/dngarhub.git
cd dngarhub
```

### 2. Set up environment variables

**Server** — copy and fill in `server/.env.example`:

```bash
cp server/.env.example server/.env
```

**Client** — copy and fill in `client/.env.example`:

```bash
cp client/.env.example client/.env
```

### 3. Install dependencies

```bash
cd server && npm install


cd client && npm install
```

### 4. Run the app

```bash
# Backend (runs on port 5000)
cd server && npm run dev

# Frontend (runs on port 5173)
cd client && npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## Environment Variables

### `server/.env`

| Variable | Description |
|---|---|
| `PORT` | Server port (default: `5000`) |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret key for signing JWT tokens |
| `JWT_EXPIRE` | Token expiry duration (e.g. `7d`) |
| `CLOUDINARY_CLOUD_NAME` | Your Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `GEMINI_API_KEY` | Google Gemini API key |
| `USE_MOCK_AI` | Set to `true` to skip real AI calls |
| `STRIPE_SECRET_KEY` | Stripe secret key (test mode) |
| `CLIENT_URL` | Frontend URL for CORS (default: `http://localhost:5173`) |

### `client/.env`

| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend base URL (default: `http://localhost:5000`) |
| `VITE_SOCKET_URL` | Socket.io server URL |

---

## User Roles

| Role | Access |
|---|---|
| `buyer` | Browse listings, cart, checkout, orders, chat |
| `seller` | All buyer access + seller dashboard, listing management |
| `vendor` | Same as seller |
| `admin` | Full platform access including user and content moderation |
