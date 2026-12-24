# GoRent Architecture

This document explains the overall architecture of GoRent, how the frontend and backend communicate, how authentication and authorization work, and how core user flows operate end-to-end.

---

## 1. Overall Architecture

GoRent is structured as a three-package TypeScript workspace:

```text
client/ (React 19 + Vite + Apollo Client)
   │
   ├── HTTP (POST /graphql) ──────────► server/ (Express 5 + Apollo Server v5)
   ├── WebSocket (WS /graphql) ───────►   ├── graphql-shield (permissions)
   │                                      ├── Controllers & Mongoose Models ──► MongoDB
   │                                      ├── External Services (Stripe, Cloudinary, Google Maps, Nodemailer)
   │                                      └── node-cron (scheduled background tasks)
   └── Static SPA (dist/index.html) ◄─── Served by Express in production

shared/ (@gorent/shared)
   └── Shared TypeScript interfaces & constants consumed by both client and server
```

- **`shared/` (`@gorent/shared`):** Holds shared TypeScript interfaces (`ICar`, `IUser`, `IBooking`, `IReview`, `ICoupon`, `IFaq`) and constants (`CarBrand`, `CarCategories`, `CarStatus`, `UserRoles`, etc.) so frontend and backend stay type-aligned.
- **`server/`:** An Express 5 application hosting Apollo Server v5 at `/graphql`, a `graphql-ws` WebSocket server for real-time subscriptions, a REST endpoint (`/api/payment/webhook`) for Stripe webhooks, and static file serving for `client/dist` in production.
- **`client/`:** A React 19 single-page application (SPA) using Vite 8, React Router v7 (with `React.lazy` route-level code splitting), Tailwind CSS v4, shadcn/ui, and Apollo Client v4.

---

## 2. Frontend–Backend Communication

1. **GraphQL over HTTP (`/graphql`):**
   - Queries and mutations are sent from Apollo Client to Express + Apollo Server (`@as-integrations/express5`).
   - Requests include `credentials: 'include'` so HTTP-only authentication cookies are sent automatically.
2. **GraphQL Subscriptions over WebSocket (`ws://` / `wss://` at `/graphql`):**
   - `graphql-ws` (`useServer` on the backend, `GraphQLWsLink` on the frontend) maintains a persistent WebSocket connection.
   - When a new booking is created, `booking.controller.ts` publishes a `NEW_BOOKING` event via `pubsub.publish(...)`.
   - `App.tsx` subscribes to `NEW_BOOKING_SUBSCRIPTION` (`newBookingAlert`) and displays a real-time toast notification to logged-in admin users.
3. **REST Webhook (`/api/payment/webhook`):**
   - Stripe sends `checkout.session.completed` events directly to `/api/payment/webhook` with raw request body verification (`STRIPE_WEBHOOK_SECRET`) to finalize paid bookings.

---

## 3. Authentication & Protected Features

### Backend
- **JWT in HTTP-only Cookies:** On login/register, `user.controller.ts` signs a JWT (`JWT_SECRET`) and sets it as an `httpOnly` cookie (`token`).
- **GraphQL Context:** On every `/graphql` request, `apolloServer.ts` reads `req.cookies?.token`, verifies it with `jwt.verify`, loads the `User` from MongoDB, and attaches `user` to the GraphQL context.
- **Authorization (`graphql-shield`):** `server/middlewares/permissions.ts` wraps the executable GraphQL schema via `applyMiddleware`, enforcing `allow` (public queries/auth mutations), `isAuthenticated` (logged-in user operations), and `and(isAuthenticated, isAdmin)` (admin-only CRUD & dashboard stats) at the resolver level.

### Frontend
- **Reactive State (`userVar`):** Apollo Client's `userVar` reactive variable stores the current user's session state across the app.
- **Route Guards (`ProtectedRoute.tsx`):** Wraps private routes (`/me/profile`, `/me/bookings`, `/booking/:id/payment_method`, `/booking/invoice/:id`) and admin routes (`/admin/*` with `requiredRoles={['admin']}`), redirecting unauthenticated or unauthorized users.

---

## 4. End-to-End Flows

### Rental Listings & Search
1. `Home.tsx` and `Search.tsx` read URL search parameters (`query`, `category`, `brand`, `transmission`, `fuelType`, `location`, `startDate`, `endDate`, `page`).
2. `GET_ALL_CARS` fetches matching cars and pagination metadata from MongoDB via `APIFilters`.
3. `HomeMap.tsx` renders car coordinates as interactive Google Maps markers with price badges and info windows.

### Booking, Coupons & Payment
1. On `CarDetails.tsx`, `GET_CAR_BY_ID` fetches car details, reviews, and already-booked dates (`getCarBookedDates`).
2. In `BookingForm.tsx`, the user selects available dates (`CarDatePicker`) and optionally applies a coupon (`CouponCard.tsx` → `GET_COUPON_DETAILS`).
3. Submitting creates a booking (`CREATE_BOOKING_MUTATION`), triggers `NEW_BOOKING` PubSub for admins, and navigates to `PaymentMethod.tsx`.
4. Choosing **Card** calls `STRIPE_CHECKOUT_SESSION_MUTATION` and redirects to Stripe Checkout; upon completion, Stripe calls `/api/payment/webhook` to mark the booking as paid.
5. **Background Cleanup (`cronWorker.ts`):** A `node-cron` job runs on server startup and every hour (`0 * * * *`) to automatically mark `pending` bookings older than 6 hours as `cancelled`, freeing up those dates.
6. Users can view their bookings in `MyBookings.tsx` and download a PDF invoice in `Invoice.tsx` (generated client-side on demand with `html2canvas-pro` and `jspdf`).
