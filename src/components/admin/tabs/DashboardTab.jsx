import React, { useMemo } from 'react'
import Badge, { pipelineStatusColor, pipelineStatusLabel } from '../../shared/Badge.jsx'

export default function DashboardTab({ candidates, onJumpToCandidates }) {
  const metrics = useMemo(() => {
    const total = candidates.length
    const complete = candidates.filter((c) => c.status === 'complete').length
    const pending = candidates.filter((c) => c.status !== 'complete').length
    const missingDocs = candidates.filter((c) =>
      (c.documents || []).some((d) => d.status === 'Pending')
    ).length
    return { total, complete, pending, missingDocs }
  }, [candidates])

  const byStatus = useMemo(() => {
    const map = {}
    for (const c of candidates) {
      const key = c.status || 'unknown'
      map[key] = (map[key] || 0) + 1
    }
    return Object.entries(map).map(([status, n]) => ({ status, n }))
  }, [candidates])

  const recent = useMemo(
    () => [...candidates].slice(0, 5),
    [candidates]
  )

  return (
    <div className="space-y-6">
      {/* Metric cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard label="Total Candidates" value={metrics.total} accent="bg-navy" />
        <MetricCard label="Onboarding Complete" value={metrics.complete} accent="bg-emerald-600" />
        <MetricCard label="Pending / In Progress" value={metrics.pending} accent="bg-amber-500" />
        <MetricCard label="Docs Missing" value={metrics.missingDocs} accent="bg-red-500" />
      </div>

      {/* Bar chart */}
      <div className="card">
        <h3 className="mb-4 text-base font-semibold text-slate-700 dark:text-slate-200">Candidates by Status</h3>
        <SvgBarChart data={byStatus} />
      </div>

      {/* Recent */}
      <div className="card">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-700 dark:text-slate-200">Recent Submissions</h3>
          <button onClick={onJumpToCandidates} className="btn-ghost text-sky-accent">View all →</button>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr>
                <th className="table-th">EMP ID</th>
                <th className="table-th">Name</th>
                <th className="table-th">Submitted</th>
                <th className="table-th">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {recent.map((c) => (
                <tr key={c.id} className="row-striped">
                  <td className="table-td font-mono text-xs">{c.emp_id || '—'}</td>
                  <td className="table-td">{c.personal?.fullName || '—'}</td>
                  <td className="table-td">{fmtDate(c.created_at)}</td>
                  <td className="table-td">
                    <Badge color={pipelineStatusColor(c.status)}>
                      {pipelineStatusLabel(c.status)}
                    </Badge>
                  </td>
                </tr>
              ))}
              {!recent.length && (
                <tr><td colSpan={4} className="py-6 text-center text-sm text-slate-500">No records</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function MetricCard({ label, value, accent }) {
  return (
    <div className="card relative overflow-hidden">
      <div className={`absolute right-0 top-0 h-20 w-20 -translate-y-6 translate-x-6 rounded-full opacity-10 ${accent}`} />
      <div className="relative">
        <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</div>
        <div className="mt-2 text-3xl font-bold text-navy dark:text-sky-300">{value}</div>
      </div>
    </div>
  )
}

function SvgBarChart({ data }) {
  if (!data.length) {
    return <p className="text-sm text-slate-500">No data yet.</p>
  }
  const w = 640, h = 220, padL = 40, padB = 40, padT = 20
  const max = Math.max(1, ...data.map((d) => d.n))
  const barW = (w - padL - 20) / data.length - 16
  const step = (w - padL - 20) / data.length

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full min-w-[560px]">
        {/* y grid */}
        {[0, 0.25, 0.5, 0.75, 1].map((t, i) => {
          const y = h - padB - t * (h - padB - padT)
          return (
            <g key={i}>
              <line x1={padL} x2={w - 10} y1={y} y2={y} stroke="currentColor" className="text-slate-200 dark:text-slate-700" strokeDasharray="3,3" />
              <text x={padL - 8} y={y + 4} textAnchor="end" className="fill-slate-500 text-[10px]">
                {Math.round(max * t)}
              </text>
            </g>
          )
        })}
        {/* bars */}
        {data.map((d, i) => {
          const x = padL + 16 + i * step
          const barHeight = (d.n / max) * (h - padB - padT)
          const y = h - padB - barHeight
          return (
            <g key={d.status}>
              <rect x={x} y={y} width={barW} height={barHeight} rx="6" className="fill-sky-accent" />
              <text x={x + barW / 2} y={y - 6} textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[11px] font-semibold">
                {d.n}
              </text>
              <text x={x + barW / 2} y={h - padB + 16} textAnchor="middle" className="fill-slate-500 text-[11px]">
                {pipelineStatusLabel(d.status)}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

function fmtDate(s) {
  if (!s) return '—'
  const d = new Date(s)
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
}
