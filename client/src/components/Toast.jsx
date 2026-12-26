// Brand toast: dark glass card with a gold accent (use type="warn" | "success")
export default function Toast({ msg, type = 'warn' }) {
  const c = type === 'success' ? 'bg-emerald-500 text-white' : 'bg-gold text-ink';
  return (
    <div role="status" className="fixed bottom-6 left-1/2 z-[120] flex max-w-[92vw] -translate-x-1/2 items-center gap-3 overflow-hidden rounded-2xl border border-gold/30 bg-ink/95 py-3 pl-3 pr-6 text-sm font-medium text-white shadow-soft backdrop-blur">
      <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-bold ${c}`}>{type === 'success' ? '✓' : '!'}</span>{msg}
    </div>
  );
}
