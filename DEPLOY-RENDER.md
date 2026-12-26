# Deploy ELYVORA on Render

## 1. MongoDB Atlas
1. Create a free cluster at mongodb.com/atlas.
2. Database Access: add a user and password.
3. Network Access: add 0.0.0.0/0.
4. Copy the connection string and add the database name:
   mongodb+srv://USER:PASSWORD@CLUSTER.mongodb.net/elyvora

## 2. Push the new code to GitHub
Use `git mv` or delete the old root files (index.html, package.json, package-lock.json,
vite.config.js, tailwind.config.js, postcss.config.js). They now live in client/.

## 3. Render: New > Web Service > select the ELYVORA repo
- Root Directory: (leave empty)
- Language: Node
- Build Command:
  npm install --prefix client --include=dev && npm run build --prefix client && npm install --prefix server
- Start Command:
  cd server && npm start

## 4. Environment variables
- MONGO_URI = your Atlas string
- JWT_SECRET = a long random text
- SEED_PASSWORD = a strong password for the admin, organizer and user accounts
- DEMO_DATES = true   (keeps sample events in the future)

Optional: RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET
(without them checkout runs in demo mode), ANTHROPIC_API_KEY, SMTP_*.

## 5. After deploy
- Open https://YOUR-APP.onrender.com/api/health (should show event and user counts).
- Google sign-in: in Google Cloud Console, add your Render URL to Authorized JavaScript origins.
- Free plan: SMTP email is blocked, and the app sleeps when idle, so the first visit is slow
  and scheduled reminders do not run while asleep.
