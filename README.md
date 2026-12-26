# ELYVORA — Event Management Platform (React + Tailwind + Node + MongoDB)

Discover → Plan → Book → Pay → Calendar → Attend → Remember

## What you need
- Node.js 18 or newer
- MongoDB running on your computer (or a MongoDB Atlas link)

## Run it (2 terminals)
**Terminal 1 — API**
```
cd server
cp .env.example .env        (Windows: copy .env.example .env)
npm install
npm run dev
```
You should see `ELYVORA API running on 5000`. If the database is empty it fills itself with demo events and users.
Check: http://localhost:5000/api/health  ->  {"events":19,"users":3}

**Terminal 2 — Website**
```
cd client
npm install
npm run dev
```
Open http://localhost:5173

## MongoDB is not running (error `ECONNREFUSED 127.0.0.1:27017`)
The server needs a MongoDB database. If you see that error, MongoDB is not installed or not started. Pick ONE option:

**A) Install MongoDB on your PC (Windows)**
1. Download *MongoDB Community Server* (MSI) from https://www.mongodb.com/try/download/community and install it. Keep **"Install MongoDB as a Service"** ticked.
2. Make sure it is running: press `Win + R`, type `services.msc`, find **MongoDB Server**, right-click -> Start.
   (or open Command Prompt *as Administrator* and run `net start MongoDB`)
3. In `server`, run `npm run dev` again.

**B) Free cloud database (no install)** — MongoDB Atlas
1. Sign up at https://www.mongodb.com/atlas -> create a free **M0** cluster.
2. *Database Access* -> add a user + password.  *Network Access* -> **Add IP Address** -> *Allow access from anywhere* (0.0.0.0/0).
3. *Connect* -> *Drivers* -> copy the connection string and put it in `server/.env`:
   `MONGO_URI=mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/elyvora?retryWrites=true&w=majority`
   (if the password has symbols like `@` or `#`, write them URL-encoded, e.g. `@` -> `%40`)
4. `npm run dev`.

**C) Built-in database (no install, no account)**
In `server`: `npm i mongodb-memory-server-core` then `npm run dev:nodb`.
The first start downloads MongoDB (about 100 MB); after that it starts fast. Your data is kept in `server/.data`.

## Demo logins (password `elyvora123`)
| Role | Email |
|---|---|
| Admin | admin@elyvora.com |
| Organizer | organizer@elyvora.com |
| User | user@elyvora.com |

## Pages
Home (hero search, categories, trending, calendar, upcoming) · Events (filters, tabs, pagination) · Event details (ticket types, map, weather, reviews, live updates)
· Categories · Services · About · Contact · Login / Register / Forgot & Reset password (Google + Facebook) · Checkout (UPI, cards, net banking, wallets, EMI)
· My Bookings (PDF e-ticket, QR, cancel & refund) · My Calendar · Saved Events · Notifications · Profile
· **Dashboards** at `/dashboard` — User (stats, upcoming events, bookings, saved, calendar), Organizer (revenue chart, create & manage events, bookings, attendees, revenue, reports + CSV, QR scan check-in) and Admin (users & roles, organizers, events, bookings, payments & refunds, platform analytics, reports) · AI Event Planner · 404 page (unknown links and missing events)

## Everything works without keys (demo mode)
| Feature | Demo behaviour | Make it real |
|---|---|---|
| Payments | test checkout, no money moves | add Razorpay keys in `server/.env` |
| Emails | printed in the server terminal | add SMTP settings in `server/.env` |
| Google / Facebook sign-in | button explains what is missing | read `SOCIAL-LOGIN-SETUP.md`, then `npm run social` in `server` |
| AI planner | smart matching | add `ANTHROPIC_API_KEY` |

## Useful commands (in `server`)
- `npm run seed` — reset demo data (dates are always in the future)
- `npm run images` — test every event photo link and fall back to built-in artwork for broken ones
- `npm run social` — save Google / Facebook IDs into `.env`

## Folder map
```
client/   React + Vite + Tailwind  (src/pages, src/components, src/context, public/images = fallback artwork)
server/   Express + MongoDB        (routes/, models.js, services.js = payments, tickets, emails, cron.js = reminders)
```
Phone / dev-tunnel: the client already allows other hosts. If the API is on a different address set `VITE_API` in `client/.env` (see `client/.env.example`).
