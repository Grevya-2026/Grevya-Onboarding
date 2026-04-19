import React, { useEffect, useState } from 'react'

export default function ThemeToggle() {
  const [dark, setDark] = useState(() => {
    try { return sessionStorage.getItem('theme') === 'dark' } catch { return false }
  })

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    try { sessionStorage.setItem('theme', dark ? 'dark' : 'light') } catch {}
  }, [dark])

  return (
    <button
      onClick={() => setDark((d) => !d)}
      className="btn-ghost"
      title={dark ? 'Switch to light' : 'Switch to dark'}
    >
      {dark ? '☀️ Light' : '🌙 Dark'}
    </button>
  )
}
