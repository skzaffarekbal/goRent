# GoRent

**Smart vehicle booking, made simple.**

GoRent is a full-stack car rental platform built with React, TypeScript, GraphQL (Apollo Server & Client), and MongoDB. It provides an end-to-end rental experience—from location-based car search with interactive Google Maps and real-time availability checking to Stripe checkout, PDF invoice generation, and a real-time admin dashboard.

---

## Live Demo & Screenshots

> **Live Demo:** https://gorent-yi7k.onrender.com/  
> **Architecture Deep-Dive:** See [ARCHITECTURE.md](./ARCHITECTURE.md) for system design, GraphQL/WebSocket communication, auth/permissions, and end-to-end flows.

<table>
  <tr>
    <td align="center"><strong>Home & Map Search</strong></td>
    <td align="center"><strong>Car Details & Booking</strong></td>
  </tr>
  <tr>
    <td><img src="https://github.com/user-attachments/assets/a046e97a-ee50-4834-b0b0-d79ff6fac325" alt="Home and Map Search" width="100%" /></td>
    <td><img src="https://github.com/user-attachments/assets/ae957e83-8bda-4645-a80a-0198337fa085" alt="Car Details and Booking" width="100%" /></td>
  </tr>
  <tr>
    <td align="center"><strong>Admin Dashboard</strong></td>
    <td align="center"><strong>PDF Invoice</strong></td>
  </tr>
  <tr>
    <td><img src="https://github.com/user-attachments/assets/57c776aa-3d7a-48ef-bc08-4ca6aa3fc400" alt="Admin Dashboard" width="100%" /></td>
    <td><img src="https://github.com/user-attachments/assets/a56f7f61-3b62-47a7-93d4-361769df486b" alt="PDF Invoice" width="100%" /></td>
  </tr>
</table>

---

## Tech Stack

### Frontend

- **Framework & Build:** React 19, TypeScript, Vite 8
- **Styling & UI:** Tailwind CSS v4, shadcn/ui, Radix UI, Lucide React, Sonner
- **State & Data Fetching:** Apollo Client v4 (`@apollo/client`, `graphql-ws` for subscriptions)
- **Routing & Forms:** React Router v7, React Hook Form, Zod (Form Validation)
- **Charts & PDF:** Recharts, `jspdf`, `html2canvas-pro`

### Backend

- **Runtime & Server:** Node.js, Express 5, TypeScript
- **GraphQL:** Apollo Server v5, `@as-integrations/express5`, `graphql-shield`, `graphql-middleware`, `graphql-subscriptions`, `graphql-ws`
- **Auth & Security:** JWT (`jsonwebtoken`), `bcryptjs`, `cookie-parser`, CORS
- **Background Jobs:** `node-cron`

### Database

- **MongoDB** with **Mongoose** (`Car`, `User`, `Booking`, `Review`, `Coupon`, `Faq` models)

### External APIs & Services

- **Stripe** — Checkout sessions & webhook handling
- **Cloudinary** — Car & user avatar image uploads
- **Google Maps** — `@googlemaps/js-api-loader` (frontend) & `node-geocoder` (backend)
- **Nodemailer** — Transactional emails (password reset)

---

## Architecture & Folder Structure

```text
goRent/
├── client/                     # React + Vite frontend
│   ├── src/
│   │   ├── apollo/             # Apollo Client setup & reactive vars
│   │   ├── components/         # UI, car, booking, coupon, review, map, admin, invoice
│   │   ├── graphql/            # Queries, mutations, and subscriptions
│   │   ├── utils/              # Helpers & formatters
│   │   ├── zod-schemas/        # Form validation schemas
│   │   └── App.tsx             # Lazy-loaded routes & subscription listener
│   └── vite.config.ts
├── server/                     # Express + Apollo Server backend
│   ├── apollo/                 # Apollo Server, WebSocket server, PubSub
│   ├── config/                 # MongoDB connection
│   ├── controllers/            # Business logic
│   ├── graphql/
│   │   ├── resolvers/          # GraphQL resolvers
│   │   └── typeDefs/           # GraphQL schema definitions
│   ├── middlewares/            # Auth & graphql-shield permissions
│   ├── models/                 # Mongoose schemas
│   ├── seeder/                 # Database seeder script
│   ├── utils/                  # Cloudinary, geocoder, email, API filters
│   ├── worker/                 # Cron jobs
│   ├── env.ts                  # Root .env loader
│   └── app.ts                  # Express entry point
├── shared/                     # Shared TypeScript interfaces & constants (@gorent/shared)
├── .env.example                # Environment variable template
├── .nvmrc                      # Node.js version (v24.18.0)
└── README.md
```

---

## Key Features

