import React from 'react'
import { Field, TextInput, Select } from '../shared/Field.jsx'
import FileUpload from '../shared/FileUpload.jsx'

const ACCOUNT_TYPES = ['Savings', 'Current', 'Salary']

export default function Step5Payroll({ data, onChange, candidateId, files, onFilesChange, errors = {} }) {
  const set = (k) => (v) => onChange({ ...data, [k]: v })

  const maskedAadhaar = data.aadhaar
    ? 'XXXX-XXXX-' + String(data.aadhaar).replace(/\D/g, '').slice(-4)
    : ''

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Field label="Bank Name" required error={errors.bankName}>
        <TextInput value={data.bankName} onChange={set('bankName')} error={errors.bankName} />
      </Field>
      <Field label="Account Type" required error={errors.accountType}>
        <Select value={data.accountType} onChange={set('accountType')} options={ACCOUNT_TYPES} />
      </Field>
      <Field label="Account Number" required error={errors.accountNumber}>
        <TextInput value={data.accountNumber} onChange={set('accountNumber')} error={errors.accountNumber} />
      </Field>
      <Field label="Confirm Account Number" required error={errors.confirmAccount}>
        <TextInput value={data.confirmAccount} onChange={set('confirmAccount')} error={errors.confirmAccount} />
      </Field>
      <Field label="IFSC Code" required error={errors.ifsc}>
        <TextInput value={data.ifsc?.toUpperCase()} onChange={(v) => set('ifsc')(v.toUpperCase())} placeholder="HDFC0001234" error={errors.ifsc} />
      </Field>

      <div className="md:col-span-2 rounded-lg bg-slate-50 p-4 ring-1 ring-slate-200 dark:bg-slate-800/60 dark:ring-slate-700">
        <h4 className="mb-3 text-sm font-semibold text-navy dark:text-sky-300">Statutory IDs</h4>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="PAN Number" required error={errors.pan}>
            <TextInput value={data.pan?.toUpperCase()} onChange={(v) => set('pan')(v.toUpperCase())} placeholder="ABCDE1234F" error={errors.pan} maxLength={10} />
          </Field>
          <Field label="Aadhaar Number" required error={errors.aadhaar}>
            <TextInput value={data.aadhaar} onChange={(v) => set('aadhaar')(v.replace(/\D/g, ''))} placeholder="12-digit Aadhaar" error={errors.aadhaar} maxLength={12} />
            {maskedAadhaar && <p className="mt-1 text-xs text-slate-500">Stored as: {maskedAadhaar}</p>}
          </Field>
          <Field label="PF Account Number (if existing)">
            <TextInput value={data.pfNumber} onChange={set('pfNumber')} />
          </Field>
          <Field label="UAN Number">
            <TextInput value={data.uan} onChange={set('uan')} />
          </Field>
          <Field label="ESI Number (if applicable)">
            <TextInput value={data.esi} onChange={set('esi')} />
          </Field>
        </div>
      </div>

      <div className="md:col-span-2">
        <FileUpload
          label="Passbook / Cancelled Cheque"
          candidateId={candidateId}
          fieldKey="payroll.passbook"
          value={files?.['payroll.passbook'] || null}
          onChange={(meta) => onFilesChange({ ...files, ['payroll.passbook']: meta || undefined })}
        />
      </div>
    </div>
  )
}

export function validateStep5(d) {
  const errors = {}
  if (!d.bankName?.trim()) errors.bankName = 'Required'
  if (!d.accountNumber?.trim()) errors.accountNumber = 'Required'
  if (d.accountNumber !== d.confirmAccount) errors.confirmAccount = 'Account numbers do not match'
  if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(d.ifsc || '')) errors.ifsc = 'Invalid IFSC (e.g. HDFC0001234)'
  if (!/^[A-Z]{5}\d{4}[A-Z]$/.test(d.pan || '')) errors.pan = 'Invalid PAN (ABCDE1234F)'
  if (!/^\d{12}$/.test(d.aadhaar || '')) errors.aadhaar = 'Must be 12 digits'
  return errors
}
