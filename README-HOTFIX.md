# Checkout hotfix
Copy the 4 files to the same paths, restart the server (`npm run dev` in server), hard refresh (Ctrl+Shift+R).
Check: open http://localhost:5000/api/payments/config -> must show "version":2. If it does not, your server still has old files:
also copy server/models.js, services.js, routes/refunds.js, routes/bookings.js from elyvora-payments-patch.
