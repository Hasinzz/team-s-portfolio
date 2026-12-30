export default function Spinner({ label = 'Loading…', className = '' }) {
  return (
    <div className={`flex items-center justify-center gap-3 py-12 text-slate-500 ${className}`} role="status">
      <span
        className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-obsidian"
        aria-hidden="true"
      />
      <span className="text-sm font-medium">{label}</span>
    </div>
  )
}
