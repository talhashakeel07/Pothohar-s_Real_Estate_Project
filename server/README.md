# Auth Backend (Node + Express + MongoDB + MVC)

Complete beginner-friendly authentication backend with:

- Customer Register
- Customer Login
- Admin Login
- JWT auth
- Bcrypt password hashing
- Role-based access (`customer` / `admin`)
- Validation and error handling middleware

## Folder Structure

```
server/
  config/
    db.js
  controllers/
    authController.js
  middleware/
    authMiddleware.js
    roleMiddleware.js
    validate.js
    errorMiddleware.js
  models/
    User.js
  postman/
    Auth.postman_collection.json
  routes/
    authRoutes.js
  utils/
    generateToken.js
  server.js
  package.json
  .env.example
```

## Step-by-Step Setup

1. Open terminal in `server` folder
2. Install dependencies:

```bash
npm install
```

3. Create `.env` file using `.env.example`:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/projectDB
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

4. Run server:

```bash
npm run dev
```

5. Test:
   - Health: `GET http://localhost:5000/api/health`
   - Use Postman collection in `postman/Auth.postman_collection.json`

## API Endpoints

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/admin-login`
- `GET /api/auth/profile` (Protected)

## Notes

- Default role during register is always `customer`
- For admin login, create user with `role: "admin"` directly in MongoDB or via seed script
- JWT token is returned in response and also set in HTTP-only cookie
