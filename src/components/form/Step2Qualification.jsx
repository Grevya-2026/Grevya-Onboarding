import React from 'react'
import { Field, TextInput, Select } from '../shared/Field.jsx'
import FileUpload from '../shared/FileUpload.jsx'

const MODES = ['Regular', 'Distance', 'Online', 'Part-time']

function emptyRow() {
  return { id: crypto.randomUUID(), degree: '', stream: '', institution: '', year: '', grade: '', mode: 'Regular', pursuing: false }
}

export default function Step2Qualification({ rows, onChange, candidateId, files, onFilesChange, errors = [] }) {
  const setRow = (idx, patch) => {
    const next = rows.slice()
    next[idx] = { ...next[idx], ...patch }
    onChange(next)
  }

  const addRow = () => onChange([...(rows || []), emptyRow()])
  const removeRow = (idx) => {
    const next = rows.slice()
    next.splice(idx, 1)
    onChange(next)
  }

  return (
    <div className="space-y-4">
      {(rows || []).length === 0 && (
        <div className="rounded-lg border-2 border-dashed border-slate-300 p-8 text-center text-slate-500 dark:border-slate-700">
          No qualifications added yet. Click <strong>+ Add Row</strong> to begin.
        </div>
      )}

      {(rows || []).map((row, idx) => {
        const err = errors[idx] || {}
        const fileKey = `qualification.${row.id}.certificate`
        return (
          <div key={row.id} className="rounded-xl bg-white p-4 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-semibold text-navy dark:text-sky-300">Qualification #{idx + 1}</span>
              <button type="button" onClick={() => removeRow(idx)} className="text-sm text-red-600 hover:underline">
                Remove
              </button>
            </div>
            <div className="mb-3">
              <label className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={!!row.pursuing}
                  onChange={(e) => setRow(idx, { pursuing: e.target.checked, ...(e.target.checked ? { year: '', grade: '' } : {}) })}
                  className="h-4 w-4 rounded border-slate-300 text-sky-accent focus:ring-sky-accent"
                />
                Currently Pursuing (course ongoing)
              </label>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              <Field label="Degree / Course" required error={err.degree}>
                <TextInput value={row.degree} onChange={(v) => setRow(idx, { degree: v })} error={err.degree} />
              </Field>
              <Field label="Stream / Specialization" error={err.stream}>
                <TextInput value={row.stream} onChange={(v) => setRow(idx, { stream: v })} />
              </Field>
              <Field label="Institution / University" required error={err.institution}>
                <TextInput value={row.institution} onChange={(v) => setRow(idx, { institution: v })} error={err.institution} />
              </Field>
              <Field label={row.pursuing ? 'Expected Year of Completion' : 'Year of Passing'} required={!row.pursuing} error={err.year}>
                <TextInput value={row.year} onChange={(v) => setRow(idx, { year: v })} placeholder="e.g. 2026" error={err.year} />
              </Field>
              <Field label="Percentage / CGPA" required={!row.pursuing} error={err.grade}>
                <TextInput
                  value={row.pursuing ? '' : row.grade}
                  onChange={(v) => setRow(idx, { grade: v })}
                  placeholder={row.pursuing ? 'Pursuing' : ''}
                  disabled={row.pursuing}
                  error={err.grade}
                />
              </Field>
              <Field label="Mode">
                <Select value={row.mode} onChange={(v) => setRow(idx, { mode: v })} options={MODES} />
              </Field>
              <div className="md:col-span-3">
                <FileUpload
                  label="Certificate (PDF or image)"
                  candidateId={candidateId}
                  fieldKey={fileKey}
                  value={files?.[fileKey] || null}
                  onChange={(meta) => onFilesChange({ ...files, [fileKey]: meta || undefined })}
                />
              </div>
            </div>
          </div>
        )
      })}

      <button type="button" onClick={addRow} className="btn-secondary">+ Add Qualification</button>
    </div>
  )
}

export function validateStep2(rows) {
  const errors = []
  let anyErr = false
  for (let i = 0; i < (rows || []).length; i++) {
    const r = rows[i]
    const e = {}
    if (!r.degree?.trim()) e.degree = 'Required'
    if (!r.institution?.trim()) e.institution = 'Required'
    if (r.pursuing) {
      if (r.year && !/^\d{4}$/.test(String(r.year))) e.year = 'Year must be YYYY'
    } else {
      if (!r.year || !/^\d{4}$/.test(String(r.year))) e.year = 'Year required (YYYY)'
      if (!String(r.grade || '').trim()) e.grade = 'Required'
    }
    if (Object.keys(e).length) anyErr = true
    errors[i] = e
  }
  if ((rows || []).length === 0) {
    return { _form: 'Add at least one qualification', rows: [] }
  }
  return anyErr ? { rows: errors } : null
}
