import React from 'react'
import { Field, TextInput, Select, Checkbox } from '../shared/Field.jsx'

const RELATIONS = ['Spouse', 'Child', 'Parent', 'Sibling', 'Other']

function emptyRow() {
  return {
    id: crypto.randomUUID(),
    name: '', relation: '', dob: '', occupation: '', phone: '',
    nominee: false, nomineePct: 0,
  }
}

export default function Step4Family({ rows, onChange, errors = [] }) {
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

  const nomineeTotal = (rows || [])
    .filter((r) => r.nominee)
    .reduce((s, r) => s + (Number(r.nomineePct) || 0), 0)

  return (
    <div className="space-y-4">
      {(rows || []).length === 0 && (
        <div className="rounded-lg border-2 border-dashed border-slate-300 p-8 text-center text-slate-500 dark:border-slate-700">
          No family members yet. Add at least one nominee for statutory benefits.
        </div>
      )}

      {(rows || []).map((row, idx) => {
        const err = errors[idx] || {}
        return (
          <div key={row.id} className="rounded-xl bg-white p-4 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-semibold text-navy dark:text-sky-300">Family Member #{idx + 1}</span>
              <button type="button" onClick={() => removeRow(idx)} className="text-sm text-red-600 hover:underline">
                Remove
              </button>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              <Field label="Name" required error={err.name}>
                <TextInput value={row.name} onChange={(v) => setRow(idx, { name: v })} error={err.name} />
              </Field>
              <Field label="Relationship" required error={err.relation}>
                <Select value={row.relation} onChange={(v) => setRow(idx, { relation: v })} options={RELATIONS} placeholder="Select relation" error={err.relation} />
              </Field>
              <Field label="Date of Birth">
                <TextInput type="date" value={row.dob} onChange={(v) => setRow(idx, { dob: v })} />
              </Field>
              <Field label="Occupation">
                <TextInput value={row.occupation} onChange={(v) => setRow(idx, { occupation: v })} />
              </Field>
              <Field label="Contact Number">
                <TextInput value={row.phone} onChange={(v) => setRow(idx, { phone: v })} />
              </Field>
              <div className="flex flex-col gap-2">
                <Checkbox
                  checked={row.nominee}
                  onChange={(v) => setRow(idx, { nominee: v, nomineePct: v ? row.nomineePct || 0 : 0 })}
                  label="Designate as nominee"
                />
                {row.nominee && (
                  <Field label="Nominee %" error={err.nomineePct}>
                    <TextInput
                      type="number"
                      value={row.nomineePct}
                      onChange={(v) => setRow(idx, { nomineePct: Number(v) })}
                      error={err.nomineePct}
                    />
                  </Field>
                )}
              </div>
            </div>
          </div>
        )
      })}

      {nomineeTotal > 0 && nomineeTotal !== 100 && (
        <div className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800 ring-1 ring-amber-200 dark:bg-amber-900/30 dark:text-amber-200 dark:ring-amber-800">
          Nominee percentages total <strong>{nomineeTotal}%</strong>. They must sum to exactly 100%.
        </div>
      )}

      <button type="button" onClick={addRow} className="btn-secondary">+ Add Family Member</button>
    </div>
  )
}

export function validateStep4(rows) {
  const errors = []
  let anyErr = false
  for (let i = 0; i < (rows || []).length; i++) {
    const r = rows[i]
    const e = {}
    if (!r.name?.trim()) e.name = 'Required'
    if (!r.relation) e.relation = 'Required'
    if (r.nominee && (Number(r.nomineePct) <= 0 || Number(r.nomineePct) > 100))
      e.nomineePct = 'Between 1 and 100'
    if (Object.keys(e).length) anyErr = true
    errors[i] = e
  }
  const nomineeTotal = (rows || [])
    .filter((r) => r.nominee)
    .reduce((s, r) => s + (Number(r.nomineePct) || 0), 0)
  const formError = nomineeTotal > 0 && nomineeTotal !== 100
    ? 'Nominee percentages must total 100%'
    : null

  if (!anyErr && !formError) return null
  return { rows: errors, _form: formError }
}
