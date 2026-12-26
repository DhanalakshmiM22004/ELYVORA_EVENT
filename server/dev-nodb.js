// npm run dev:nodb — starts the server with a built-in database (no MongoDB install needed). Data is kept in server/.data
process.env.USE_MEMORY_DB = 'true';
await import('./server.js');
