import { useState } from 'react'
import { History } from 'lucide-react'
import { getContentHistory } from '../../services/adminService'

export default function HistoryDrawer({ tableName, recordId }) {
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)

  if (!recordId) return null

  async function toggle() {
    if (open) {
      setOpen(false)
      return
    }
    setOpen(true)
    setLoading(true)
    try {
      const rows = await getContentHistory(tableName, recordId)
      setItems(rows)
    } catch {
      setItems([])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <button
        type="button"
        onClick={toggle}
        className="flex w-full items-center justify-between text-xs font-semibold text-slate-700"
      >
        <span className="inline-flex items-center gap-2">
          <History className="h-4 w-4 text-slate-500" aria-hidden="true" />
          <span>Modification History</span>
        </span>
        <span className="text-bluetti-ink">{open ? 'Hide' : 'Show'}</span>
      </button>

      {open && (
        <div className="mt-3 space-y-2 border-t border-slate-200 pt-3">
          {loading ? (
            <p className="text-xs text-slate-500">Loading history…</p>
          ) : items.length === 0 ? (
            <p className="text-xs text-slate-500">No recorded changes yet.</p>
          ) : (
            items.map((row) => (
              <div
                key={row.id}
                className="flex items-center justify-between rounded-lg bg-white px-3 py-2 text-xs"
              >
                <span className="font-semibold text-slate-800">{row.action}</span>
                <span className="text-slate-500">
                  {new Date(row.changed_at).toLocaleString()}
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}
