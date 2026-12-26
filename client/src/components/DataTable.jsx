// Simple responsive table: cols = [{ h: 'Header', r: row => cell }]
export default function DataTable({ cols, rows, empty = 'Nothing here yet.' }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-black/5 bg-white shadow-soft dark:border-white/10 dark:bg-[#111a2c]"><table className="w-full min-w-[640px] text-sm">
      <thead><tr>{cols.map(c => <th key={c.h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-white/55">{c.h}</th>)}</tr></thead>
      <tbody>{rows.map((r, i) => <tr key={r._id || i} className="border-t border-black/5 transition hover:bg-gold/5 dark:border-white/10">{cols.map(c => <td key={c.h} className="px-4 py-3 align-middle">{c.r(r)}</td>)}</tr>)}</tbody>
    </table>{!rows.length && <p className="p-8 text-center text-slate-500 dark:text-white/60">{empty}</p>}</div>
  );
}
export const Badge = ({ tone = 'gold', children }) => <span className={`rounded-full px-3 py-0.5 text-xs font-semibold capitalize ${{ gold: 'bg-gold/20 text-bronze dark:text-gold', green: 'bg-green-500/15 text-green-600', red: 'bg-red-500/15 text-red-500', gray: 'bg-slate-500/15 text-slate-500 dark:text-white/60' }[tone]}`}>{children}</span>;
