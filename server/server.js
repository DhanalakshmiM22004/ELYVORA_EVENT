import 'dotenv/config';
import './asyncSafe.js';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { execFile } from 'child_process';
import { promisify } from 'util';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import auth, { googleId } from './routes/auth.js';
import events from './routes/events.js';
import bookings from './routes/bookings.js';
import payments, { webhook } from './routes/payments.js';
import refunds from './routes/refunds.js';
import newsletter from './routes/newsletter.js';
import contact, { inbox } from './routes/contact.js';
import { emailStatus } from './services.js';
import dashboard from './routes/dashboard.js';
import notifications from './routes/notifications.js';
import planner from './routes/planner.js';
import { Event, User } from './models.js';
import { startJobs } from './cron.js';
if (!process.env.JWT_SECRET) { process.env.JWT_SECRET = 'dev-secret-change-me'; console.log('NOTE: JWT_SECRET not set - using a development default. Set JWT_SECRET in server/.env before going live.'); }
const app = express();
app.use(cors());
app.post('/api/payments/webhook', express.raw({ type: '*/*' }), webhook);   // must come BEFORE express.json()
app.use(express.json());
app.get('/api/health', async (_, res) => res.json({ events: await Event.countDocuments(), users: await User.countDocuments() }));
app.use('/api/auth', auth); app.use('/api/events', events); app.use('/api/bookings', bookings);
app.use('/api/payments', payments); app.use('/api/refunds', refunds); app.use('/api/newsletter', newsletter); app.use('/api/contact', contact); app.use('/api/dashboard', dashboard); app.use('/api/notifications', notifications); app.use('/api/planner', planner);
// ---- serve the built React app (production) ----
const dist = fileURLToPath(new URL('../client/dist', import.meta.url));
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get(/^\/(?!api(\/|$)).*/, (_, res) => res.sendFile(path.join(dist, 'index.html')));
}
app.use((err, req, res, next) => { console.error('API error:', err); res.status(500).json({ message: err.message || 'Server error' }); });
// ---- database connection (with a readable message instead of a giant stack trace) ----
const mask = u => u.replace(/\/\/([^:@/]+):[^@]*@/, '//$1:****@');
const dbHelp = why => { console.error(`\n✖ ${why}\n\nMongoDB is not reachable. Choose ONE of these:\n  A) Install MongoDB Community Server (Windows: mongodb.com/try/download/community, keep "Install as a Service" ticked),\n     then start it:  net start MongoDB   (Command Prompt opened as Administrator)  and run npm run dev again.\n  B) No install: make a free cloud database at mongodb.com/atlas and paste its connection string into MONGO_URI in server/.env\n  C) No install, no account: npm i mongodb-memory-server-core   then   npm run dev:nodb\n  (Details: README.md -> "MongoDB is not running")\n`); process.exit(1); };
let dbUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/elyvora';
// If the built-in database stops while the server is running: print why, then start it again on the same port
let restarts = 0;
function watchBuiltInDb(M, db, dir) {
  const mongod = db.instanceInfo.instance, lines = [];
  mongod.on('instanceSTDOUT', l => { if (/"s":"[EFW]"|exception|error|assert/i.test(l)) lines.push(String(l).trim().slice(0, 400)); if (lines.length > 8) lines.shift(); });   // keep problems only
  mongod.once('instanceClosed', async (code, signal) => {
    console.error(`\n✖ The built-in database stopped (exit code ${code}, signal ${signal}). Its last warnings and errors:\n${lines.join('\n') || '(none printed)'}\n`);
    const giveUp = () => console.error('The built-in database cannot stay running. Install MongoDB Community Server (see README.md), then run npm run dev again.');
    if (++restarts > 3) return giveUp();
    try {
      const port = db.instanceInfo?.port ?? db.opts.instance.port;
      await db.stop({ doCleanup: false });                  // keep the data in server/.data
      watchBuiltInDb(M, await createBuiltInDb(M, dir, port), dir);
      console.log('Built-in database restarted.');
    }
    catch (x) { console.error('Restart failed:', x.message); giveUp(); }
  });
}
const createBuiltInDb = (M, dir, port) => M.MongoMemoryServer.create({ instance: { dbPath: dir, storageEngine: 'wiredTiger', port } });
async function startBuiltInDb() {                     // database stored in server/.data, no MongoDB install needed
  let M; try { M = await import('mongodb-memory-server-core'); } catch { dbHelp('Built-in database package is not installed (run: npm install inside the server folder).'); }
  try {
    const dir = path.resolve(process.cwd(), '.data'); fs.mkdirSync(dir, { recursive: true });
    console.log('Starting the built-in database (the first run downloads MongoDB and can take a few minutes - please wait)...');
    const db = await createBuiltInDb(M, dir);
    watchBuiltInDb(M, db, dir);
    return db.getUri('elyvora');
  } catch (x) { dbHelp(`Could not start the built-in database: ${x.message}`); }
}
// Sample events get their dates when the database is first filled, so they expire.
// Past sample events move forward in 9-week steps (same weekday). If NOTHING is upcoming, every past event moves.
async function refreshDemoDates() {
  const today = new Date(); today.setUTCHours(0, 0, 0, 0);
  const open = { status: { $ne: 'cancelled' } };
  if (process.env.NODE_ENV !== 'production' || process.env.DEMO_DATES === 'true') {
    const org = await User.findOne({ email: 'organizer@elyvora.com' });
    const none = !(await Event.exists({ ...open, date: { $gte: today } }));
    const who = none ? {} : { createdBy: { $in: [null, org?._id ?? null] } };
    const old = await Event.find({ ...open, ...who, date: { $lt: today } });
    const step = 63 * 864e5;
    for (const e of old) await Event.updateOne({ _id: e._id }, { date: new Date(+e.date + Math.ceil((today - e.date) / step) * step) });
    if (old.length) console.log(`Moved ${old.length} expired sample event(s) to upcoming dates.`);
  }
  console.log(`Upcoming events: ${await Event.countDocuments({ ...open, date: { $gte: today } })}`);
}
async function checkEmail() {                        // says at start-up whether email really works
  const ok = await emailStatus();
  console.log(ok === true ? `Email: ready (messages go to ${inbox()})` : `\n✖ Email is NOT working, so no messages will arrive: ${ok}\n  Fix: stop the server, run  npm run email  in the server folder, then start it again.\n`);
}
const connect = uri => mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
if (process.env.USE_MEMORY_DB === 'true') dbUri = await startBuiltInDb();   // npm run dev:nodb
try { await connect(dbUri); }
catch (x) {
  const local = /^mongodb:\/\/([^@/]*@)?(127\.0\.0\.1|localhost)(:|\/|$)/.test(dbUri);
  if (!local || process.env.USE_MEMORY_DB === 'true') dbHelp(`Cannot connect to MongoDB at ${mask(dbUri)} (${x.code || x.name}).`);
  console.log('No MongoDB running on this computer - switching to the built-in database.');
  await mongoose.disconnect();
  dbUri = await startBuiltInDb();
  try { await connect(dbUri); } catch (y) { dbHelp(`Cannot connect to the built-in database (${y.code || y.name}).`); }
}
console.log('MongoDB connected:', mask(dbUri));
process.env.MONGO_URI = dbUri;                        // the seed script (auto-run below) uses the same address
if (!(await Event.countDocuments()) || !(await User.countDocuments())) { console.log('Empty database - seeding...'); await promisify(execFile)(process.execPath, ['seed.js']).then(r => process.stdout.write(r.stdout)); }
await refreshDemoDates();
await checkEmail();
{ const g = googleId();
  console.log(!g.id ? 'Google sign-in: OFF (no GOOGLE_CLIENT_ID found - add it to server/.env)'
    : !g.id.endsWith('.apps.googleusercontent.com') ? `Google sign-in: the ID in ${g.file} looks wrong (it must end with .apps.googleusercontent.com)`
    : `Google sign-in: ID loaded from ${g.file}`); }
startJobs();
app.listen(process.env.PORT || 5000, '0.0.0.0', () => { console.log('ELYVORA API running on', process.env.PORT || 5000); if (!fs.existsSync('.env')) console.log('WARNING: no .env file found in', process.cwd(), '- create it there (on Windows the name must be exactly ".env", not ".env.txt")'); });
