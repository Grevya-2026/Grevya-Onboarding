import React, { useState } from 'react'
import { useToast } from '../shared/Toast.jsx'

const USERNAME = 'admin'
const PASSWORD = 'admin@123'

export default function AdminLogin({ onSuccess, onExit }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const toast = useToast()

  function submit(e) {
    e.preventDefault()
    setBusy(true)
    setTimeout(() => {
      if (username === USERNAME && password === PASSWORD) {
        toast.show('Welcome back, admin.', 'success')
        onSuccess()
      } else {
        toast.show('Invalid credentials.', 'error')
      }
      setBusy(false)
    }, 350)
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-navy to-navy-800 p-4">
      <form onSubmit={submit} className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-2xl">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-navy text-xl font-bold text-white">🔒</div>
          <h1 className="text-2xl font-bold text-navy">Admin Login</h1>
          <p className="mt-1 text-sm text-slate-500">Onboarding Console</p>
        </div>
        <label className="label">Username</label>
        <input
          className="input-base mb-4"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          autoFocus
          required
        />
        <label className="label">Password</label>
        <input
          type="password"
          className="input-base mb-6"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit" disabled={busy} className="btn-primary w-full py-2.5">
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
        <button type="button" onClick={onExit} className="btn-ghost mt-3 w-full">
          ← Back to site
        </button>
        <div className="mt-4 rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
          Demo credentials: <code className="font-mono">admin / admin@123</code>
        </div>
      </form>
    </div>
  )
}
