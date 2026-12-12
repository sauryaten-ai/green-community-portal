# Community Renewable Energy Awareness & Management Portal

A full-stack React + Express + MongoDB application based on the Green Mini Project Review 1 requirements.

## Features
- Responsive dashboard with community-level adoption metrics and charts
- Renewable energy Awareness Hub: solar, wind, biomass and hydro
- Scheme and subsidy guide (including PM Surya Ghar information)
- Savings estimator: recommended capacity, monthly generation, savings, payback and CO₂ avoided
- JWT authentication with member/admin roles
- Save and review personal estimates
- Admin overview and user/estimate management endpoints
- CSV export of estimate history
- Demo community data for a useful first-run experience

## Tech stack
- Frontend: React, Vite, React Router, Recharts, Lucide React
- Backend: Node.js, Express, Mongoose, JWT, bcryptjs
- Database: MongoDB

## Requirements
- Node.js 18+
- npm
- MongoDB Community Server or MongoDB Atlas connection string

## Run locally

### 1. Backend
```bash
cd server
cp .env.example .env
npm install
npm run seed
npm run dev
```
Edit `server/.env` and set `MONGO_URI` and a long random `JWT_SECRET`.

Backend runs at `http://localhost:5000`.

### 2. Frontend
Open a second terminal:
```bash
cd client
npm install
npm run dev
```
Frontend runs at `http://localhost:5173`.

The Vite development server proxies `/api` requests to the backend.

## Demo account
After running `npm run seed`:
- Email: `admin@renewcommunity.in`
- Password: `Admin@123`

You can also register a new member account from the application.

## Important notes
- The estimator is an educational planning estimate, not a vendor quotation or guaranteed bill projection.
- Peak sun hours, performance ratio, tariff, installation cost and grid emission factor are configurable in the estimator.
- The PM Surya Ghar subsidy is represented using a configurable illustrative cap. Confirm current eligibility and official rules on the government portal before making a purchase.
- Community dashboard figures include seeded demo data until actual community members add verified installations.
- For production deployment, add email verification, password reset, rate limiting, audit logs, stronger validation, HTTPS, backups and privacy/legal review.

## Project structure
```text
community-renewable-energy-portal/
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── server/
    ├── src/
    │   ├── config/
    │   ├── middleware/
    │   ├── models/
    │   ├── routes/
    │   ├── utils/
    │   └── server.js
    ├── .env.example
    └── package.json
```
