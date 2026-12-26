# Patch 3 — matching images
1. Get a free key at https://www.pexels.com/api/ and add to server/.env:   PEXELS_API_KEY=your_key
2. Copy server/fixImages.js and client/src/main.jsx into your project.
3. cd server && node fixImages.js      (needs Node 18+; prints OK / MISSING for each event)
4. Restart client, hard refresh (Ctrl+Shift+R).
