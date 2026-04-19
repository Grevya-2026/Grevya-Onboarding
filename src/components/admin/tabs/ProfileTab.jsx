import React, { useState } from 'react'
import Badge, { docStatusColor, pipelineStatusColor, pipelineStatusLabel } from '../../shared/Badge.jsx'
import { PIPELINE } from '../../../lib/constants.js'
import { updateCandidate } from '../../../lib/supabase.js'
import { getSignedUrl } from '../../../lib/storage.js'
import { useToast } from '../../shared/Toast.jsx'
import { exportOne } from '../../../lib/excel.js'
import {
  LETTER_LABELS,
  LETTER_TEMPLATES,
  renderLetter,
  printLetter,
  downloadLetterPdf,
  employmentStatus,
} from '../../../lib/letters.js'
import Modal from '../../shared/Modal.jsx'

export default function ProfileTab({ candidate, onUpdate }) {
  const [editing, setEditing] = useState(null) // which section
  const [draft, setDraft] = useState(null)
  const [saving, setSaving] = useState(false)
  const [letterModal, setLetterModal] = useState(null) // { type, content }
  const [exitModal, setExitModal] = useState(null) // exit draft
  const toast = useToast()
  const empStatus = employmentStatus(candidate)

  function beginEdit(section) {
    setEditing(section)
    setDraft(JSON.parse(JSON.stringify(candidate[section])))
  }

  async function saveEdit() {
    setSaving(true)
    try {
      const updated = await updateCandidate(candidate.id, { [editing]: draft })
      toast.show('Saved.', 'success')
      onUpdate(updated)
      setEditing(null)
      setDraft(null)
    } catch (e) {
      toast.show('Save failed: ' + (e.message || e), 'error')
    } finally {
      setSaving(false)
    }
  }

  async function setStatus(newStatus) {
    try {
      const updated = await updateCandidate(candidate.id, { status: newStatus })
      toast.show('Status updated.', 'success')
      onUpdate(updated)
    } catch (e) {
      toast.show('Update failed: ' + (e.message || e), 'error')
    }
  }

  async function openFile(path) {
    try {
      const url = await getSignedUrl(path)
      window.open(url, '_blank', 'noopener')
    } catch (e) {
      toast.show('Cannot open file: ' + (e.message || e), 'error')
    }
  }

  function openLetter(type) {
    const existing = candidate.letters?.[type]
    const tpl = LETTER_TEMPLATES[type]
    const variant = existing?.variant || tpl.defaultVariant
    const content = existing?.content || renderLetter(type, variant, candidate)
    setLetterModal({ type, variant, content, isNew: !existing, dirty: false })
  }

  function onVariantChange(newVariant) {
    if (!letterModal) return
    const proceed = !letterModal.dirty || confirm('Switching variant will replace your edits. Continue?')
    if (!proceed) return
    setLetterModal({
      ...letterModal,
      variant: newVariant,
      content: renderLetter(letterModal.type, newVariant, candidate),
      dirty: false,
    })
  }

  async function saveLetter() {
    if (!letterModal) return
    const { type, variant, content, isNew } = letterModal
    const now = new Date().toISOString()
    const existing = candidate.letters?.[type]
    const next = {
      ...(candidate.letters || {}),
      [type]: {
        variant,
        content,
        generatedAt: existing?.generatedAt || now,
        updatedAt: now,
      },
    }
    try {
      const updated = await updateCandidate(candidate.id, { letters: next })
      onUpdate(updated)
      toast.show(`${LETTER_LABELS[type]} ${isNew ? 'generated' : 'updated'}.`, 'success')
      setLetterModal(null)
    } catch (e) {
      toast.show('Save failed: ' + (e.message || e), 'error')
    }
  }

  async function deleteLetter(type) {
    if (!confirm(`Delete ${LETTER_LABELS[type]}?`)) return
    const next = { ...(candidate.letters || {}) }
    delete next[type]
    try {
      const updated = await updateCandidate(candidate.id, { letters: next })
      onUpdate(updated)
      toast.show('Letter removed.', 'success')
    } catch (e) {
      toast.show('Delete failed: ' + (e.message || e), 'error')
    }
  }

  function openExit() {
    setExitModal(candidate.exit ? { ...candidate.exit } : { lastWorkingDay: '', reason: '', remarks: '' })
  }

  async function saveExit() {
    if (!exitModal) return
    if (!exitModal.lastWorkingDay) {
      toast.show('Last working day is required.', 'error')
      return
    }
    const now = new Date().toISOString()
    const next = {
      lastWorkingDay: exitModal.lastWorkingDay,
      reason: exitModal.reason || '',
      remarks: exitModal.remarks || '',
      generatedAt: candidate.exit?.generatedAt || now,
      updatedAt: now,
    }
    try {
      const updated = await updateCandidate(candidate.id, { exit: next })
      onUpdate(updated)
      toast.show('Exit recorded.', 'success')
      setExitModal(null)
    } catch (e) {
      toast.show('Save failed: ' + (e.message || e), 'error')
    }
  }

  async function revokeExit() {
    if (!confirm('Revoke exit and reactivate employee?')) return
    try {
      const updated = await updateCandidate(candidate.id, { exit: null })
      onUpdate(updated)
      toast.show('Employee reactivated.', 'success')
    } catch (e) {
      toast.show('Update failed: ' + (e.message || e), 'error')
    }
  }

  const pipeIdx = Math.max(0, PIPELINE.findIndex((p) => p.key === candidate.status))

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs uppercase tracking-wide text-slate-500">Employee ID</div>
          <div className="flex items-center gap-2">
            <div className="text-xl font-bold text-navy dark:text-sky-300">{candidate.emp_id || '—'}</div>
            {empStatus === 'active' && <Badge color="green">Active Employee</Badge>}
            {empStatus === 'exited' && <Badge color="red">Ex-Employee</Badge>}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={candidate.status}
            onChange={(e) => setStatus(e.target.value)}
            className="input-base max-w-[180px]"
          >
            {PIPELINE.map((p) => <option key={p.key} value={p.key}>{p.label}</option>)}
          </select>
          <button onClick={() => exportOne(candidate)} className="btn-secondary">Export</button>
        </div>
      </div>

      {/* Pipeline timeline */}
      <div className="card">
        <h3 className="mb-4 text-sm font-semibold text-slate-700 dark:text-slate-200">Status Timeline</h3>
        <ol className="flex flex-wrap items-center gap-2">
          {PIPELINE.map((p, i) => {
            const state = i < pipeIdx ? 'done' : i === pipeIdx ? 'active' : 'todo'
            return (
              <li key={p.key} className="flex items-center">
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ring-2
                  ${state === 'done' ? 'bg-emerald-500 text-white ring-emerald-600'
                    : state === 'active' ? 'bg-sky-accent text-white ring-sky-600'
                    : 'bg-slate-200 text-slate-500 ring-slate-300 dark:bg-slate-700 dark:ring-slate-600'}`}
                >
                  {state === 'done' ? '✓' : i + 1}
                </span>
                <span className={`mx-2 text-xs font-medium ${state === 'todo' ? 'text-slate-400' : 'text-slate-700 dark:text-slate-200'}`}>
                  {p.label}
                </span>
                {i < PIPELINE.length - 1 && (
                  <span className={`mx-2 h-0.5 w-6 ${i < pipeIdx ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-700'}`} />
                )}
              </li>
            )
          })}
        </ol>
      </div>

      {/* Personal */}
      <Section
        title="Personal Details"
        isEditing={editing === 'personal'}
        onEdit={() => beginEdit('personal')}
        onCancel={() => { setEditing(null); setDraft(null) }}
        onSave={saveEdit}
        saving={saving}
      >
        {editing === 'personal' ? (
          <PersonalEditor value={draft} onChange={setDraft} />
        ) : (
          <DisplayGrid
            items={[
              ['Full Name', candidate.personal?.fullName],
              ['Gender', candidate.personal?.gender],
              ['DOB', candidate.personal?.dob],
              ['Blood Group', candidate.personal?.bloodGroup],
              ['Date of Joining', candidate.personal?.dateOfJoining],
              ['Designation', candidate.personal?.designation],
              ['Department', candidate.personal?.department],
              ['Father', candidate.personal?.fatherName],
              ['Mother', candidate.personal?.motherName],
              ['Marital Status', candidate.personal?.maritalStatus],
              ['Spouse', candidate.personal?.spouseName],
              ['Mobile', candidate.personal?.mobile],
              ['Alternate', candidate.personal?.altMobile],
              ['Personal Email', candidate.personal?.personalEmail],
              ['Official Email', candidate.personal?.officialEmail],
              ['Permanent Address', candidate.personal?.permanentAddress, true],
              ['Current Address', candidate.personal?.currentAddress, true],
              ['Emergency Contact', `${candidate.personal?.emergencyName || ''} (${candidate.personal?.emergencyRelation || ''}) ${candidate.personal?.emergencyPhone || ''}`, true],
            ]}
          />
        )}
      </Section>

      {/* Qualification */}
      <Section title="Qualification">
        {(candidate.qualification || []).length ? (
          <ul className="divide-y divide-slate-200 dark:divide-slate-800">
            {candidate.qualification.map((q, i) => (
              <li key={q.id || i} className="py-3">
                <div className="font-medium text-slate-800 dark:text-slate-100 flex items-center gap-2">
                  <span>{q.degree} {q.stream && `— ${q.stream}`}</span>
                  {q.pursuing && <Badge color="yellow">Pursuing</Badge>}
                </div>
                <div className="text-sm text-slate-500">
                  {q.institution} · {q.pursuing ? `Expected ${q.year || '—'}` : q.year} · {q.pursuing ? 'Ongoing' : q.grade} · {q.mode}
                </div>
                {candidate.files?.[`qualification.${q.id}.certificate`] && (
                  <button
                    onClick={() => openFile(candidate.files[`qualification.${q.id}.certificate`].path)}
                    className="mt-1 text-xs text-sky-accent hover:underline"
                  >
                    View Certificate
                  </button>
                )}
              </li>
            ))}
          </ul>
        ) : <Empty>No qualifications on record.</Empty>}
      </Section>

      {/* Employment */}
      <Section title="Previous Employment">
        {(candidate.employment || []).length ? (
          <ul className="divide-y divide-slate-200 dark:divide-slate-800">
            {candidate.employment.map((e, i) => (
              <li key={e.id || i} className="py-3">
                <div className="font-medium">{e.designation} — {e.company}</div>
                <div className="text-sm text-slate-500">
                  {e.department && `${e.department} · `}
                  {e.doj} — {e.dol || 'Present'}
                </div>
                {e.ctc && <div className="text-xs text-slate-500 mt-0.5">CTC: ₹{e.ctc}</div>}
                <div className="mt-1 flex gap-2">
                  {candidate.files?.[`employment.${e.id}.relieving`] && (
                    <button onClick={() => openFile(candidate.files[`employment.${e.id}.relieving`].path)} className="text-xs text-sky-accent hover:underline">Relieving Letter</button>
                  )}
                  {candidate.files?.[`employment.${e.id}.experience`] && (
                    <button onClick={() => openFile(candidate.files[`employment.${e.id}.experience`].path)} className="text-xs text-sky-accent hover:underline">Experience Letter</button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : <Empty>Fresher / none on record.</Empty>}
      </Section>

      {/* Family */}
      <Section title="Family Details">
        {(candidate.family || []).length ? (
          <ul className="divide-y divide-slate-200 dark:divide-slate-800">
            {candidate.family.map((f, i) => (
              <li key={f.id || i} className="py-3 flex items-start justify-between">
                <div>
                  <div className="font-medium">{f.name}</div>
                  <div className="text-sm text-slate-500">
                    {f.relation}{f.dob && ` · DOB ${f.dob}`}{f.occupation && ` · ${f.occupation}`}{f.phone && ` · ${f.phone}`}
                  </div>
                </div>
                {f.nominee && <Badge color="blue">Nominee ({f.nomineePct}%)</Badge>}
              </li>
            ))}
          </ul>
        ) : <Empty>No family members on record.</Empty>}
      </Section>

      {/* Payroll */}
      <Section title="Payroll & Statutory">
        <DisplayGrid
          items={[
            ['Bank', candidate.payroll?.bankName],
            ['Account Type', candidate.payroll?.accountType],
            ['Account No.', candidate.payroll?.accountNumber && '•••• ' + String(candidate.payroll.accountNumber).slice(-4)],
            ['IFSC', candidate.payroll?.ifsc],
            ['PAN', candidate.payroll?.pan],
            ['Aadhaar', candidate.payroll?.aadhaar && 'XXXX-XXXX-' + String(candidate.payroll.aadhaar).slice(-4)],
            ['PF Number', candidate.payroll?.pfNumber],
            ['UAN', candidate.payroll?.uan],
            ['ESI', candidate.payroll?.esi],
          ]}
        />
        {candidate.files?.['payroll.passbook'] && (
          <button
            onClick={() => openFile(candidate.files['payroll.passbook'].path)}
            className="mt-3 text-sm text-sky-accent hover:underline"
          >
            View Passbook / Cancelled Cheque
          </button>
        )}
      </Section>

      {/* Letters */}
      <Section title="Letters">
        <div className="grid gap-3 md:grid-cols-3">
          {['offer', 'experience', 'relieving'].map((type) => {
            const l = candidate.letters?.[type]
            const tpl = LETTER_TEMPLATES[type]
            const variantLabel = l?.variant ? tpl.variants[l.variant]?.label : null
            const disabled = (type !== 'offer') && empStatus !== 'exited'
            return (
              <div key={type} className="rounded-xl border border-slate-200 bg-gradient-to-br from-white to-slate-50 p-4 dark:border-slate-700 dark:from-slate-900 dark:to-slate-900/60">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-slate-800 dark:text-slate-100">{LETTER_LABELS[type]}</div>
                    {variantLabel && (
                      <div className="mt-0.5 text-[11px] font-medium uppercase tracking-wide text-sky-accent">{variantLabel}</div>
                    )}
                  </div>
                  {l ? <Badge color="green">Generated</Badge> : <Badge color="gray">Not generated</Badge>}
                </div>
                {l && (
                  <div className="mt-1 text-[11px] text-slate-500">
                    Updated {new Date(l.updatedAt).toLocaleString()}
                  </div>
                )}
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    onClick={() => openLetter(type)}
                    disabled={disabled && !l}
                    className="btn-secondary text-xs disabled:opacity-50"
                    title={disabled && !l ? 'Available after employee exits' : ''}
                  >
                    {l ? 'View / Edit' : 'Generate'}
                  </button>
                  {l && (
                    <>
                      <button onClick={() => printLetter(type, candidate, l.content, variantLabel)} className="btn-ghost text-xs">Preview</button>
                      <button onClick={() => downloadLetterPdf(type, candidate, l.content, variantLabel)} className="btn-ghost text-xs text-sky-accent">Download PDF</button>
                      <button onClick={() => deleteLetter(type)} className="btn-ghost text-xs text-red-600">Delete</button>
                    </>
                  )}
                </div>
              </div>
            )
          })}
        </div>
        {empStatus !== 'exited' && (
          <p className="mt-3 text-xs text-slate-500">
            Experience and Relieving letters unlock after exit is recorded.
          </p>
        )}
      </Section>

      {/* Exit */}
      <Section title="Exit / Separation">
        {candidate.exit ? (
          <div className="space-y-2">
            <DisplayGrid
              items={[
                ['Last Working Day', candidate.exit.lastWorkingDay],
                ['Reason', candidate.exit.reason],
                ['Remarks', candidate.exit.remarks, true],
              ]}
            />
            <div className="flex gap-2">
              <button onClick={openExit} className="btn-secondary text-xs">Edit Exit Details</button>
              <button onClick={revokeExit} className="btn-ghost text-xs text-red-600">Revoke Exit</button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <div className="text-sm text-slate-500">Employee is currently active. Initiate exit to record separation.</div>
            <button onClick={openExit} className="btn-secondary" disabled={candidate.status !== 'complete'}>
              Initiate Exit
            </button>
          </div>
        )}
      </Section>

      {/* Documents */}
      <Section title="Documents Checklist">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr>
                <th className="table-th">Document</th>
                <th className="table-th">Status</th>
                <th className="table-th">Remarks</th>
                <th className="table-th">File</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {(candidate.documents || []).map((d, i) => {
                const key = `documents.${i}.file`
                const f = candidate.files?.[key]
                return (
                  <tr key={d.name} className="row-striped">
                    <td className="table-td">{d.name}</td>
                    <td className="table-td"><Badge color={docStatusColor(d.status)}>{d.status}</Badge></td>
                    <td className="table-td">{d.remarks || '—'}</td>
                    <td className="table-td">
                      {f ? (
                        <button onClick={() => openFile(f.path)} className="text-sm text-sky-accent hover:underline">View</button>
                      ) : <span className="text-xs text-slate-400">Not uploaded</span>}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Section>

      <Modal
        open={!!letterModal}
        onClose={() => setLetterModal(null)}
        title={letterModal ? LETTER_LABELS[letterModal.type] : ''}
        size="xl"
      >
        {letterModal && (() => {
          const tpl = LETTER_TEMPLATES[letterModal.type]
          const variantKeys = Object.keys(tpl.variants)
          const hasVariants = variantKeys.length > 1
          const currentVariantLabel = tpl.variants[letterModal.variant]?.label
          return (
            <div className="space-y-4">
              {hasVariants && (
                <div>
                  <label className="label">Template Variant</label>
                  <div className="grid gap-2 sm:grid-cols-3">
                    {variantKeys.map((k) => {
                      const selected = letterModal.variant === k
                      return (
                        <button
                          type="button"
                          key={k}
                          onClick={() => onVariantChange(k)}
                          className={`rounded-lg border-2 px-4 py-3 text-left text-sm transition
                            ${selected
                              ? 'border-sky-accent bg-sky-50 dark:bg-sky-900/20'
                              : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-slate-600'}`}
                        >
                          <div className="font-semibold text-slate-800 dark:text-slate-100">{tpl.variants[k].label}</div>
                          <div className="mt-0.5 text-[11px] text-slate-500">
                            {k === 'fulltime' && 'Permanent role, probation, 60-day notice'}
                            {k === 'intern' && 'Fixed-duration internship with stipend'}
                            {k === 'contract' && 'Fixed-term consultant engagement'}
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="label mb-0">Letter Content</label>
                  <div className="text-[11px] text-slate-500">
                    Edit freely. Replace any <code>[placeholders]</code> with final values.
                  </div>
                </div>
                <textarea
                  rows={22}
                  className="input-base w-full font-mono text-[13px] leading-relaxed"
                  value={letterModal.content}
                  onChange={(e) => setLetterModal({ ...letterModal, content: e.target.value, dirty: true })}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  onClick={() => setLetterModal({
                    ...letterModal,
                    content: renderLetter(letterModal.type, letterModal.variant, candidate),
                    dirty: false,
                  })}
                  className="btn-ghost"
                >
                  ↺ Reset to Template
                </button>
                <div className="flex gap-2">
                  <button
                    onClick={() => printLetter(letterModal.type, candidate, letterModal.content, currentVariantLabel)}
                    className="btn-ghost"
                  >
                    Preview
                  </button>
                  <button
                    onClick={() => downloadLetterPdf(letterModal.type, candidate, letterModal.content, currentVariantLabel)}
                    className="btn-secondary"
                  >
                    Download PDF
                  </button>
                  <button onClick={saveLetter} className="btn-primary">Save Letter</button>
                </div>
              </div>
            </div>
          )
        })()}
      </Modal>

      <Modal
        open={!!exitModal}
        onClose={() => setExitModal(null)}
        title={candidate.exit ? 'Edit Exit Details' : 'Initiate Exit'}
        size="md"
      >
        {exitModal && (
          <div className="space-y-3">
            <label className="block">
              <span className="label">Last Working Day <span className="text-red-500">*</span></span>
              <input
                type="date"
                className="input-base"
                value={exitModal.lastWorkingDay || ''}
                onChange={(e) => setExitModal({ ...exitModal, lastWorkingDay: e.target.value })}
              />
            </label>
            <label className="block">
              <span className="label">Reason</span>
              <select
                className="input-base"
                value={exitModal.reason || ''}
                onChange={(e) => setExitModal({ ...exitModal, reason: e.target.value })}
              >
                <option value="">Select reason</option>
                <option>Resignation</option>
                <option>Termination</option>
                <option>Retirement</option>
                <option>End of Contract</option>
                <option>Other</option>
              </select>
            </label>
            <label className="block">
              <span className="label">Remarks</span>
              <textarea
                rows={3}
                className="input-base"
                value={exitModal.remarks || ''}
                onChange={(e) => setExitModal({ ...exitModal, remarks: e.target.value })}
              />
            </label>
            <div className="flex justify-end gap-2">
              <button onClick={() => setExitModal(null)} className="btn-secondary">Cancel</button>
              <button onClick={saveExit} className="btn-primary">Save Exit</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

function Section({ title, isEditing, onEdit, onCancel, onSave, saving, children }) {
  return (
    <div className="card">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">{title}</h3>
        {onEdit && (isEditing ? (
          <div className="flex gap-2">
            <button onClick={onCancel} className="btn-ghost">Cancel</button>
            <button onClick={onSave} disabled={saving} className="btn-primary">{saving ? 'Saving…' : 'Save'}</button>
          </div>
        ) : (
          <button onClick={onEdit} className="btn-ghost text-sky-accent">Edit</button>
        ))}
      </div>
      {children}
    </div>
  )
}

function DisplayGrid({ items }) {
  return (
    <div className="grid gap-3 md:grid-cols-3">
      {items.filter(([, v]) => v != null && v !== '').map(([k, v, wide]) => (
        <div key={k} className={wide ? 'md:col-span-3' : ''}>
          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{k}</div>
          <div className="text-sm text-slate-800 dark:text-slate-200">{v}</div>
        </div>
      ))}
    </div>
  )
}

function Empty({ children }) {
  return <div className="py-3 text-sm text-slate-500">{children}</div>
}

function PersonalEditor({ value, onChange }) {
  const set = (k) => (v) => onChange({ ...value, [k]: v })
  const Input = ({ k, label }) => (
    <label className="block">
      <span className="label">{label}</span>
      <input className="input-base" value={value?.[k] ?? ''} onChange={(e) => set(k)(e.target.value)} />
    </label>
  )
  return (
    <div className="grid gap-3 md:grid-cols-2">
      <Input k="fullName" label="Full Name" />
      <Input k="dob" label="DOB" />
      <Input k="gender" label="Gender" />
      <Input k="bloodGroup" label="Blood Group" />
      <Input k="dateOfJoining" label="Date of Joining" />
      <Input k="designation" label="Designation" />
      <Input k="department" label="Department" />
      <Input k="fatherName" label="Father" />
      <Input k="motherName" label="Mother" />
      <Input k="maritalStatus" label="Marital Status" />
      <Input k="spouseName" label="Spouse" />
      <Input k="mobile" label="Mobile" />
      <Input k="altMobile" label="Alternate Mobile" />
      <Input k="personalEmail" label="Personal Email" />
      <Input k="officialEmail" label="Official Email" />
      <label className="block md:col-span-2">
        <span className="label">Permanent Address</span>
        <textarea className="input-base" rows={2} value={value?.permanentAddress || ''} onChange={(e) => set('permanentAddress')(e.target.value)} />
      </label>
      <label className="block md:col-span-2">
        <span className="label">Current Address</span>
        <textarea className="input-base" rows={2} value={value?.currentAddress || ''} onChange={(e) => set('currentAddress')(e.target.value)} />
      </label>
      <Input k="emergencyName" label="Emergency Contact" />
      <Input k="emergencyRelation" label="Relationship" />
      <Input k="emergencyPhone" label="Emergency Phone" />
    </div>
  )
}
