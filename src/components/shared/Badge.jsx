import React from 'react'

const styles = {
  green: 'bg-emerald-100 text-emerald-800 ring-emerald-200 dark:bg-emerald-900/40 dark:text-emerald-300 dark:ring-emerald-800',
  yellow: 'bg-amber-100 text-amber-800 ring-amber-200 dark:bg-amber-900/40 dark:text-amber-300 dark:ring-amber-800',
  red: 'bg-red-100 text-red-800 ring-red-200 dark:bg-red-900/40 dark:text-red-300 dark:ring-red-800',
  gray: 'bg-slate-100 text-slate-700 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700',
  blue: 'bg-sky-100 text-sky-800 ring-sky-200 dark:bg-sky-900/40 dark:text-sky-300 dark:ring-sky-800',
  navy: 'bg-navy text-white ring-navy-700',
}

export default function Badge({ color = 'gray', children }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${styles[color] || styles.gray}`}>
      {children}
    </span>
  )
}

export function docStatusColor(status) {
  if (status === 'Submitted') return 'green'
  if (status === 'Pending') return 'yellow'
  if (status === 'Not Applicable') return 'red'
  return 'gray'
}

export function pipelineStatusColor(status) {
  return {
    draft: 'gray',
    received: 'blue',
    docs_verified: 'yellow',
    hr_review: 'yellow',
    complete: 'green',
  }[status] || 'gray'
}

export function pipelineStatusLabel(status) {
  return {
    draft: 'Draft',
    received: 'Received',
    docs_verified: 'Docs Verified',
    hr_review: 'HR Review',
    complete: 'Complete',
  }[status] || status
}
