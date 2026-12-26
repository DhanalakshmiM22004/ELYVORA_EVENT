// Run:  npm run social      — asks for your Google Client ID and saves it into server/.env
import fs from 'fs';
import readline from 'readline';
const FILE = '.env', rl = readline.createInterface({ input: process.stdin }), lines = rl[Symbol.asyncIterator]();
const ask = async q => { process.stdout.write(q); const { value } = await lines.next(); return value || ''; };   // works when typing AND when pasting
let text = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8') : '';
const get = k => (text.match(new RegExp(`^${k}=(.*)$`, 'm')) || [])[1] || '';
const set = (k, v) => { text = new RegExp(`^${k}=`, 'm').test(text) ? text.replace(new RegExp(`^${k}=.*$`, 'm'), `${k}=${v}`) : text + (text && !text.endsWith('\n') ? '\n' : '') + `${k}=${v}\n`; };
console.log('\nELYVORA social login setup (press Enter to skip / keep the current value)\n');
const g = (await ask(`Google Client ID [${get('GOOGLE_CLIENT_ID') || 'not set'}]: `)).trim();
if (g) { if (!g.endsWith('.apps.googleusercontent.com')) console.log('  ! That does not look like a Google Client ID (it ends with .apps.googleusercontent.com). Not saved.'); else set('GOOGLE_CLIENT_ID', g); }
fs.writeFileSync(FILE, text); rl.close();
console.log(`\nSaved to ${process.cwd()}/${FILE}. No restart needed — just refresh the website and click the button.\n`);
