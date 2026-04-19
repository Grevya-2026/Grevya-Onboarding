import React, { useMemo, useState } from 'react'
import SearchBar from '../../shared/SearchBar.jsx'
import Badge, { pipelineStatusColor, pipelineStatusLabel } from '../../shared/Badge.jsx'
import Modal from '../../shared/Modal.jsx'
import { deleteCandidate } from '../../../lib/supabase.js'
import { exportAll, exportOne } from '../../../lib/excel.js'
import { useToast } from '../../shared/Toast.jsx'
import ProfileTab from './ProfileTab.jsx'

const STATUSES = ['all', 'received', 'docs_verified', 'hr_review', 'complete']

export default function CandidatesTab({ candidates, refresh }) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [deptFilter, setDeptFilter] = useState('all')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [sortKey, setSortKey] = useState('created_at')
  const [sortDir, setSortDir] = useState('desc')
  const [selected, setSelected] = useState(null) // candidate
  const [confirmDelete, setConfirmDelete] = useState(null)
  const toast = useToast()

  const departments = useMemo(() => {
    const set = new Set()
    candidates.forEach((c) => {
      const d = c.employment?.[0]?.department
      if (d) set.add(d)
    })
    return ['all', ...Array.from(set).sort()]
  }, [candidates])

  const filtered = useMemo(() => {
    let list = candidates
    if (statusFilter !== 'all') list = list.filter((c) => c.status === statusFilter)
    if (deptFilter !== 'all') list = list.filter((c) => c.employment?.[0]?.department === deptFilter)
    if (dateFrom) list = list.filter((c) => c.created_at >= dateFrom)
    if (dateTo) list = list.filter((c) => c.created_at <= dateTo + 'T23:59:59')
    if (search) {
      const s = search.toLowerCase()
      list = list.filter((c) =>
        (c.emp_id || '').toLowerCase().includes(s) ||
        (c.personal?.fullName || '').toLowerCase().includes(s) ||
        (c.personal?.personalEmail || '').toLowerCase().includes(s) ||
        (c.personal?.mobile || '').toLowerCase().includes(s)
      )
    }
    return [...list].sort((a, b) => {
      const av = getKey(a, sortKey)
      const bv = getKey(b, sortKey)
      const cmp = (av || '').toString().localeCompare((bv || '').toString(), undefined, { numeric: true })
      return sortDir === 'asc' ? cmp : -cmp
    })
  }, [candidates, statusFilter, deptFilter, dateFrom, dateTo, search, sortKey, sortDir])

  function toggleSort(key) {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    else { setSortKey(key); setSortDir('asc') }
  }

  async function doDelete() {
    if (!confirmDelete) return
    try {
      await deleteCandidate(confirmDelete.id)
      toast.show(`Deleted ${confirmDelete.emp_id || confirmDelete.personal?.fullName}`, 'success')
      setConfirmDelete(null)
      await refresh()
    } catch (e) {
      toast.show('Delete failed: ' + (e.message || e), 'error')
    }
  }

  function docStatus(c) {
    const docs = c.documents || []
    const total = docs.length
    const submitted = docs.filter((d) => d.status === 'Submitted').length
    return `${submitted}/${total}`
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <SearchBar value={search} onChange={setSearch} placeholder="Search name, email, EMP ID, mobile…" />
        <select className="input-base max-w-[160px]" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          {STATUSES.map((s) => <option key={s} value={s}>{s === 'all' ? 'All statuses' : pipelineStatusLabel(s)}</option>)}
        </select>
        <select className="input-base max-w-[180px]" value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}>
          {departments.map((d) => <option key={d} value={d}>{d === 'all' ? 'All departments' : d}</option>)}
        </select>
        <input type="date" className="input-base max-w-[160px]" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
        <input type="date" className="input-base max-w-[160px]" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
        <div className="ml-auto flex gap-2">
          <button
            onClick={() => {
              exportAll(filtered)
              toast.show('Exported ' + filtered.length + ' records.', 'success')
            }}
            className="btn-primary"
          >
            Export to Excel
          </button>
        </div>
      </div>

      <div className="card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr>
                <Th onClick={() => toggleSort('emp_id')} sortKey={sortKey} dir={sortDir} myKey="emp_id">EMP ID</Th>
                <Th onClick={() => toggleSort('fullName')} sortKey={sortKey} dir={sortDir} myKey="fullName">Full Name</Th>
                <th className="table-th">Mobile</th>
                <th className="table-th">Email</th>
                <Th onClick={() => toggleSort('created_at')} sortKey={sortKey} dir={sortDir} myKey="created_at">Submitted</Th>
                <th className="table-th">Docs</th>
                <th className="table-th">Status</th>
                <th className="table-th">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {filtered.map((c) => (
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
                  <td className="table-td">{c.personal?.mobile || '—'}</td>
                  <td className="table-td">{c.personal?.personalEmail || '—'}</td>
                  <td className="table-td">{fmtDate(c.created_at)}</td>
                  <td className="table-td">{docStatus(c)}</td>
                  <td className="table-td">
                    <Badge color={pipelineStatusColor(c.status)}>{pipelineStatusLabel(c.status)}</Badge>
                  </td>
                  <td className="table-td">
                    <div className="flex items-center gap-1">
                      <button onClick={() => setSelected(c)} className="btn-ghost px-2">View</button>
                      <button onClick={() => exportOne(c)} className="btn-ghost px-2">Export</button>
                      <button onClick={() => setConfirmDelete(c)} className="btn-ghost px-2 text-red-600">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
              {!filtered.length && (
                <tr><td colSpan={8} className="py-10 text-center text-sm text-slate-500">No candidates match your filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected?.personal?.fullName || 'Candidate Profile'}
        side
      >
        {selected && <ProfileTab candidate={selected} onUpdate={(c) => { setSelected(c); refresh() }} />}
      </Modal>

      <Modal open={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="Delete candidate?" size="sm">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          This will permanently remove <strong>{confirmDelete?.personal?.fullName}</strong>’s record.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button onClick={() => setConfirmDelete(null)} className="btn-secondary">Cancel</button>
          <button onClick={doDelete} className="btn-danger">Delete</button>
        </div>
      </Modal>
    </div>
  )
}

function Th({ onClick, sortKey, dir, myKey, children }) {
  const active = sortKey === myKey
  return (
    <th className="table-th cursor-pointer select-none" onClick={onClick}>
      <span className="inline-flex items-center gap-1">
        {children}
        {active && <span className="text-sky-accent">{dir === 'asc' ? '▲' : '▼'}</span>}
      </span>
    </th>
  )
}

function getKey(c, key) {
  if (key === 'fullName') return c.personal?.fullName || ''
  return c[key] || ''
}

function fmtDate(s) {
  if (!s) return '—'
  return new Date(s).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
}
