# Puja E-Commerce Platform - Backend API

This is the production-ready backend API service for the Puja E-Commerce Platform. It provides user management, category/product cataloging, and puja package customization APIs.

## Tech Stack
- **Node.js** & **Express.js** (Web Server Framework)
- **PostgreSQL** (Hosted on Neon DB)
- **Prisma ORM** (Database Client & Schema Migration)
- **Zod** (Input Validation)
- **JWT** (Authentication)
- **Helmet** & **CORS** (Server Security)
- **Morgan** (Logging)

## Pr###
backend/
├── prisma/
│   └── schema.prisma       # Database schema definition
├── src/
│   ├── config/             # Config files (Prisma, database)
│   ├── controllers/        # HTTP Request Handlers
│   ├── middleware/         # Custom express middleware (error handler, auth, validation)
│   ├── repositories/       # Direct DB access layer
│   ├── routes/             # API Endpoints definition
│   ├── services/           # Business logic layer
│   ├── utils/              # Helper utilities
│   ├── validators/         # Zod schemas for request validation
│   ├── app.js              # Express app setup
│   └── server.js           # Server startup script
├── uploads/                # Local uploaded files (S3 integration later)
├── package.json
└── README.md
```

## Getting Started

### Prerequisites
- Node.js (v16+)
- npm or yarn

### Installation
1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables in `.env`:
   ```env
   PORT=5000
   NODE_ENV=development
   DATABASE_URL="postgresql://neondb_owner:npg_Si3uGtc8qhDW@ep-crimson-lab-aqpvgqgc.c-8.us-east-1.aws.neon.tech/neondb?sslmode=require"
   JWT_SECRET="your_secret_key"
   JWT_EXPIRES_IN=7d
   ```

3. Sync/Generate Prisma Schema:
   ```bash
   npx prisma generate
   npx prisma db push
   ```

4. Run the Dev Server:
   ```bash
   npm run dev
   ```

## API Endpoint Reference

### Authentication (`/api/v1/auth`)
- `POST /signup` - Register a new user (`USER` or `ADMIN`)
- `POST /login` - Login with credentials to obtain a JWT
- `GET /me` - Retrieve user profile details (requires authentication)

### Categories (`/api/v1/categories`)
- `GET /` - Retrieve all categories
- `GET /:id` - Retrieve category by ID
- `GET /slug/:slug` - Retrieve category by Slug
- `POST /` - Create a Category (requires Admin authentication)
- `PUT /:id` - Update a Category (requires Admin authentication)
- `DELETE /:id` - Delete a Category (requires Admin authentication)

### Products (`/api/v1/products`)
- `GET /` - Retrieve paginated products with query filters (search, category, range)
- `GET /:id` - Retrieve product by ID
- `GET /slug/:slug` - Retrieve product by Slug
- `POST /` - Create a Product (requires Admin authentication)
- `PUT /:id` - Update a Product (requires Admin authentication)
- `DELETE /:id` - Delete a Product (requires Admin authentication)
