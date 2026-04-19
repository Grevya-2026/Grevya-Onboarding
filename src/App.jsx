import React, { useEffect, useState } from 'react'
import { ToastProvider } from './components/shared/Toast.jsx'
import LandingPage from './pages/LandingPage.jsx'
import MultiStepForm from './components/form/MultiStepForm.jsx'
import AdminLogin from './components/admin/AdminLogin.jsx'
import AdminDashboard from './components/admin/AdminDashboard.jsx'

// Hash-based router — reads #/, #/apply, #/admin
function useHashRoute() {
  const [hash, setHash] = useState(() => window.location.hash || '#/')
  useEffect(() => {
    const fn = () => setHash(window.location.hash || '#/')
    window.addEventListener('hashchange', fn)
    return () => window.removeEventListener('hashchange', fn)
  }, [])
  const go = (path) => { window.location.hash = path }
  return [hash, go]
}

function Router() {
  const [hash, go] = useHashRoute()
  // Admin auth is in-memory; reload = logout (matches spec).
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    // Apply any saved dark mode from sessionStorage
    try {
      if (sessionStorage.getItem('theme') === 'dark') {
        document.documentElement.classList.add('dark')
      }
    } catch {}
  }, [])

  if (hash.startsWith('#/admin')) {
    if (!isAdmin) {
      return <AdminLogin onSuccess={() => setIsAdmin(true)} onExit={() => go('#/')} />
    }
    return <AdminDashboard onLogout={() => { setIsAdmin(false); go('#/') }} />
  }

  if (hash.startsWith('#/apply')) {
    return <MultiStepForm onExit={() => go('#/')} />
  }

  return (
    <LandingPage
      onApply={() => go('#/apply')}
      onAdmin={() => go('#/admin')}
    />
  )
}

export default function App() {
  return (
    <ToastProvider>
      <Router />
    </ToastProvider>
  )
}
