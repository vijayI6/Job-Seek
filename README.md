# JobSeek

A full-stack recruitment and job-seeking platform built with React, Node.js, Express, and MongoDB. JobSeek connects students, recruiters, and platform administrators through role-based dashboards, job posting management, resume handling, and application tracking.

## Tech Stack

- **Frontend:** React 19, React Router v7, Vite
- **Backend:** Node.js, Express 5
- **Database:** MongoDB with Mongoose ODM
- **Email Service:** Nodemailer (SMTP password reset)

## Repository Structure

```text
JobSeek/
├── backend/
│   ├── config/
│   │   └── connectDB.js       # MongoDB connection setup
│   ├── controllers/
│   │   ├── applicationController.js
│   │   ├── authController.js
│   │   ├── jobController.js
│   │   ├── studentController.js
│   │   └── userController.js
│   ├── models/
│   │   ├── Application.js     # Job application schema
│   │   ├── Job.js             # Job posting schema
│   │   ├── Recruiter.js       # Recruiter company profile schema
│   │   ├── Student.js         # Student profile, resume & experience schema
│   │   └── User.js            # Authentication & role schema
│   ├── routes/
│   │   ├── applicationRoutes.js
│   │   ├── authRoutes.js
│   │   ├── index.js           # Central API router
│   │   ├── jobRoutes.js
│   │   ├── studentRoutes.js
│   │   └── userRoutes.js
│   ├── utils/
│   │   └── helpers.js         # Shared validation and aggregation helpers
│   ├── package.json
│   └── Server.js              # Express application entry point
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   └── pages/
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .editorconfig
├── .gitignore
└── README.md
```

## Prerequisites

- [Node.js](https://nodejs.org/) (v18+ recommended)
- [MongoDB](https://www.mongodb.com/) (local Community Server or MongoDB Atlas cluster)

## Getting Started

### 1. Configure Backend Environment

Create `backend/.env` with your configuration:

```env
PORT=5000
FRONTEND_URL=http://localhost:5173
MONGO_URI=mongodb://127.0.0.1:27017/JobSeek

EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-email@example.com
EMAIL_PASS=your-app-password
```

### 2. Install Dependencies & Start Backend

```bash
cd backend
npm install
npm run server
```

For production:

```bash
npm start
```

### 3. Install Dependencies & Start Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:5173` and communicates with the backend API at `http://localhost:5000/api`.

## API Overview

| Domain | Endpoints |
| :--- | :--- |
| **Auth** | `POST /api/register`, `POST /api/login`, `POST /api/forgot-password`, `POST /api/reset-password` |
| **Users** | `GET /api/users`, `GET /api/users/:userId`, `PUT /api/users/:userId/profile`, `DELETE /api/users/:id` |
| **Students** | `GET /api/students/:userId`, `PUT /api/students/:userId` |
| **Jobs** | `GET /api/jobs`, `GET /api/jobs/recruiter/:recruiterId`, `POST /api/jobs`, `PUT /api/jobs/:id/toggle-status`, `DELETE /api/jobs/:id` |
| **Applications** | `POST /api/applications`, `GET /api/applications/check`, `GET /api/applications/:userId`, `GET /api/applications/recruiter/:recruiterId`, `PUT /api/applications/:id/status`, `DELETE /api/applications/:id` |

## License

ISC
