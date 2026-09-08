# 🕉️ Puja E-Commerce Platform - Complete Setup & Architecture Guide

> **Recovery Documentation**: This document restores all setup, configuration, deployment, and architecture instructions for the Puja E-Commerce ecosystem.

---

## 1. System Architecture Overview

```
                          ┌─────────────────────────────┐
                          │    Flutter Mobile App       │
                          │   (Android, iOS, Web)       │
                          └──────────────┬──────────────┘
                                         │
                                         │ REST API
                                         ▼
┌─────────────────────────┐       ┌─────────────────────────────┐       ┌─────────────────────────┐
│   React Admin Web App   │──────▶│   Express.js Backend API    │──────▶│ Neon PostgreSQL DB      │
│   (Vite + Material UI)  │       │   (Hosted on Render)        │       │ (1,300+ catalog items)  │
│   (Hosted on Vercel)    │       └──────────────┬──────────────┘       └─────────────────────────┘
└─────────────────────────┘                      │
                                                 │ Image Storage
                                                 ▼
                                  ┌─────────────────────────────┐
                                  │   Cloudinary Media CDN      │
                                  └─────────────────────────────┘
```

| Component | Technology | Hosting / Platform | Directory |
| :--- | :--- | :--- | :--- |
| **Backend API** | Node.js, Express, Prisma ORM | Render | [`backend/`](file:///c:/MCA4/PujaEcom/backend) |
| **Database** | PostgreSQL | Neon Serverless Postgres | Cloud Managed |
| **Admin Portal** | React 19, Vite, MUI, Zustand | Vercel | [`frontend/`](file:///c:/MCA4/PujaEcom/frontend) |
| **User Mobile App** | Flutter 3.x, Provider, Material 3 | Android / iOS / Web / Windows | [`mobile/`](file:///c:/MCA4/PujaEcom/mobile) |
| **Image Storage** | Cloudinary / AWS S3 | Cloudinary | Cloud Managed |

---

## 2. Backend Setup (`backend/`)

### Prerequisites
- Node.js (v18+)
- npm or yarn

### Configuration (`backend/.env`)
Create or verify the `backend/.env` file with the following variables:
```env
PORT=5000
NODE_ENV=development

# Database Connection (Neon PostgreSQL)
DATABASE_URL="postgresql://<user>:<password>@<host>/<database>?sslmode=require&connect_timeout=30&pool_timeout=30"

# JWT Authentication
JWT_SECRET="your_jwt_secret_key"
JWT_EXPIRES_IN="7d"

# Media Storage Provider (cloudinary, s3, or local)
STORAGE_PROVIDER=cloudinary
CLOUDINARY_CLOUD_NAME=denptphvv
CLOUDINARY_API_KEY=131278783586929
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

# CORS Allowed Origins (Comma-separated for multiple origins)
ALLOWED_ORIGINS=http://localhost:5173,https://your-admin-app.vercel.app
```

### Installation & Execution
Navigate to the backend directory:
```bash
cd backend
npm install
```

Generate Prisma ORM client:
```bash
npx prisma generate
```

Start Development Server (with auto-reload):
```bash
npm run dev
```
> Server runs on `http://localhost:5000`  
> Interactive Swagger API Documentation: `http://localhost:5000/api-docs`

### Database Seeding & Credentials
To populate or refresh the database with categories, default products, and test accounts:
```bash
npm run seed
```

**Default Seeded Accounts:**
- **Admin**: `admin@pujaapp.com` / `Admin@123`
- **Secondary Admin**: `neelanjanv08@gmail.com` / `Admin@123`
- **Customer User**: `user@pujaapp.com` / `User@123`

### Deploying Backend to Render
The repository is pre-configured with [`render.yaml`](file:///c:/MCA4/PujaEcom/render.yaml).
1. Go to [Render Dashboard](https://dashboard.render.com).
2. Create a **New Web Service** pointing to this GitHub repository.
3. Configure settings:
   - **Root Directory**: `backend`
   - **Environment**: `Node`
   - **Build Command**: `npm install && npx prisma generate && npx prisma migrate deploy`
   - **Start Command**: `npm start`
4. Add the Environment Variables in Render:
   - `DATABASE_URL`: Your Neon Postgres connection string
   - `JWT_SECRET`: A secure random key
   - `STORAGE_PROVIDER`: `cloudinary`
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
   - `ALLOWED_ORIGINS`: Your Vercel frontend URL (e.g. `https://your-app.vercel.app`)

---

## 3. Admin Dashboard Setup (`frontend/`)

### Prerequisites
- Node.js (v18+)

### Configuration (`frontend/.env`)
Create or verify the `frontend/.env` file:
```env
# Local development:
VITE_API_URL=http://localhost:5000/api/v1

# Production (pointing to Render):
# VITE_API_URL=https://your-backend.onrender.com/api/v1
```

### Installation & Running Locally
```bash
cd frontend
npm install
npm run dev
```
> Open `http://localhost:5173` in your browser.  
> Log in with `admin@pujaapp.com` and `Admin@123`.

### Production Build Test
```bash
npm run build
```
Build output is generated in `frontend/dist/`.

### Deploying Frontend to Vercel
[`frontend/vercel.json`](file:///c:/MCA4/PujaEcom/frontend/vercel.json) is already set up for Single Page Application (SPA) client-side routing.
1. Go to [Vercel Dashboard](https://vercel.com) and click **Add New Project**.
2. Import this GitHub repository.
3. In Project Settings:
   - **Root Directory**: Select `frontend` (Click *Edit* and select the `frontend` folder).
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. In **Environment Variables**:
   - `VITE_API_URL`: `https://your-backend-app.onrender.com/api/v1`
5. Click **Deploy**.

---

## 4. Mobile User App Setup (`mobile/`)

### Prerequisites
- Flutter SDK (3.x+) & Dart (3.x+)
- Android Studio / VS Code with Flutter Extension
- (Optional) Chrome for web testing

### Installation
Navigate to the mobile directory:
```bash
cd mobile
flutter pub get
```

Verify the project integrity:
```bash
flutter analyze
```

### Running the App
1. **Running on Chrome Web**:
   ```bash
   flutter run -d chrome
   ```

2. **Running on Android Emulator / Physical Device**:
   ```bash
   flutter run
   ```
   *(Ensure an Android emulator is open or a USB debugging device is plugged in)*

3. **Connecting to Production vs Local Backend**:
   By default, [`mobile/lib/services/api_service.dart`](file:///c:/MCA4/PujaEcom/mobile/lib/services/api_service.dart) automatically handles:
   - **Android Emulator**: Uses `http://10.0.2.2:5000/api/v1` (maps to computer localhost).
   - **Web / iOS**: Uses `http://localhost:5000/api/v1`.
   
   To point the app directly to your live **Render** backend, pass `--dart-define`:
   ```bash
   flutter run --dart-define=API_BASE_URL=https://your-backend.onrender.com/api/v1
   ```

4. **Note for Windows Desktop Execution**:
   If running target `windows`, Windows requires **Developer Mode** enabled in `ms-settings:developers` to create plugin symlinks. (Not needed for Android or Web).

---

## 5. Summary of Quick Commands

| Task | Command |
| :--- | :--- |
| **Start Backend** | `cd backend && npm run dev` |
| **Start Admin Portal** | `cd frontend && npm run dev` |
| **Run Mobile App (Web)** | `cd mobile && flutter run -d chrome` |
| **Run Mobile App (Android)** | `cd mobile && flutter run` |
| **Prisma Studio (Visual DB)**| `cd backend && npx prisma studio` |
