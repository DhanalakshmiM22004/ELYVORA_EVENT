const CITY = { Chennai: [13.0827, 80.2707], Bengaluru: [12.9716, 77.5946], Mumbai: [19.076, 72.8777] };
export const isOutdoor = e => e.outdoor ?? (['Sports', 'Wellness'].includes(e.category) || /festival|carnival|marathon|retreat|open air/i.test(e.title));
export async function forecast(city, dateISO) {          // Open-Meteo: free, no key, 16-day forecast
  const [lat, lon] = CITY[city] || CITY.Chennai;
  try {
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=weathercode,temperature_2m_max,precipitation_probability_max&timezone=Asia%2FKolkata&forecast_days=16`);
    const j = await r.json(), i = j.daily.time.indexOf(dateISO);
    return i < 0 ? null : { date: dateISO, temp: j.daily.temperature_2m_max[i], rainChance: j.daily.precipitation_probability_max[i], code: j.daily.weathercode[i] };
  } catch { return null; }
}
