# 🕌 Taj Mahal Journeys — Full Stack Website

Tour & Travel dynamic website with Node.js + Express + MongoDB backend and a premium Admin Dashboard.

---

## 📁 Project Structure

```
taj-mahal-journeys/
├── backend/          ← Node.js + Express + MongoDB API
│   ├── server.js     ← Main entry point
│   ├── .env.example  ← Copy this to .env
│   ├── models/       ← Mongoose schemas
│   ├── controllers/  ← Route logic
│   ├── routes/       ← API routes
│   ├── middleware/   ← Auth, upload, error handling
│   └── utils/        ← Slug helper, seed script
├── frontend/         ← Public website (served by backend)
│   ├── index.html
│   ├── category-page.html
│   ├── itinerary-page.html
│   ├── style.css
│   ├── images/
│   └── js/           ← Dynamic API loaders
└── admin/            ← Dashboard (served at /admin)
    ├── index.html
    ├── css/admin.css
    └── js/
        ├── admin-api.js
        └── admin.js
```

---

## ⚙️ Prerequisites

- Node.js 18+
- MongoDB (local: `mongodb://127.0.0.1:27017/tajmahaljourneys` **or** MongoDB Atlas)

---

## 🚀 Setup (Step by Step)

### 1. Install dependencies

```bash
cd backend
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env`:
```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/tajmahaljourneys
JWT_SECRET=your_long_random_secret_here
ADMIN_EMAIL=admin@tajmahaljourneys.com
ADMIN_PASSWORD=YourSecurePassword123
```

### 3. Seed the database (creates admin + sample data)

```bash
node utils/seed.js
```

You'll see:
```
✅ Admin created -> email: admin@tajmahaljourneys.com / password: YourSecurePassword123
✅ Categories ready
✅ Sample itinerary created
```

### 4. Start the server

```bash
npm start
```
**or for development with auto-reload:**
```bash
npm run dev
```

### 5. Open in browser

| URL | Page |
|-----|------|
| `http://localhost:5000` | Public website (Home) |
| `http://localhost:5000/category-page.html` | Category listing |
| `http://localhost:5000/itinerary-page.html?slug=same-day-taj-mahal-tour-from-delhi` | Itinerary detail |
| `http://localhost:5000/admin` | **Admin Dashboard** |

---

## 🔐 Admin Login

Use the credentials you set in `.env` (default after seed):
- Email: `admin@tajmahaljourneys.com`
- Password: `Admin@12345` *(change this!)*

---

## 🛠 Admin Dashboard Features

| Feature | Details |
|---------|---------|
| **Dashboard** | Stats overview, recent itineraries, quick actions |
| **Itineraries** | Add / Edit / Delete tours with full content editor |
| **Categories** | Add / Edit / Delete categories |
| **SEO Manager** | Page title, description, keywords, OG tags per page |
| **Settings** | Update name, change password |
| **Image Upload** | Upload card images, gallery images |
| **Responsive** | Works on desktop & mobile |

---

## 🌐 API Endpoints

### Auth
- `POST /api/auth/login`
- `GET  /api/auth/me` *(protected)*
- `POST /api/auth/logout`
- `PUT  /api/auth/profile` *(protected)*
- `PUT  /api/auth/change-password` *(protected)*

### Itineraries
- `GET    /api/itineraries` — list (public)
- `GET    /api/itineraries/:slug` — single (public)
- `POST   /api/itineraries` *(protected)*
- `PUT    /api/itineraries/:id` *(protected)*
- `DELETE /api/itineraries/:id` *(protected)*
- `GET    /api/itineraries/stats/summary` *(protected)*

### Categories
- `GET    /api/categories`
- `GET    /api/categories/:slug`
- `POST   /api/categories` *(protected)*
- `PUT    /api/categories/:id` *(protected)*
- `DELETE /api/categories/:id` *(protected)*

### SEO
- `GET /api/seo`
- `PUT /api/seo/:page` *(protected)* — pages: `home`, `category-page`, `itinerary-page`, `global`

### Upload
- `POST /api/upload` *(protected)* — single image
- `POST /api/upload/multiple` *(protected)* — up to 10 images

---

## 📦 Deploy to VPS / cPanel

1. Upload the `taj-mahal-journeys` folder
2. Set `.env` with your MongoDB Atlas URI
3. Run `npm install` & `node utils/seed.js`
4. Start with PM2: `pm2 start backend/server.js --name tajmahal`
5. Point your domain's nginx/apache to `localhost:5000`

---

Built with ❤️ — Taj Mahal Journeys Studio
