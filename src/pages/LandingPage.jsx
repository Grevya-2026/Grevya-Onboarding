import React from 'react'
import Logo from '../components/shared/Logo.jsx'

export default function LandingPage({ onApply, onAdmin }) {
  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div className="flex items-center">
            <img src="/Grevya%20Logo.png" alt="Grevya Technologies" className="h-12 w-auto object-contain" />
          </div>
          <button onClick={onAdmin} className="btn-ghost">Admin Login →</button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-12 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <span className="inline-block rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-accent ring-1 ring-sky-200">
              Welcome aboard
            </span>
            <h1 className="mt-4 text-4xl font-extrabold leading-tight text-navy md:text-5xl dark:text-white">
              Complete your onboarding<br />in under 10 minutes.
            </h1>
            <p className="mt-4 max-w-lg text-lg text-slate-600 dark:text-slate-300">
              Submit your personal details, qualifications, experience, and payroll information in one secure place. Your progress is saved automatically at every step.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button onClick={onApply} className="btn-primary px-6 py-3 text-base">
                Start Application →
              </button>
              <button onClick={onAdmin} className="btn-secondary px-6 py-3 text-base">
                Admin Login
              </button>
            </div>
            <div className="mt-10 grid grid-cols-3 gap-6">
              <Stat n="6" label="Quick steps" />
              <Stat n="100%" label="Secure & encrypted" />
              <Stat n="10 min" label="Average time" />
            </div>
          </div>

          <div className="relative">
            <div className="absolute -top-6 -right-6 h-72 w-72 rounded-full bg-sky-200/40 blur-3xl" />
            <div className="relative rounded-2xl bg-white p-6 shadow-xl ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
              <h3 className="text-sm font-semibold text-slate-500">What you'll need</h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-700 dark:text-slate-300">
                <Need text="PAN & Aadhaar numbers" />
                <Need text="Bank account details" />
                <Need text="Educational certificates (PDF/image)" />
                <Need text="Previous employment proofs" />
                <Need text="ID & address proof" />
                <Need text="Passport-size photo" />
              </ul>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

function Stat({ n, label }) {
  return (
    <div>
      <div className="text-3xl font-bold text-navy dark:text-sky-300">{n}</div>
      <div className="text-xs uppercase tracking-wide text-slate-500">{label}</div>
    </div>
  )
}

function Need({ text }) {
  return (
    <li className="flex items-center gap-2">
      <span className="text-sky-accent">✓</span>
      {text}
    </li>
  )
}
