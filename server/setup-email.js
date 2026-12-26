// npm run email  — connects the website to the ELYVORA Gmail account and sends a test message
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import readline from 'readline/promises';
import nodemailer from 'nodemailer';
process.chdir(path.dirname(fileURLToPath(import.meta.url)));
const user = 'elyvoraevent@gmail.com';
console.log(`\nSet up email for ${user}\n1. Sign in to that account and turn on 2-Step Verification.\n2. Open https://myaccount.google.com/apppasswords and create an app password.\n`);
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const pass = (await rl.question('Paste the 16-letter app password here: ')).replace(/\s/g, ''); rl.close();
try {
  const tx = nodemailer.createTransport({ host: 'smtp.gmail.com', port: 465, secure: true, auth: { user, pass } });
  await tx.sendMail({ from: `ELYVORA <${user}>`, to: user, subject: 'ELYVORA email is working', text: 'Your website can now send email.' });
} catch (x) { console.log(`\n✖ Gmail did not accept it: ${x.message}\nNothing was changed. Use an app password, not your normal password.`); process.exit(1); }
const set = { SMTP_HOST: 'smtp.gmail.com', SMTP_PORT: '465', SMTP_USER: user, SMTP_PASS: pass, MAIL_FROM: `ELYVORA <${user}>`, CONTACT_TO: user };
const old = fs.existsSync('.env') ? fs.readFileSync('.env', 'utf8') : fs.readFileSync('.env.example', 'utf8');
const keep = old.split(/\r?\n/).filter(l => !(l.split('=')[0] in set)).join('\n').trimEnd();
fs.writeFileSync('.env', keep + '\n' + Object.entries(set).map(([k, v]) => `${k}=${v}`).join('\n') + '\n');
console.log('\n✓ Test email sent and server/.env updated. Restart the server (Ctrl+C, then npm run dev).');
