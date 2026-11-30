# SATX Creative Studio

Starter project for a full-stack creative portfolio.

## Stack
- Frontend: HTML, CSS, JavaScript, Three.js
- Backend: Node.js, Express
- Database: MongoDB with Mongoose
- Authentication: bcrypt + JWT
- Media: Cloudinary signed upload endpoint
- Deployment target: Vercel

## Project structure

```text
api/index.js
frontend/index.html
frontend/admin/login.html
frontend/admin/dashboard.html
frontend/assets/css/style.css
frontend/assets/js/app.js
frontend/assets/js/login.js
frontend/assets/js/admin.js
```

## Setup
1. Install Node.js 20 or later.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and fill in MongoDB, JWT, admin, and Cloudinary values.
4. Generate an admin password hash with bcrypt; never commit real credentials.
5. Run `npm run dev` for local development.

See the project documentation and `.env.example` for configuration. This is a foundation and must be configured and tested with real credentials before production deployment.
