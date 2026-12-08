# TaskFlow — Secure Task & Notes Management REST API

**TaskFlow** is a production-structured MERN backend application built with **Node.js, Express.js, MongoDB, and Mongoose**. It unifies three core backend deliverables into one modular, security-focused REST API:

1. **To-Do List REST API** (`/api/tasks`)
2. **User Authentication API** (`/api/auth`)
3. **Notes Management Backend** (`/api/notes`)

Every task and note is strictly scoped to the authenticated user via **JWT authentication** and server-side ownership checks.

---

## Table of Contents

- [1. Project Overview](#1-project-overview)
- [2. Week 2 Assignment Objectives](#2-week-2-assignment-objectives)
- [3. Features](#3-features)
- [4. Technologies Used](#4-technologies-used)
- [5. Backend Architecture](#5-backend-architecture)
- [6. Folder Structure](#6-folder-structure)
- [7. MongoDB Setup Instructions](#7-mongodb-setup-instructions)
- [8. Environment Variable Setup](#8-environment-variable-setup)
- [9. Installation Instructions](#9-installation-instructions)
- [10. How to Start the Server](#10-how-to-start-the-server)
- [11. All API Endpoints](#11-all-api-endpoints)
- [12. Authentication Instructions](#12-authentication-instructions)
- [13. Postman Collection Import Instructions](#13-postman-collection-import-instructions)
- [14. Example API Requests & Responses](#14-example-api-requests--responses)
- [15. Automated Testing Instructions](#15-automated-testing-instructions)
- [16. Security Features](#16-security-features)
- [17. How This Project Demonstrates Week 2 Concepts](#17-how-this-project-demonstrates-week-2-concepts)
- [18. Learning Outcomes](#18-learning-outcomes)
- [19. GitHub Repository](#19-github-repository)

---

## 1. Project Overview

TaskFlow enables registered users to create accounts, sign in securely, manage personal tasks with priorities and due dates, and organize searchable, categorizable, pinnable notes. The backend enforces strict data isolation so users can only view, modify, or delete their own resources.

---

## 2. Week 2 Assignment Objectives

- Design and build a modular **Express.js** REST API following separation of concerns.
- Model relational-style references in **MongoDB** using **Mongoose** schemas, indexes, and validation.
- Implement secure user registration and login using **bcryptjs** password hashing and **JWT** (`jsonwebtoken`).
- Protect private endpoints with custom authentication and request-validation middleware.
- Implement full **CRUD** workflows with filtering, searching, sorting, and pagination.
- Verify API behavior through automated integration tests and a ready-to-import **Postman** collection.

---

## 3. Features

- **User Authentication & Profile Management**
  - Registration with duplicate-email conflict detection (`409`) and `bcryptjs` hashing (`12` salt rounds).
  - Login returning signed JWT and safe user object (password hash is never returned).
  - Profile retrieval (`GET /api/auth/me`) and profile updates (`PATCH /api/auth/me`).
- **Task Management API**
  - Full CRUD for tasks (`title`, `description`, `status`, `priority`, `dueDate`).
  - Dedicated status transition endpoint (`PATCH /api/tasks/:id/status`).
  - Filtering by `status` and `priority`, sorting, and pagination.
- **Notes Management API**
  - Full CRUD for notes (`title`, `content`, `category`, normalized `tags`, `isPinned`).
  - Case-insensitive search across `title` and `content`.
  - Filtering by `category`, `tag`, and `isPinned` with pinned-first sorting and pagination.
  - Dedicated pin/unpin toggle endpoint (`PATCH /api/notes/:id/pin`).
- **Operational & Security Readiness**
  - Health-check endpoint (`GET /api/health`) reporting API and MongoDB connection state.
  - Zod schema validation returning structured `422` field errors.
  - Centralized error handler normalizing Mongoose, JWT, JSON syntax, and operational errors.

---

## 4. Technologies Used

| Category | Technology |
| --- | --- |
| Runtime | Node.js (ES6+ Modules) |
| Web Framework | Express.js |
| Database & ODM | MongoDB & Mongoose |
| Authentication | JSON Web Tokens (`jsonwebtoken`) |
| Password Hashing | `bcryptjs` |
| Schema Validation | `zod` |
| Security Middleware | `helmet`, `cors`, `express-rate-limit` |
| Environment Config | `dotenv` |
| Testing | `vitest`, `supertest`, `mongodb-memory-server` |
| API Testing Client | Postman Collection v2.1.0 |

---

## 5. Backend Architecture

TaskFlow uses a layered modular architecture:

1. **Routes (`src/routes/`)**: Define REST paths and bind validation, rate-limiting, and auth middleware.
2. **Middleware (`src/middleware/`)**: Handle JWT verification (`authenticate`), Zod request validation (`validate`), auth rate limiting (`authRateLimiter`), 404 routing (`notFoundHandler`), and centralized error formatting (`errorHandler`).
3. **Validators (`src/validators/`)**: Declare strict Zod schemas for request bodies, query parameters, and pagination.
4. **Controllers (`src/controllers/`)**: Parse HTTP requests, delegate business logic to services, and send standardized JSON responses.
5. **Services (`src/services/`)**: Execute business logic, enforce user-scoped queries, and verify resource ownership.
6. **Models (`src/models/`)**: Define Mongoose schemas, indexes, pre-save hooks, and JSON serialization transforms.
7. **Config & Utils (`src/config/`, `src/utils/`)**: Manage startup environment validation, database connection lifecycle, JWT generation, pagination metadata, and custom errors.

---

## 6. Folder Structure

```text
Week 2 - Backend Development/
├── postman/
│   └── TaskFlow.postman_collection.json
├── src/
│   ├── config/
│   │   ├── database.js
│   │   └── env.js
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── note.controller.js
│   │   └── task.controller.js
│   ├── middleware/
│   │   ├── auth.middleware.js
│   │   ├── error.middleware.js
│   │   ├── rateLimit.middleware.js
│   │   └── validate.middleware.js
│   ├── models/
│   │   ├── Note.js
│   │   ├── Task.js
│   │   └── User.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── index.js
│   │   ├── note.routes.js
│   │   └── task.routes.js
│   ├── services/
│   │   ├── auth.service.js
│   │   ├── note.service.js
│   │   └── task.service.js
│   ├── utils/
│   │   ├── ApiError.js
│   │   ├── asyncHandler.js
│   │   ├── generateToken.js
│   │   ├── pagination.js
│   │   ├── resourceOwnership.js
│   │   └── sendResponse.js
│   ├── validators/
│   │   ├── auth.validator.js
│   │   ├── note.validator.js
│   │   └── task.validator.js
│   └── app.js
├── tests/
│   ├── auth.test.js
│   ├── health.test.js
│   ├── helpers.js
│   ├── note.test.js
│   ├── setup.js
│   └── task.test.js
├── .env.example
├── .gitignore
├── package.json
├── server.js
├── vitest.config.js
└── README.md
```

---

## 7. MongoDB Setup Instructions

TaskFlow works with both **MongoDB Atlas** (cloud) and a **local MongoDB** instance.

### Option A: MongoDB Atlas (Recommended for Cloud/Deployment)

1. Sign in to [MongoDB Atlas](https://www.mongodb.com/atlas) and create a free M0 cluster.
2. Under **Database Access**, create a database user with read/write permissions.
3. Under **Network Access**, allow your IP address (or `0.0.0.0/0` for cloud hosting).
4. Click **Connect -> Drivers** and copy the SRV connection string:
   ```text
   mongodb+srv://<username>:<password>@<cluster-url>/taskflow?retryWrites=true&w=majority
   ```

### Option B: Local MongoDB

1. Install MongoDB Community Server locally and ensure the `mongod` service is running on port `27017`.
2. Use the local connection URI:
   ```text
   mongodb://127.0.0.1:27017/taskflow
   ```

---

## 8. Environment Variable Setup

Create a `.env` file in the project root by copying `.env.example`:

```bash
cp .env.example .env
```

Configure the variables in `.env`:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=replace_with_a_secure_random_secret
JWT_EXPIRES_IN=1d
CORS_ORIGIN=http://localhost:3000
```

> **Important:**
> - `MONGODB_URI` and `JWT_SECRET` (minimum 16 characters) are validated at startup; the server will exit with a clear error if they are missing.
> - Never commit `.env` to version control.

---

## 9. Installation Instructions

1. Clone the repository:
   ```bash
   git clone https://github.com/BhaveshSawant20/week-2-mern-backend-taskflow.git
   cd week-2-mern-backend-taskflow
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure `.env` as described in [Environment Variable Setup](#8-environment-variable-setup).

---

## 10. How to Start the Server

- **Production mode:**
  ```bash
  npm start
  ```
- **Development mode (auto-reload with Nodemon):**
  ```bash
  npm run dev
  ```

The server verifies environment variables, connects to MongoDB first, and only then starts listening on `http://localhost:5000` (API base URL: `http://localhost:5000/api`).

---

## 11. All API Endpoints

Base URL: `http://localhost:5000/api`

### System

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Health check & database status |

### Authentication (`/api/auth`)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a new user |
| `POST` | `/api/auth/login` | Public | Authenticate user & issue JWT |
| `GET` | `/api/auth/me` | Bearer JWT | Get authenticated user profile |
| `PATCH` | `/api/auth/me` | Bearer JWT | Update permitted profile fields (`name`, `email`) |

### Tasks (`/api/tasks`)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/tasks` | Bearer JWT | Create a new task |
| `GET` | `/api/tasks` | Bearer JWT | List user's tasks (`status`, `priority`, `page`, `limit`, `sortBy`, `sortOrder`) |
| `GET` | `/api/tasks/:id` | Bearer JWT | Get a specific task (owner only) |
| `PUT` | `/api/tasks/:id` | Bearer JWT | Update task details (owner only) |
| `PATCH` | `/api/tasks/:id/status` | Bearer JWT | Update task status (`pending`, `in-progress`, `completed`) |
| `DELETE` | `/api/tasks/:id` | Bearer JWT | Delete a task (owner only) |

### Notes (`/api/notes`)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/notes` | Bearer JWT | Create a new note |
| `GET` | `/api/notes` | Bearer JWT | List/search user's notes (`search`, `category`, `tag`, `isPinned`, `page`, `limit`) |
| `GET` | `/api/notes/:id` | Bearer JWT | Get a specific note (owner only) |
| `PUT` | `/api/notes/:id` | Bearer JWT | Update note `title`, `content`, `category`, and `tags` (owner only) |
| `PATCH` | `/api/notes/:id/pin` | Bearer JWT | Pin or unpin a note (owner only) |
| `DELETE` | `/api/notes/:id` | Bearer JWT | Delete a note (owner only) |

---

## 12. Authentication Instructions

1. Send a `POST /api/auth/register` or `POST /api/auth/login` request with valid credentials.
2. Copy the `data.token` string from the JSON response.
3. Include the token in the `Authorization` header on all `/api/auth/me`, `/api/tasks`, and `/api/notes` requests:
   ```text
   Authorization: Bearer <your_jwt_token>
   ```
4. Expired, malformed, or missing tokens are rejected with `401 Unauthorized`.

---

## 13. Postman Collection Import Instructions

1. Open **Postman**.
2. Click **Import** in the top-left corner.
3. Select `postman/TaskFlow.postman_collection.json`.
4. Ensure your TaskFlow server is running (`npm run dev` or `npm start`) and `baseUrl` matches `http://localhost:5000/api`.
5. Run **Authentication -> Register** or **Login** first; the built-in test script automatically saves the JWT into the `token` collection variable for all protected requests.
6. Run **Tasks -> Create Task** and **Notes -> Create Note** to auto-populate `taskId` and `noteId` for subsequent `GET`/`PUT`/`PATCH`/`DELETE` requests.
7. Explore the **Security & Error Scenarios** folder to verify `401`, `403`, and `422` handling.

---

## 14. Example API Requests & Responses

### Register User — `POST /api/auth/register`

**Request:**
```json
{
  "name": "Bhavesh Sawant",
  "email": "bhavesh@example.com",
  "password": "SecurePassword123!"
}
```

**Response (`201 Created`):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "_id": "6756f1a2c8e9b41d2e3f4a5b",
      "name": "Bhavesh Sawant",
      "email": "bhavesh@example.com",
      "createdAt": "2026-12-08T18:00:00.000Z",
      "updatedAt": "2026-12-08T18:00:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### Create Task — `POST /api/tasks`

**Request:**
```json
{
  "title": "Complete REST API documentation",
  "description": "Add examples and Postman instructions",
  "status": "in-progress",
  "priority": "high",
  "dueDate": "2026-12-15T18:00:00.000Z"
}
```

**Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Task created successfully",
  "data": {
    "task": {
      "_id": "6756f201c8e9b41d2e3f4a60",
      "title": "Complete REST API documentation",
      "description": "Add examples and Postman instructions",
      "status": "in-progress",
      "priority": "high",
      "dueDate": "2026-12-15T18:00:00.000Z",
      "user": "6756f1a2c8e9b41d2e3f4a5b",
      "createdAt": "2026-12-08T18:02:00.000Z",
      "updatedAt": "2026-12-08T18:02:00.000Z"
    }
  }
}
```

### Validation Error — `422 Unprocessable Entity`

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "title",
      "message": "Task title cannot be empty"
    }
  ]
}
```

---

## 15. Automated Testing Instructions

Automated integration tests use **Vitest**, **Supertest**, and **mongodb-memory-server** so tests run in complete isolation without touching any production database.

Run the full test suite:

```bash
npm test
```

Run tests in watch mode during development:

```bash
npm run test:watch
```

Covered suites:
- `tests/health.test.js`: Health check, 404 route handling, malformed JSON handling.
- `tests/auth.test.js`: Registration, duplicate email rejection, bcrypt password hashing verification, login, invalid credentials, profile read/update, missing/invalid/expired JWT checks.
- `tests/task.test.js`: Task creation, filtering, pagination, updates, status transitions, deletion, and cross-user ownership protection (`403`).
- `tests/note.test.js`: Note creation, title/content search, category/pinned filtering, pagination, updates, pin/unpin toggling, deletion, and cross-user ownership protection (`403`).

---

## 16. Security Features

- **Password Hashing**: `bcryptjs` with `12` salt rounds via Mongoose pre-save middleware; `select: false` and `toJSON` transforms prevent password hashes from ever leaking in responses.
- **JWT Authentication**: Signed tokens with environment-configured `JWT_SECRET` and expiration (`JWT_EXPIRES_IN`), verified on every protected route.
- **Strict Ownership Enforcement**: Every task/note query is scoped to `req.user._id`, and single-resource operations reject cross-user access with `403 Forbidden`.
- **Input Validation**: Strict `zod` schemas strip/reject unexpected fields and enforce types, lengths, and enums before controllers execute.
- **HTTP & Abuse Protections**: `helmet` security headers, configurable `cors`, `100kb` JSON body limits, and `express-rate-limit` on `/api/auth` routes.
- **Safe Error Handling**: Centralized error middleware sanitizes Mongoose/JWT errors and suppresses stack traces in production.

---

## 17. How This Project Demonstrates Week 2 Concepts

- **Node.js**: Uses ES6+ modules, environment configuration, async/await I/O, and graceful shutdown handling for `SIGINT`/`SIGTERM`.
- **NPM**: Manages runtime and dev dependencies, lifecycle scripts (`start`, `dev`, `test`), and engine constraints in `package.json`.
- **Express.js**: Builds a modular router hierarchy (`/api/auth`, `/api/tasks`, `/api/notes`, `/api/health`) with layered middleware.
- **MongoDB & Mongoose**: Defines typed schemas, compound indexes, document references (`ObjectId` + `ref: 'User'`), timestamps, and validation rules.
- **REST API Design**: Applies resource-oriented URLs, appropriate HTTP verbs (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`), consistent status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `422`, `500`), and uniform JSON envelopes.
- **JWT & bcrypt**: Implements stateless Bearer token authentication and salted one-way password hashing.
- **Middleware**: Separates cross-cutting concerns (`authenticate`, `validate`, `authRateLimiter`, `notFoundHandler`, `errorHandler`) from business logic.
- **CRUD Operations**: Implements Create, Read (list + detail + search + pagination), Update (full + partial `PATCH`), and Delete across multiple resources.

---

## 18. Learning Outcomes

- Designing scalable, maintainable Node.js + Express backend architectures.
- Enforcing authentication, authorization, and data-ownership boundaries in multi-user APIs.
- Writing defensive validation and centralized error-handling layers.
- Building reliable, isolated integration test suites with in-memory MongoDB.
- Documenting and packaging APIs with Postman collections for team and client consumption.

---

## 19. GitHub Repository

- **Repository URL:** [https://github.com/BhaveshSawant20/week-2-mern-backend-taskflow](https://github.com/BhaveshSawant20/week-2-mern-backend-taskflow)
