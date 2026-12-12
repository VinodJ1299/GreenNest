# GreenNest

**GreenNest** is an Online Nursery & Gardening Services Platform built with the MERN stack.

---

## Technology Stack

### Frontend (`client/`)
- **React.js** (with **Vite**)
- **Tailwind CSS** (`@tailwindcss/vite`)
- **React Router DOM**
- **Axios**
- **Lucide React**

### Backend (`server/`)
- **Node.js** & **Express.js**
- **MongoDB** & **Mongoose**
- **CORS**, **Cookie Parser**, **dotenv**
- **bcryptjs**, **jsonwebtoken**, **express-validator**
- **nodemon** (development)

---

## Folder Structure

```text
GreenNest/
├── client/                 # React + Vite frontend
│   ├── src/
│   │   ├── assets/         # Images, icons, static assets
│   │   ├── components/     # Reusable UI components
│   │   ├── context/        # React Context providers
│   │   ├── hooks/          # Custom React hooks
│   │   ├── layouts/        # Page layout wrappers
│   │   ├── pages/          # Page-level components
│   │   ├── routes/         # React Router route definitions
│   │   ├── services/       # Axios API client & service calls
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/                 # Node.js + Express backend
│   ├── config/             # Database and app configuration
│   ├── controllers/        # Route handler logic
│   ├── middleware/         # Custom Express middleware (error handling, etc.)
│   ├── models/             # Mongoose schemas & models
│   ├── routes/             # Express route definitions
│   ├── services/           # Business logic services
│   ├── utils/              # Helper utilities
│   ├── .env.example        # Environment variable template
│   ├── package.json
│   └── server.js           # Backend entry point
├── .gitignore
├── package.json            # Root convenience scripts
└── README.md
```

---

## Installation Instructions

1. **Install backend dependencies:**
   ```bash
   cd server
   npm install
   ```

2. **Install frontend dependencies:**
   ```bash
   cd client
   npm install
   ```

   Or from the project root:
   ```bash
   npm run install:all
   ```

---

## Environment Configuration

1. Copy the example environment file in `server/`:
   ```bash
   cp server/.env.example server/.env
   ```

2. Update `server/.env` with your local values:
   ```env
   PORT=5001
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/greennest
   CLIENT_URL=http://localhost:5173
   JWT_SECRET=your_super_secret_jwt_key_here
   ```

> **Note:** Never commit `.env` files or real credentials to Git.

---

## Running the Application

### Backend Startup
```bash
cd server
npm run dev       # Development (with nodemon auto-reload)
# or
npm start         # Production
```
- API runs at: `http://localhost:5001`
- Health check endpoint: `GET http://localhost:5001/api/health`

### Frontend Startup
```bash
cd client
npm run dev       # Development server
# or
npm run build     # Production build
```
- Frontend runs at: `http://localhost:5173`

### Root Scripts (Optional)
From the `GreenNest/` root directory:
- `npm run dev:server` — start backend in development mode
- `npm run dev:client` — start frontend in development mode
- `npm run build` — build frontend for production
- `npm start` — start backend in production mode
