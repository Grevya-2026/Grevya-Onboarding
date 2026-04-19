import React from 'react'
import { exportOne } from '../../lib/excel.js'

export default function SuccessScreen({ empId, candidate, onExit }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-5xl">
        ✓
      </div>
      <h1 className="mb-2 text-3xl font-bold text-navy dark:text-sky-300">Application Submitted</h1>
      <p className="mb-8 text-slate-600 dark:text-slate-300">
        Thanks! Your onboarding application has been received. HR will reach out with next steps.
      </p>

      <div className="mb-8 rounded-xl bg-white p-6 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
        <div className="text-xs uppercase tracking-wide text-slate-500">Your Employee ID</div>
        <div className="mt-1 text-3xl font-bold text-navy dark:text-sky-300">{empId}</div>
        <div className="mt-2 text-sm text-slate-500">Save this ID for future reference.</div>
      </div>

      <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
        <button onClick={() => exportOne(candidate)} className="btn-primary">
          Download Summary (Excel)
        </button>
        <button onClick={onExit} className="btn-secondary">Back to Home</button>
      </div>
    </div>
  )
}
