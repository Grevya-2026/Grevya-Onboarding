import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { listCandidates, countCandidates, supabase, CANDIDATES } from '../../lib/supabase.js'
import { SAMPLE_CANDIDATES } from '../../lib/sampleData.js'
import ThemeToggle from '../shared/ThemeToggle.jsx'
import Logo from '../shared/Logo.jsx'
import DashboardTab from './tabs/DashboardTab.jsx'
import CandidatesTab from './tabs/CandidatesTab.jsx'
import EmployeesTab from './tabs/EmployeesTab.jsx'
import DocumentTrackerTab from './tabs/DocumentTrackerTab.jsx'
import { useToast } from '../shared/Toast.jsx'

const TABS = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'candidates', label: 'Candidates' },
  { key: 'employees', label: 'Employees' },
  { key: 'documents', label: 'Document Tracker' },
]

export default function AdminDashboard({ onLogout }) {
  const [tab, setTab] = useState('dashboard')
  const [candidates, setCandidates] = useState([])
  const [loading, setLoading] = useState(true)
  const [seeded, setSeeded] = useState(false)
  const toast = useToast()

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const rows = await listCandidates()
      setCandidates(rows)
    } catch (e) {
      toast.show('Failed to load: ' + (e.message || e), 'error')
    } finally {
      setLoading(false)
    }
  }, [toast])

  // Seed sample data if empty (only once per session)
  useEffect(() => {
    async function boot() {
      if (seeded) return
      try {
        const n = await countCandidates()
        if (n === 0) {
          const payload = SAMPLE_CANDIDATES.map((c) => ({
            emp_id: c.emp_id,
            status: c.status,
            personal: c.personal,
            qualification: c.qualification,
            employment: c.employment,
            family: c.family,
            payroll: c.payroll,
            documents: c.documents,
            files: c.files || {},
          }))
          const { error } = await supabase.from(CANDIDATES).insert(payload)
          if (error) throw error
          toast.show('Loaded 3 demo candidates.', 'info')
        }
      } catch (e) {
        console.warn('Seed skipped:', e)
      } finally {
        setSeeded(true)
        refresh()
      }
    }
    boot()
  }, [seeded, refresh, toast])

  // Visible candidates exclude drafts from most admin views
  const visible = useMemo(
    () => candidates.filter((c) => c.status !== 'draft'),
    [candidates]
  )

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <img src="/Grevya%20Logo.png" alt="Grevya Technologies" className="h-11 w-auto object-contain" />
            <div className="ml-2 border-l border-slate-300 pl-3 dark:border-slate-700">
              <div className="text-sm font-semibold text-navy dark:text-sky-300">Admin Console</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={refresh} className="btn-ghost" title="Refresh">
              ↻ Refresh
            </button>
            <ThemeToggle />
            <button onClick={onLogout} className="btn-secondary">Logout</button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-7xl gap-1 px-4">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`relative -mb-px border-b-2 px-4 py-3 text-sm font-medium transition
                ${tab === t.key
                  ? 'border-navy text-navy dark:border-sky-300 dark:text-sky-300'
                  : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6">
        {loading ? (
          <div className="py-20 text-center text-slate-500">Loading…</div>
        ) : candidates.length === 0 ? (
          <EmptyState onRefresh={refresh} />
        ) : (
          <>
            {tab === 'dashboard' && <DashboardTab candidates={visible} onJumpToCandidates={() => setTab('candidates')} />}
            {tab === 'candidates' && <CandidatesTab candidates={visible} refresh={refresh} />}
            {tab === 'employees' && <EmployeesTab candidates={visible} refresh={refresh} />}
            {tab === 'documents' && <DocumentTrackerTab candidates={visible} />}
          </>
        )}
      </main>
    </div>
  )
}

function EmptyState({ onRefresh }) {
  return (
    <div className="py-20 text-center">
      <div className="mx-auto mb-4 flex h-24 w-24 items-center justify-center rounded-full bg-slate-100 text-4xl dark:bg-slate-800">
        📋
      </div>
      <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200">No candidates yet</h3>
      <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
        Share the application link with candidates. Submissions will show up here.
      </p>
      <button onClick={onRefresh} className="btn-primary mt-6">Refresh</button>
    </div>
  )
}
