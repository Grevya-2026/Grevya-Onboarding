import React, { useRef, useState } from 'react'
import { uploadFile, getSignedUrl, removeFile } from '../../lib/storage.js'

export default function FileUpload({
  candidateId,
  fieldKey,
  value,           // { path, name, size } | null
  onChange,        // (next | null) => void
  label,
  accept = '.pdf,.jpg,.jpeg,.png',
  compact = false,
}) {
  const inputRef = useRef(null)
  const [busy, setBusy] = useState(false)
  const [drag, setDrag] = useState(false)
  const [error, setError] = useState('')

  async function handleFiles(file) {
    if (!file) return
    if (!candidateId) {
      setError('Please wait — creating your draft...')
      return
    }
    setError('')
    setBusy(true)
    try {
      // Remove old file first
      if (value?.path) { try { await removeFile(value.path) } catch {} }
      const meta = await uploadFile(candidateId, fieldKey, file)
      onChange(meta)
    } catch (e) {
      setError(e.message || 'Upload failed')
    } finally {
      setBusy(false)
    }
  }

  async function onView() {
    if (!value?.path) return
    try {
      const url = await getSignedUrl(value.path)
      window.open(url, '_blank', 'noopener')
    } catch (e) {
      setError(e.message || 'Cannot open file')
    }
  }

  async function onRemove() {
    if (!value?.path) return onChange(null)
    try {
      await removeFile(value.path)
    } catch {}
    onChange(null)
  }

  const dropzoneClasses =
    `group flex cursor-pointer items-center justify-between gap-3 rounded-lg border-2 border-dashed px-4 py-3 transition
     ${drag
      ? 'border-sky-accent bg-sky-50 dark:bg-slate-800'
      : 'border-slate-300 bg-slate-50 hover:border-sky-accent dark:border-slate-700 dark:bg-slate-800/50'}`

  return (
    <div className="w-full">
      {label && <label className="label">{label}</label>}
      <div
        className={compact ? 'flex items-center gap-2' : dropzoneClasses}
        onClick={() => !busy && inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDrag(true) }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDrag(false)
          const f = e.dataTransfer.files?.[0]
          if (f) handleFiles(f)
        }}
      >
        <input
          ref={inputRef}
          type="file"
          className="hidden"
          accept={accept}
          onChange={(e) => handleFiles(e.target.files?.[0])}
        />
        {compact ? (
          <button type="button" className="btn-secondary" disabled={busy}>
            {busy ? 'Uploading…' : value ? 'Replace' : 'Upload'}
          </button>
        ) : (
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
              {busy ? 'Uploading…' : value ? 'File attached' : 'Click or drag file here'}
            </span>
            {value?.name && (
              <span className="truncate text-xs text-slate-500 dark:text-slate-400">
                {value.name} · {Math.round((value.size || 0) / 1024)} KB
              </span>
            )}
          </div>
        )}
        {value?.path && (
          <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={onView} className="btn-ghost">View</button>
            <button type="button" onClick={onRemove} className="btn-ghost text-red-600">Remove</button>
          </div>
        )}
      </div>
      {error && <p className="error-text">{error}</p>}
    </div>
  )
}
