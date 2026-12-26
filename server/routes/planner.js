import { Router } from 'express';
import { Event } from '../models.js';
const r = Router();
r.post('/', async (req, res) => {
  const { prompt = '', interests = [], budget = 1000, city = '', from, to } = req.body;
  // an amount written in the request ("I have 500", "under Rs 800") wins over the budget box
  const said = String(prompt).replace(/,/g, '').match(/(?:₹|\brs\.?|\binr|\bhave|\bunder|\bbelow|\bbudget(?: of| is)?)\s*(?:₹|rs\.?)?\s*(\d{2,6})\b|\b(\d{2,6})\s*(?:rupees|rs\b|inr|money|budget)/i);
  const B = +(said?.[1] || said?.[2]) || +budget || 1000;
  const today = new Date(); today.setUTCHours(0, 0, 0, 0);
  const f = { status: { $ne: 'cancelled' }, price: { $lte: B }, date: { $gte: today } };
  if (city) f.city = city;
  if (from && new Date(from) > today) f.date.$gte = new Date(from);
  if (to) f.date.$lte = new Date(to);
  const cands = await Event.find(f).lean();
  if (!cands.length) return res.json({ plan: [], options: [], budget: B, total: 0, summary: 'No events match those filters. Try a higher budget, another city or wider dates.', mode: 'rules' });
  // every event the person can afford: chosen interests first, then by date
  const options = [...cands].sort((a, b) => interests.includes(b.category) - interests.includes(a.category) || a.date - b.date);
  // 1) Claude (if ANTHROPIC_API_KEY is set)
  if (process.env.ANTHROPIC_API_KEY) {
    try {
      const list = cands.map(e => ({ id: String(e._id), title: e.title, category: e.category, city: e.city, date: e.date.toISOString().slice(0, 10), price: e.price }));
      const x = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
        body: JSON.stringify({ model: 'claude-sonnet-4-6', max_tokens: 700, messages: [{ role: 'user', content: `You plan events. Budget: Rs ${B}. Interests: ${interests.join(', ') || 'any'}. Request: "${prompt}". Choose up to 4 events whose prices sum to at most the budget, varied and matching interests. Events: ${JSON.stringify(list)}. Reply ONLY JSON: {"ids":["..."],"summary":"2 friendly sentences"}` }] }) });
      const j = await x.json(), out = JSON.parse((j.content?.[0]?.text || '').replace(/```json|```/g, '').trim());
      const plan = out.ids.map(id => cands.find(e => String(e._id) === id)).filter(Boolean);
      const total = plan.reduce((n, e) => n + e.price, 0);
      if (plan.length && total <= B) return res.json({ plan, options, budget: B, total, summary: out.summary, mode: 'ai' });
    } catch (e) { console.log('Planner AI fallback:', e.message); }
  }
  // 2) Rule-based: interest match + popularity, fit into budget, avoid repeating a category
  const words = (prompt + ' ' + interests.join(' ')).toLowerCase();
  const score = e => (interests.includes(e.category) ? 5 : 0) + (words.includes(e.category.toLowerCase()) ? 3 : 0) + (e.price === 0 ? 1 : 0) + e.views / 600;
  const plan = [], seen = new Set(); let total = 0;
  for (const e of cands.sort((a, b) => score(b) - score(a))) if (total + e.price <= B && plan.length < 4 && !seen.has(e.category)) { plan.push(e); seen.add(e.category); total += e.price; }
  res.json({ plan, options, budget: B, total, mode: 'rules', summary: `A ${plan.length}-event plan for Rs ${B}, with Rs ${B - total} left over. ${options.length} upcoming event(s) fit this budget.` });
});
export default r;
