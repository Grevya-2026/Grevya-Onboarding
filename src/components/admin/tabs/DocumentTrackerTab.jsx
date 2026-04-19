import React, { useMemo, useState } from 'react'
import Badge, { docStatusColor } from '../../shared/Badge.jsx'
import { DOCUMENT_CHECKLIST } from '../../../lib/constants.js'
import { useToast } from '../../shared/Toast.jsx'
import SearchBar from '../../shared/SearchBar.jsx'

export default function DocumentTrackerTab({ candidates }) {
  const [search, setSearch] = useState('')
  const [onlyMissing, setOnlyMissing] = useState(false)
  const toast = useToast()

  const rows = useMemo(() => {
    let r = candidates
    if (search) {
      const s = search.toLowerCase()
      r = r.filter((c) =>
        (c.personal?.fullName || '').toLowerCase().includes(s) ||
        (c.emp_id || '').toLowerCase().includes(s)
      )
    }
    if (onlyMissing) {
      r = r.filter((c) => (c.documents || []).some((d) => d.status === 'Pending'))
    }
    return r
  }, [candidates, search, onlyMissing])

  function statusFor(candidate, name) {
    const d = (candidate.documents || []).find((x) => x.name === name)
    return d?.status || 'Pending'
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <SearchBar value={search} onChange={setSearch} placeholder="Search candidate…" />
        <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
          <input type="checkbox" checked={onlyMissing} onChange={(e) => setOnlyMissing(e.target.checked)} />
          Only show candidates with pending documents
        </label>
      </div>

      <div className="card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr>
                <th className="table-th sticky left-0 z-20 bg-slate-50 dark:bg-slate-800">Candidate</th>
                {DOCUMENT_CHECKLIST.map((d) => (
                  <th key={d} className="table-th min-w-[140px] text-center">
                    <div className="line-clamp-2 whitespace-normal">{d}</div>
                  </th>
                ))}
                <th className="table-th">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {rows.map((c) => (
                <tr key={c.id} className="row-striped">
                  <td className="table-td sticky left-0 z-10 bg-inherit">
                    <div className="font-medium text-slate-900 dark:text-slate-100">{c.personal?.fullName || '—'}</div>
                    <div className="text-xs text-slate-500 font-mono">{c.emp_id}</div>
                  </td>
                  {DOCUMENT_CHECKLIST.map((name) => {
                    const status = statusFor(c, name)
                    return (
                      <td key={name} className="table-td text-center">
                        <Badge color={docStatusColor(status)}>{status[0]}</Badge>
                      </td>
                    )
                  })}
                  <td className="table-td">
                    <button
                      onClick={() => toast.show(`Reminder sent to ${c.personal?.fullName || 'candidate'}`, 'success')}
                      className="btn-ghost text-sky-accent"
                    >
                      Send Reminder
                    </button>
                  </td>
                </tr>
              ))}
              {!rows.length && (
                <tr><td colSpan={DOCUMENT_CHECKLIST.length + 2} className="py-10 text-center text-sm text-slate-500">No candidates match.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex items-center gap-4 text-xs text-slate-500">
        <span><Badge color="green">S</Badge> Submitted</span>
        <span><Badge color="yellow">P</Badge> Pending</span>
        <span><Badge color="red">N</Badge> Not Applicable</span>
      </div>
    </div>
  )
}
