const STYLES = {
  published: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  confirmed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  draft: 'bg-slate-100 text-slate-700 border-slate-200',
  in_review: 'bg-sky-50 text-sky-700 border-sky-200',
  pending: 'bg-amber-50 text-amber-800 border-amber-200',
  changes_requested: 'bg-orange-50 text-orange-800 border-orange-200',
  archived: 'bg-slate-200 text-slate-600 border-slate-300',
  rejected: 'bg-red-50 text-red-700 border-red-200',
}

export default function StatusBadge({ status }) {
  const style = STYLES[status] || STYLES.draft
  const label = (status || 'draft').replace(/_/g, ' ')

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${style}`}
    >
      {label}
    </span>
  )
}
