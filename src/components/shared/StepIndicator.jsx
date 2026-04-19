import React from 'react'

export default function StepIndicator({ steps, current }) {
  return (
    <ol className="flex flex-wrap items-center gap-2">
      {steps.map((s, i) => {
        const state = i < current ? 'done' : i === current ? 'active' : 'todo'
        return (
          <li key={s.key} className="flex items-center">
            <div className="flex items-center gap-2">
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold ring-2 transition
                  ${state === 'done'
                    ? 'bg-navy text-white ring-navy'
                    : state === 'active'
                    ? 'bg-white text-navy ring-sky-accent dark:bg-slate-900'
                    : 'bg-slate-100 text-slate-500 ring-slate-200 dark:bg-slate-800 dark:text-slate-500 dark:ring-slate-700'}`}
              >
                {state === 'done' ? '✓' : i + 1}
              </span>
              <span className={`hidden text-sm font-medium sm:block ${
                state === 'todo' ? 'text-slate-400 dark:text-slate-500' : 'text-slate-700 dark:text-slate-200'
              }`}>{s.title}</span>
            </div>
            {i < steps.length - 1 && (
              <span className={`mx-2 h-0.5 w-6 sm:w-10 ${
                i < current ? 'bg-navy' : 'bg-slate-200 dark:bg-slate-700'
              }`} />
            )}
          </li>
        )
      })}
    </ol>
  )
}
