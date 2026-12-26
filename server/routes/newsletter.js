import { Router } from 'express';
import { Subscriber } from '../models.js';
import { mail } from '../services.js';
import { inbox } from './contact.js';
const r = Router();
r.post('/', async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ message: 'Please enter a valid email address.' });
  const isNew = !(await Subscriber.exists({ email }));
  let sent = false;
  if (isNew) {
    await Subscriber.create({ email });
    sent = await mail(email, 'Welcome to the ELYVORA newsletter', 'Thanks for subscribing! You will be the first to hear about new events, offers and exclusive updates.', [], '/events', 'Explore events');
    await mail(inbox(), 'New newsletter subscriber', `${email.replace(/[<>&"]/g, '')} subscribed to the newsletter.`);
  }
  res.json({ message: !isNew ? "You're already subscribed — thank you!" : sent ? "You're subscribed! Check your inbox." : "You're subscribed!" });
});
export default r;
