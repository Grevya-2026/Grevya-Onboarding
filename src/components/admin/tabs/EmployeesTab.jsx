import React, { useMemo, useState } from 'react'
import SearchBar from '../../shared/SearchBar.jsx'
import Badge from '../../shared/Badge.jsx'
import Modal from '../../shared/Modal.jsx'
import ProfileTab from './ProfileTab.jsx'
import { employmentStatus, LETTER_LABELS } from '../../../lib/letters.js'

const VIEWS = [
  { key: 'active', label: 'Active Employees' },
  { key: 'exited', label: 'Ex-Employees' },
  { key: 'all', label: 'All' },
]

export default function EmployeesTab({ candidates, refresh }) {
  const [view, setView] = useState('active')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)

  // Only candidates who completed onboarding are employees.
  const employees = useMemo(
    () => candidates.filter((c) => c.status === 'complete'),
    [candidates]
  )

  const filtered = useMemo(() => {
    let list = employees
    if (view !== 'all') list = list.filter((c) => employmentStatus(c) === view)
    if (search) {
      const s = search.toLowerCase()
      list = list.filter((c) =>
        (c.emp_id || '').toLowerCase().includes(s) ||
        (c.personal?.fullName || '').toLowerCase().includes(s) ||
        (c.personal?.department || '').toLowerCase().includes(s) ||
        (c.personal?.designation || '').toLowerCase().includes(s)
      )
    }
    return list
  }, [employees, view, search])

  const counts = useMemo(() => ({
    active: employees.filter((c) => employmentStatus(c) === 'active').length,
    exited: employees.filter((c) => employmentStatus(c) === 'exited').length,
    all: employees.length,
  }), [employees])

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="inline-flex rounded-lg ring-1 ring-slate-200 dark:ring-slate-700">
          {VIEWS.map((v) => (
            <button
              key={v.key}
              onClick={() => setView(v.key)}
              className={`px-4 py-2 text-sm font-medium transition first:rounded-l-lg last:rounded-r-lg
                ${view === v.key
                  ? 'bg-navy text-white'
                  : 'bg-white text-slate-600 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'}`}
            >
              {v.label} <span className="ml-1 opacity-70">({counts[v.key]})</span>
            </button>
          ))}
        </div>
        <SearchBar value={search} onChange={setSearch} placeholder="Search name, EMP ID, department…" />
      </div>

      <div className="card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr>
                <th className="table-th">EMP ID</th>
                <th className="table-th">Full Name</th>
                <th className="table-th">Designation</th>
                <th className="table-th">Department</th>
                <th className="table-th">Date of Joining</th>
                <th className="table-th">Last Working Day</th>
                <th className="table-th">Status</th>
                <th className="table-th">Letters</th>
                <th className="table-th">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {filtered.map((c) => {
                const s = employmentStatus(c)
                const lettersCount = Object.keys(c.letters || {}).length
                return (
                  <tr key={c.id} className="row-striped transition hover:bg-sky-50/40 dark:hover:bg-slate-800/50">
                    <td className="table-td font-mono text-xs">{c.emp_id || '—'}</td>
                    <td className="table-td">
                      <button
                        onClick={() => setSelected(c)}
                        className="font-medium text-navy hover:underline dark:text-sky-300"
                      >
                        {c.personal?.fullName || '—'}
                      </button>
                    </td>
                    <td className="table-td">{c.personal?.designation || '—'}</td>
                    <td className="table-td">{c.personal?.department || '—'}</td>
                    <td className="table-td">{c.personal?.dateOfJoining || '—'}</td>
                    <td className="table-td">{c.exit?.lastWorkingDay || '—'}</td>
                    <td className="table-td">
                      {s === 'active'
                        ? <Badge color="green">Active</Badge>
                        : <Badge color="red">Exited</Badge>}
                    </td>
                    <td className="table-td">
                      {lettersCount ? (
                        <div className="flex flex-wrap gap-1">
                          {Object.entries(c.letters).map(([k]) => (
                            <span key={k} className="inline-flex rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-sky-800 ring-1 ring-sky-200 dark:bg-sky-900/40 dark:text-sky-300 dark:ring-sky-800">
                              {LETTER_LABELS[k]?.split(' ')[0]}
                            </span>
                          ))}
                        </div>
                      ) : <span className="text-xs text-slate-400">—</span>}
                    </td>
                    <td className="table-td">
                      <button onClick={() => setSelected(c)} className="btn-ghost px-2">View</button>
                    </td>
                  </tr>
                )
              })}
              {!filtered.length && (
                <tr><td colSpan={9} className="py-10 text-center text-sm text-slate-500">No employees in this view.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected?.personal?.fullName || 'Employee Profile'}
        side
      >
        {selected && <ProfileTab candidate={selected} onUpdate={(c) => { setSelected(c); refresh() }} />}
      </Modal>
    </div>
  )
}
