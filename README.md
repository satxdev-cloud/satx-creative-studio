# SATX Creative Studio

Full-stack creative portfolio and lightweight CMS for Satadeep Roy.

## Features

- Responsive light-theme portfolio with an interactive Three.js hero
- About, skills, services, project gallery, journal/blog, contact and social links
- Project categories and published/draft states
- Single-admin email/password authentication with bcrypt and JWT
- Admin dashboard for projects, contact messages, social links, blog articles, portfolio settings and basic content analytics
- Signed Cloudinary image/video upload from the admin dashboard
- MongoDB persistence via Mongoose
- Vercel deployment configuration

## Stack

- Frontend: HTML, CSS, vanilla JavaScript, Three.js
- Backend: Node.js 20+, Express
- Database: MongoDB Atlas
- Authentication: bcryptjs + JWT
- Media: Cloudinary signed uploads
- Hosting target: Vercel

## Run locally

1. Install Node.js 20 or newer.
2. Clone this repository and run `npm install`.
3. Copy `.env.example` to `.env`.
4. Fill in the environment variables below.
5. Run `npm run dev`.
6. Open `http://localhost:3000`.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Long random secret used to sign admin tokens |
| `ADMIN_EMAIL` | Your private admin email |
| `ADMIN_PASSWORD_HASH` | bcrypt hash of your admin password |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret; server-side only |
| `SITE_URL` | Production site URL / allowed CORS origin |
| `NODE_ENV` | Set to `production` on Vercel |

Generate a password hash locally without sharing your password:

```bash
node -e "const b=require('bcryptjs'); console.log(b.hashSync('YOUR-STRONG-PASSWORD',12))"
```

Put only the generated hash in `ADMIN_PASSWORD_HASH`. Never commit `.env`, plain passwords, JWT secrets, MongoDB credentials or Cloudinary API secrets.

## MongoDB setup

Create a MongoDB Atlas cluster and database user, then add the connection string to `MONGODB_URI`. Configure Atlas network access for your Vercel deployment. Use a dedicated database user with only the required permissions.

## Cloudinary setup

Create a Cloudinary account and set the cloud name, API key and API secret in environment variables. The dashboard requests a short-lived signed upload and uploads media directly to Cloudinary. Keep the API secret exclusively on the server. Configure allowed formats, maximum file size and upload limits in your Cloudinary account.

## Deploy to Vercel

1. Import `satxdev-cloud/satx-creative-studio` into Vercel.
2. Set the project root to the repository root.
3. Add all required environment variables in Vercel Project Settings → Environment Variables.
4. Set `NODE_ENV=production` and `SITE_URL` to your deployed URL.
5. Deploy and test `/api/v1/health`.
6. Open `/admin/login.html` and sign in.

## Routes

### Public API
- `GET /api/v1/health`
- `GET /api/v1/projects`
- `GET /api/v1/projects/:slug`
- `GET /api/v1/blog`
- `GET /api/v1/social-links`
- `GET /api/v1/settings`
- `POST /api/v1/contact`

### Admin API (Bearer JWT)
- `POST /api/v1/auth/login`
- `GET/POST/PUT/DELETE /api/v1/admin/projects`
- `GET /api/v1/admin/messages`
- `GET/POST/PUT/DELETE /api/v1/admin/blog`
- `GET/POST/DELETE /api/v1/admin/social-links`
- `PUT /api/v1/admin/settings`
- `GET /api/v1/admin/analytics`
- `POST /api/v1/admin/upload-signature`

## Admin usage

- Add a project, set its category, description, publish status and featured status.
- Choose an image or video in the upload field; the resulting Cloudinary URL is placed in the thumbnail field.
- Add social profile links.
- Publish journal articles.
- Update bio, headline, SEO text and CV URL.
- Review contact messages and basic content counts.

## Important production notes

This is a deployable starter implementation, but it has not been connected to your private MongoDB/Cloudinary accounts or deployed to Vercel yet. Production readiness depends on adding valid environment variables and testing the live deployment. Before launch, configure backups, monitoring, stricter upload limits, spam protection and privacy/legal pages. The dashboard's analytics currently reports content/message counts, not visitor analytics; connect a privacy-conscious analytics provider separately if visitor metrics are required.


### Website AI assistant
Set `OPENAI_API_KEY` in your hosting provider's private environment variables to enable the SATX website chatbot. Optionally set `OPENAI_CHAT_MODEL` (defaults to `gpt-4o-mini`). Never expose the key in frontend code or commit a real key to GitHub. The chat endpoint is rate-limited and returns a setup message until the key is configured.
