// No API key needed. Creates a matching photo for every event + category from its description
// (free Pollinations image service) and pre-loads each one so the site shows them instantly.
// Run:  node fixImages.js      (Node 18+)  — takes a few minutes the first time.
import 'dotenv/config';
import mongoose from 'mongoose';
import { Event, Category } from './models.js';
const STYLE = 'professional photograph, cinematic lighting, vibrant, high quality, no text, no watermark';
const url = (desc, seed) => `https://image.pollinations.ai/prompt/${encodeURIComponent(desc + ', ' + STYLE)}?width=900&height=600&nologo=true&seed=${seed}`;
const EVENTS = {
  'Summer Music Festival': 'huge outdoor summer music festival, crowd with hands up, colorful stage lights at night',
  'Indie Acoustic Nights': 'singer with acoustic guitar on small stage, warm intimate lighting',
  'Electronic Sunrise DJ Set': 'DJ performing at electronic music party, neon lights, dancing crowd',
  'Theatre Night: The Last Act': 'theatre stage with red curtains and actors under spotlight',
  'Contemporary Art Exhibition': 'modern art gallery with visitors looking at paintings on white walls',
  'Street Food Carnival': 'busy Indian street food festival with colorful food stalls',
  "Chef's Table Wine Evening": 'elegant fine dining table with wine glasses and gourmet plated dishes',
  'Esports Arena Cup': 'esports tournament arena with gamers and big glowing screens',
  'Retro Gaming Expo': 'retro arcade machines glowing with neon lights',
  'Tech Leaders Summit': 'business conference hall with speaker on stage and audience',
  'Startup Pitch Day': 'startup founder pitching on stage to investors in modern venue',
  'Royal Wedding Expo': 'luxurious Indian wedding stage decoration with flowers and gold',
  'Sunset Yoga Retreat': 'group practicing yoga on a beach at sunset',
  'Marathon: Run for Chennai': 'marathon runners racing on a city road at sunrise',
  'Pro Kabaddi Fan Night': 'kabaddi match in packed indoor stadium with cheering fans',
  'AI & Web Hackathon 48h': 'young developers coding on laptops at a hackathon',
  'Stand-Up Comedy Live': 'comedian with microphone on stage in comedy club spotlight',
  'Couture Fashion Week': 'fashion model walking runway at couture fashion show',
  'Photography Masterclass': 'photography workshop with camera and instructor teaching students' };
const CATS = {
  Music: 'live concert crowd and stage lights', Arts: 'art gallery with colorful paintings', Food: 'delicious food festival spread',
  Gaming: 'gaming setup with glowing keyboard and monitors', Corporate: 'corporate conference hall with audience', Wedding: 'elegant wedding reception decor with flowers',
  Wellness: 'yoga and meditation at sunrise', Sports: 'stadium sports action with crowd', Tech: 'developers working on laptops, technology event',
  Comedy: 'stand-up comedy stage with microphone', Fashion: 'fashion runway show', Education: 'workshop classroom with students learning' };
async function warm(u) {            // asks the service to generate it now so it is cached for your visitors
  try { return (await fetch(u, { signal: AbortSignal.timeout(120000) })).ok; } catch { return false; }
}
await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/elyvora');
let n = 1;
for (const [t, d] of Object.entries(EVENTS)) { const u = url(d, n++); await Event.updateOne({ title: t }, { image: u }); console.log((await warm(u)) ? 'OK  ' : 'SLOW', t); }
for (const [c, d] of Object.entries(CATS)) { const u = url(d, n++); await Category.updateOne({ name: c }, { image: u }); console.log((await warm(u)) ? 'OK  ' : 'SLOW', 'category', c); }
console.log('Done — hard refresh the website (Ctrl+Shift+R).'); process.exit();
