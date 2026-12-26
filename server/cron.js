import cron from 'node-cron';
import { Booking, Event, User } from './models.js';
import { notify, startAt } from './services.js';
import { forecast, isOutdoor } from './weather.js';
const OFFS = [['7d', 7 * 864e5, '7 days'], ['1d', 864e5, '1 day'], ['2h', 72e5, '2 hours'], ['30m', 18e5, '30 minutes']];
async function reminders() {
  const now = Date.now();
  for (const b of await Booking.find({ status: { $ne: 'cancelled' } }).populate('event')) {
    const e = b.event; if (!e || e.status === 'cancelled') continue;
    const st = +startAt(e); if (st < now) continue;
    const due = OFFS.filter(([, ms]) => now >= st - ms && +b.createdAt < st - ms && !b.reminders.includes(ms + ''));
    if (!due.length) continue;
    const [, ms, label] = due[due.length - 1];
    await notify(b.user, 'reminder', `Reminder: ${e.title} starts in ${label}`, `${e.title} - ${new Date(e.date).toDateString()}, ${e.time} at ${e.venue}, ${e.city}. Booking ${b.bookingId}.`, { link: '/bookings' });
    b.reminders.push(...due.map(d => d[1] + '')); await b.save();
  }
}
async function weatherAlerts() {
  const now = Date.now();
  for (const e of await Event.find({ status: 'active', date: { $gte: new Date(now - 864e5), $lte: new Date(now + 6 * 864e5) } })) {
    if (!isOutdoor(e)) continue;
    const day = new Date(e.date).toISOString().slice(0, 10), w = await forecast(e.city, day);
    if (!w || w.rainChance < 60) continue;
    for (const uid of await Booking.distinct('user', { event: e._id, status: { $ne: 'cancelled' } }))
      await notify(uid, 'weather', `Rain expected - ${e.title}`, `${w.rainChance}% chance of rain on ${day} in ${e.city}. Check indoor alternatives on the event page.`, { key: `weather:${e._id}:${uid}:${day}`, link: `/events/${e._id}` });
  }
}
async function upcomingSaved() {
  const now = Date.now();
  for (const u of await User.find({ 'saved.0': { $exists: true } })) {
    for (const e of await Event.find({ _id: { $in: u.saved }, status: 'active', date: { $gte: new Date(now), $lte: new Date(now + 3 * 864e5) } }))
      await notify(u._id, 'upcoming', `Coming up: ${e.title}`, `A saved event starts on ${new Date(e.date).toDateString()} at ${e.time}. Book your tickets before they sell out!`, { key: `upcoming:${e._id}:${u._id}`, link: `/events/${e._id}` });
  }
}
export function startJobs() {
  const safe = fn => () => fn().catch(x => console.log('job error', x.message));
  cron.schedule('*/5 * * * *', safe(reminders));
  cron.schedule('0 * * * *', safe(weatherAlerts));
  cron.schedule('0 9 * * *', safe(upcomingSaved));
  console.log('Reminder / weather / upcoming jobs started');
}
