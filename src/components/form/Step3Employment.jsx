import React from 'react'
import { Field, TextInput } from '../shared/Field.jsx'
import FileUpload from '../shared/FileUpload.jsx'

function emptyRow() {
  return {
    id: crypto.randomUUID(),
    company: '', designation: '', department: '',
    doj: '', dol: '', reason: '', ctc: '',
    manager: '', hr: '',
  }
}

export default function Step3Employment({ rows, onChange, candidateId, files, onFilesChange, errors = [] }) {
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
      <p className="text-sm text-slate-500 dark:text-slate-400">
        Freshers may skip this step and continue to the next.
      </p>

      {(rows || []).map((row, idx) => {
        const err = errors[idx] || {}
        const relKey = `employment.${row.id}.relieving`
        const expKey = `employment.${row.id}.experience`
        return (
          <div key={row.id} className="rounded-xl bg-white p-4 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-semibold text-navy dark:text-sky-300">Employment #{idx + 1}</span>
              <button type="button" onClick={() => removeRow(idx)} className="text-sm text-red-600 hover:underline">
                Remove
              </button>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              <Field label="Company Name" required error={err.company}>
                <TextInput value={row.company} onChange={(v) => setRow(idx, { company: v })} error={err.company} />
              </Field>
              <Field label="Designation / Role" required error={err.designation}>
                <TextInput value={row.designation} onChange={(v) => setRow(idx, { designation: v })} error={err.designation} />
              </Field>
              <Field label="Department">
                <TextInput value={row.department} onChange={(v) => setRow(idx, { department: v })} />
              </Field>
              <Field label="Date of Joining" required error={err.doj}>
                <TextInput type="date" value={row.doj} onChange={(v) => setRow(idx, { doj: v })} error={err.doj} />
              </Field>
              <Field label="Date of Leaving" error={err.dol}>
                <TextInput type="date" value={row.dol} onChange={(v) => setRow(idx, { dol: v })} />
              </Field>
              <Field label="Last CTC (₹)">
                <TextInput value={row.ctc} onChange={(v) => setRow(idx, { ctc: v })} placeholder="e.g. 1800000" />
              </Field>
              <Field label="Reason for Leaving" className="md:col-span-3">
                <TextInput value={row.reason} onChange={(v) => setRow(idx, { reason: v })} />
              </Field>
              <Field label="Reporting Manager">
                <TextInput value={row.manager} onChange={(v) => setRow(idx, { manager: v })} />
              </Field>
              <Field label="HR Contact Number">
                <TextInput value={row.hr} onChange={(v) => setRow(idx, { hr: v })} />
              </Field>
              <div className="md:col-span-3 grid gap-3 md:grid-cols-2">
                <FileUpload
                  label="Relieving Letter"
                  candidateId={candidateId}
                  fieldKey={relKey}
                  value={files?.[relKey] || null}
                  onChange={(meta) => onFilesChange({ ...files, [relKey]: meta || undefined })}
                />
                <FileUpload
                  label="Experience Letter"
                  candidateId={candidateId}
                  fieldKey={expKey}
                  value={files?.[expKey] || null}
                  onChange={(meta) => onFilesChange({ ...files, [expKey]: meta || undefined })}
                />
              </div>
            </div>
          </div>
        )
      })}

      <button type="button" onClick={addRow} className="btn-secondary">+ Add Employment</button>
    </div>
  )
}

export function validateStep3(rows) {
  if (!(rows || []).length) return null
  const errors = []
  let anyErr = false
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i]
    const e = {}
    if (!r.company?.trim()) e.company = 'Required'
    if (!r.designation?.trim()) e.designation = 'Required'
    if (!r.doj) e.doj = 'Required'
    if (Object.keys(e).length) anyErr = true
    errors[i] = e
  }
  return anyErr ? { rows: errors } : null
}
