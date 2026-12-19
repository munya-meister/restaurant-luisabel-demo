# Restaurant Luisabel — Concept Demo

An independent portfolio/proposal concept for a restaurant website and online ordering experience. This is not an official Restaurant Luisabel website.

## Features
- Responsive restaurant landing page and menu
- Menu category filters and shopping cart
- Customer order request submission to PostgreSQL
- Admin sign-in with signed 12-hour session token
- Admin dashboard for viewing orders and changing order statuses
- Admin menu management (add items and show/hide items)

## Local setup
1. Install dependencies: `npm install`
2. Create a PostgreSQL database (Neon is supported).
3. Run `database/schema.sql` in the database SQL editor.
4. Optionally run `database/seed-demo.sql` to add fictional sample dishes.
5. Configure the environment variables below.
6. Run `npm run dev` for the frontend. API routes require Vercel's local development server: install the Vercel CLI and run `vercel dev`.

## Required environment variables
- `DATABASE_URL`: Neon/PostgreSQL connection string.
- `ADMIN_PASSWORD_HASH`: bcrypt hash of the admin password.
- `ADMIN_SESSION_SECRET`: long, random secret used to sign admin sessions.

Generate a password hash locally with:
```bash
node -e "import('bcryptjs').then(async b => console.log(await b.hash('CHANGE_THIS_PASSWORD', 12)))"
```
Replace the sample password before generating the hash. Never commit real secrets or put them in frontend `VITE_` variables.

## API
- `GET /api/menu` — public available menu
- `POST /api/orders` — validate and save an order request; prices are recalculated server-side
- `POST /api/admin/login` — admin password login
- `GET /api/admin/orders` — list recent orders
- `PATCH /api/admin/orders` — update an order status
- `GET /api/admin/menu` — list all menu items
- `POST /api/admin/menu` — add a menu item
- `PATCH /api/admin/menu` — edit menu fields or availability

## Demo / production boundaries
The included menu seed data, prices, images and restaurant details are fictional placeholders. Confirm the actual menu, currency, address, contact information, delivery zones and fees with the client before launch. Checkout saves order requests only; it does not process online payments, send SMS/email notifications, calculate delivery fees or provide customer-facing live tracking. Add those integrations only after the client's requirements and preferred providers are confirmed.

Before production, configure HTTPS, database backups, privacy/terms content, rate limiting and operational monitoring. Admin passwords and secrets must be configured as server-side environment variables in the deployment platform.