- **Car Discovery & Filtering:** Search cars by keyword, location, date availability, category, brand, transmission, and fuel type, paired with an interactive Google Map (`HomeMap`).
- **Car Details & Reviews:** View car specs, image slider, FAQs, and user reviews with star ratings.
- **Booking & Coupons:** Date-range picker with booked-date blocking, coupon code validation & discount calculation, and Stripe Checkout integration.
- **User Account:** Registration, login, profile & avatar management, forgot/reset password via email, and booking history with downloadable PDF invoices (`Invoice`).
- **Admin Panel:** Protected routes for managing cars (create, update, delete, image uploads), bookings, users, reviews, FAQs, coupons, and viewing sales analytics (`Dashboard` with `Recharts`) plus real-time `newBookingAlert` toast notifications via GraphQL Subscriptions.
- **Form Validation:** Type-safe form handling and schema validation across auth, car management, FAQs, coupons, and reviews powered by **React Hook Form** and **Zod** (`client/src/zod-schemas/`).

---

## Prerequisites & Local Setup

- **Node.js** `v24.18.0` (see `.nvmrc`)
- **MongoDB** (local or MongoDB Atlas)
- **Stripe**, **Cloudinary**, **Google Maps**, and **SMTP** (e.g., Mailtrap) accounts

### 1. Clone the repository

```bash
git clone https://github.com/skzaffarekbal/goRent.git
cd goRent
```

### 2. Install dependencies & build shared package

```bash
# Build shared types
cd shared && npm install && npm run build

# Install server dependencies
cd ../server && npm install ../shared && npm install

# Install client dependencies
cd ../client && npm install ../shared && npm install
```

### 3. Configure environment variables

Create a `.env` file in the **root** directory (both `client/vite.config.ts` and `server/env.ts` are configured to read from the root `.env`):

```env
# ----------------------- Backend ENV --------------------------
PORT=4000
NODE_ENV=development

FRONTEND_URL=http://localhost:3000

JWT_SECRET=your_jwt_secret
JWT_TOKEN_EXPIRES=30d
COOKIE_EXPIRES=30

MONGO_DB_URL=mongodb+srv://username:password@cluster.mongodb.net/gorent?retryWrites=true&w=majority
PROD_MONGO_DB_URL=mongodb+srv://username:password@cluster.mongodb.net/gorent?retryWrites=true&w=majority

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

SMTP_HOST=sandbox.smtp.mailtrap.io
SMTP_PORT=2525
SMTP_USER=your_smtp_user
SMTP_PASSWORD=your_smtp_password
FROM_NAME=GoRent
FROM_EMAIL=noreply@gorent.com

STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_stripe_webhook_secret

GOOGLE_MAPS_API_KEY=your_server_google_maps_key

# ----------------------- Frontend ENV --------------------------
VITE_GRAPHQL_URI=http://localhost:4000/graphql
VITE_GRAPHQL_WS_URI=ws://localhost:4000/graphql
VITE_GOOGLE_MAP_API_KEY=your_client_google_maps_key
VITE_GOOGLE_MAP_ID=your_google_map_id
VITE_ROOT_ADMIN_ID=your_root_admin_user_id
```

### 4. Run development servers

Open two terminals:

```bash
# Terminal 1: Start Backend (http://localhost:4000)
cd server
npm run dev
```

```bash
# Terminal 2: Start Frontend (http://localhost:3000)
cd client
npm run dev
```

_(Optional)_ Seed sample data:

```bash
cd server
npm run seeder
```

---

## API Reference

| Endpoint               | Protocol / Method   | Description                                                                 |
| :--------------------- | :------------------ | :-------------------------------------------------------------------------- |
| `/graphql`             | `POST` / `GET`      | GraphQL API for Cars, Users, Bookings, Reviews, Coupons, FAQs, and Payments |
| `/graphql`             | `WS` (`graphql-ws`) | GraphQL Subscriptions (`newBookingAlert` for real-time admin notifications) |
| `/api/payment/webhook` | `POST`              | Stripe webhook endpoint (`checkout.session.completed`)                      |
| `/{*splat}`            | `GET`               | Serves `client/dist/index.html` in production for client-side routing       |

---

## Deployment (Render)

The project is configured to deploy as a single web service on **Render** (serving the built React app from Express in production):

- **Build Command:** `npm run build` (from `server/`, which builds `shared`, `client`, and `server` with `--include=dev`)
- **Start Command:** `npm start` (runs `NODE_ENV=production node dist/app.js` from `server/`)
- **Environment:** Add all variables from `.env.example` in Render's **Environment** tab, set `NODE_ENV=production`, and set `FRONTEND_URL` and `VITE_*` URLs to your Render domain.

---

## License

This project is licensed under the **ISC** License.
