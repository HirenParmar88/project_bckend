# Project Backend

## Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure `.env`:
   ```bash
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/project_management
   JWT_SECRET=supersecretkey
   ADMIN_NAME=Admin
   ADMIN_EMAIL=admin@example.com
   ADMIN_PASSWORD=Admin@123
   ```
3. Seed admin (optional):
   ```bash
   npm run seed:admin
   ```
4. Start server:
   ```bash
   npm run dev
   ```

API runs at `http://localhost:5000`.
