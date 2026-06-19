# Store Rating Platform

A full-stack, production-ready Store Rating Platform with a React (Vite/Tailwind) frontend and Express.js / PostgreSQL / Prisma ORM backend. It implements an MVC architecture, a Service Layer pattern, and Role-Based Access Control (RBAC).

---

## Features & Roles

1. **System Administrator**:
   - Manage stores (add stores, view name, email, address, and ratings).
   - Manage users (add admins, store owners, and normal users).
   - Dashboard: analytics counters (Total Users, Total Stores, Total Ratings).
   - Search, filter, and sort users & stores.
   - Inspect individual user profiles (view user rating logs or owner store credentials).
2. **Normal User**:
   - Public registration and single login.
   - Browse store listings with overall average ratings and personal user ratings.
   - Submit rating scores (1 to 5 stars) or modify existing ratings using an interactive star panel.
   - Search stores by name and address.
   - Change account password.
3. **Store Owner**:
   - Log in.
   - View average rating, reviews, and a table of users who rated their store.
   - Change account password.

---

## Validation & Architecture Rules
- **Name**: Must be between 20 and 60 characters.
- **Address**: Maximum 400 characters.
- **Password**: 8-16 characters, at least 1 uppercase letter, at least 1 special character.
- **Email**: Correct email structure format validation.

---

## Folder Structure

```
stores_rating/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma   # Prisma schema mapper
│   │   └── seed.js         # Seeding script
│   ├── src/
│   │   ├── config/         # Prisma client configurations
│   │   ├── controllers/    # Controller request dispatches
│   │   ├── docs/           # Swagger JSON spec
│   │   ├── middleware/     # Auth, Roles, and Errors handlers
│   │   ├── routes/         # Express endpoints routers
│   │   ├── services/       # Service layer business logic
│   │   ├── validators/     # Input schema validations
│   │   └── app.js          # Express app configurations
│   ├── .env
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/     # Layouts and Route guards
│   │   ├── context/        # Auth states context provider
│   │   ├── pages/          # Login, Register, Admin, User, Owner views
│   │   ├── services/       # Axios API client setup
│   │   ├── App.jsx         # Router setup
│   │   ├── index.css       # Tailwind base styles
│   │   └── main.jsx        # DOM rendering entry
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── postcss.config.js
├── docker-compose.yml       # Docker orchestrator
└── stores_rating_postman.json # Postman API collection
```

---

## Setup & Running Instructions

### Option 1: Running with Docker Compose (Recommended)

To run the database, backend API, and frontend client instantly inside containers:

1. **Start the containers**:
   ```bash
   docker-compose up --build -d
   ```
2. **Run database migrations & seed data**:
   ```bash
   # Enter the backend container shell
   docker-compose exec backend npx prisma migrate dev --name init
   docker-compose exec backend npm run prisma:seed
   ```
3. **Access the application**:
   - Frontend Client: [http://localhost:5173](http://localhost:5173)
   - Backend API: [http://localhost:5000](http://localhost:5000)
   - Swagger API Documentation: [http://localhost:5000/api-docs](http://localhost:5000/api-docs)

---

### Option 2: Running Locally (Manual Setup)

If you don't wish to use Docker, ensure you have **NodeJS (v18+)** and a running **PostgreSQL** database:

#### 1. Setup the Database Connection
Create a database named `stores_rating` in your PostgreSQL instance.

#### 2. Configure Backend
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install npm packages:
   ```bash
   npm install
   ```
3. Edit the `.env` file to match your PostgreSQL server connection:
   ```env
   PORT=5000
   DATABASE_URL="postgresql://<username>:<password>@localhost:5432/stores_rating?schema=public"
   JWT_SECRET="stores_rating_secure_jwt_secret_token_generation_key_2026"
   ```
4. Run migrations to create tables:
   ```bash
   npx prisma migrate dev --name init
   ```
5. Populate the database with the seed script:
   ```bash
   npm run prisma:seed
   ```
6. Start the API server in development mode:
   ```bash
   npm run dev
   ```

#### 3. Configure Frontend
1. Navigate to the frontend directory:
   ```bash
   cd ../frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite React development server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## Seed Credentials & Test Accounts

All accounts use the password: `SecurePassword123!` (contains uppercase, lowercase, numbers, and special characters).

| Role | Username / Email | Description |
| :--- | :--- | :--- |
| **System Admin** | `admin@storerating.com` | Manages users and stores, views total stats |
| **Store Owner 1** | `owner1@storerating.com` | Owns "Gourmet Kitchen Food Boutique" |
| **Store Owner 2** | `owner2@storerating.com` | Owns "Super Mart Hypermarket Local Store" |
| **Store Owner 3** | `owner3@storerating.com` | Owns "Electro World Digital Tech Store" |
| **Normal User 1** | `user1@storerating.com` | Can rate stores, modify rates, change passwords |
| **Normal User 2** | `user2@storerating.com` | Can rate stores, modify rates, change passwords |
| **Normal User 3-20** | `user3@storerating.com` up to `user20@storerating.com` | Normal user accounts with rating logs |

---

## API Testing with Postman
Import the `stores_rating_postman.json` file located in the root directory directly into Postman:
1. Replace the `token` variable under the collection options with the JWT token received from logging in.
2. Trigger queries for Auth, Admin, User, or Store Owner modules.
