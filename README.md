# Cake & Cake: menu and online ordering

The website and ordering app for **Cake & Cake**, Opposite Pius Hospital, Nithiravilai (call or WhatsApp 72005 45098). Customers browse the full Juice Bar and Restaurant menu, fill a cart and place a pickup or delivery order. There is no online payment: the order lands in the owner's dashboard, the restaurant calls or WhatsApps to confirm, and the customer pays at the shop or on delivery.

Built with Next.js 16 (App Router, React 19, TypeScript), PostgreSQL (`pg`), Tailwind CSS v4, GSAP (ScrollTrigger, SplitText), Lenis, Framer Motion, Zustand and Zod.

## What's in it

- **Home** (`/`): photo hero with a GSAP headline reveal and parallax, floating dish cards, the two kitchens (Juice Bar and Restaurant), favourites from the menu (pinned sideways scroll on desktop, swipe on phones), section tiles, how ordering works, the lucky draw band and the visit/contact footer.
- **Menu** (`/menu`): every item from the database, with search, Veg / Non-veg / Egg filter, a Full menu / Restaurant / Juice Bar switch, sticky section chips that follow the scroll, size pickers (Half / Full and so on), quantity steppers, "Sold out today" items and an add-to-cart fly animation. The cart is kept on the phone (localStorage).
- **Checkout** (`/checkout`) and **order tracking** (`/order/<code>`): the server works out every price from the database, checks sold-out items and the shop's settings, saves the order and shows a live status page with WhatsApp and call buttons.
- **Lucky draw** (`/lucky-draw`).
- **Owner dashboard** (`/admin`): live orders (refresh every 10 seconds, optional new-order sound, call / WhatsApp buttons, status steps, cancel, today's count and sales), the whole menu (inline price edits, sizes, sold out, home-page favourites, photos, add / edit / delete items, add / rename / hide / reorder sections) and settings (taking orders on or off, pickup, delivery, a notice on the order page, change password).

Photos in `public/images/menu/` are listed with their sources and licences in `data/credits/`. Photos the owner uploads from the dashboard are resized to 1000×1000 WebP and stored in `UPLOAD_DIR`, served at `/media/<file>`.

## Run locally

```bash
npm install
cp .env.example .env        # then fill in DATABASE_URL and SETUP_TOKEN
npm run db:migrate          # creates the tables (safe to run again)
npm run db:seed             # adds the menu; never overwrites prices you edited
npm run dev
```

Open `/admin/setup`, enter the `SETUP_TOKEN` and choose the owner's username and password. There is no default password; setup works only once, while no owner account exists.

## Google sign-in

Customers can sign in with Google (optional) to see their orders, and Gmail addresses the owner adds can open the dashboard. Password login keeps working.
Set it up in Dashboard → Settings → Google sign-in: copy the origin and redirect URI shown there into the Google Cloud OAuth client
(`https://<site>/api/auth/callback/google`), then paste the Client ID and Client secret. The secret is stored encrypted with a key
from `APP_SECRET` (or `SETUP_TOKEN`). Run `npm run db:migrate` after updating, for the new tables.

## New-order alerts

On the dashboard, "Turn on sound and notifications" (once per device) plays a bell for each new order, shows the count in the
tab title and icon, rings again every minute while an order waits to be confirmed, and shows a Chrome notification even on
another tab or with the dashboard closed (Web Push, service worker `public/admin-sw.js`). The server makes its own VAPID key on
first use and keeps it in the settings table (private half encrypted with `APP_SECRET`/`SETUP_TOKEN`). Needs HTTPS and
`npm run db:migrate` (table `push_subscriptions`).

## Run on VPS

On the server (Node 20+, PostgreSQL 14+, nginx):

1. Create the database and user (pick your own strong password):
   ```bash
   sudo -u postgres psql -c "CREATE USER cakeandcake WITH PASSWORD '<strong password>';"
   sudo -u postgres psql -c "CREATE DATABASE cakeandcake OWNER cakeandcake;"
   ```
2. Get the code and build it:
   ```bash
   git clone -b ordering-system https://github.com/sureshbjra/cake-cake-restaurant-.git /var/www/cakeandcake/app
   cd /var/www/cakeandcake/app
   npm ci
   ```
3. Create `/var/www/cakeandcake/app/.env` (it's git-ignored; keep it `chmod 600`):
   ```
   DATABASE_URL=postgres://cakeandcake:<strong password>@127.0.0.1:5432/cakeandcake
   SETUP_TOKEN=<long random string, e.g. from: openssl rand -hex 24>
   UPLOAD_DIR=/var/www/cakeandcake/uploads
   PORT=3103
   ```
4. Set up the database and build:
   ```bash
   npm run db:migrate && npm run db:seed && npm run build
   mkdir -p /var/www/cakeandcake/uploads
   ```
5. Keep it running with pm2 (or a systemd service):
   ```bash
   pm2 start npm --name cakeandcake -- start
   pm2 save
   ```
   `npm start` runs `next start -p $PORT` and reads `.env`.
6. nginx, for `cakeandcake.sbdevtechnologies.com` (then add HTTPS with certbot; the login cookie is marked Secure in production, so the dashboard needs HTTPS):
   ```nginx
   server {
     server_name cakeandcake.sbdevtechnologies.com;
     client_max_body_size 6m;
     location / {
       proxy_pass http://127.0.0.1:3103;
       proxy_set_header Host $host;
       proxy_set_header X-Real-IP $remote_addr;
       proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
       proxy_set_header X-Forwarded-Proto $scheme;
     }
   }
   ```
7. Open `https://cakeandcake.sbdevtechnologies.com/admin/setup` once to create the owner login.

To update later: `git pull && npm ci && npm run db:migrate && npm run db:seed && npm run build && pm2 restart cakeandcake`.

Back up the database (`pg_dump cakeandcake`) and the uploads folder regularly; those hold the orders, prices and uploaded photos.

## Restaurant details

Shop facts (name, address, phone, WhatsApp, and the still-empty hours, map and social links) live in `src/lib/site.ts`. Empty fields are hidden on the site.

## GitHub Pages

The `main` branch still deploys the older static site through `.github/workflows/deploy.yml`. This branch needs a Node server and a database, so it is not meant for GitHub Pages.
