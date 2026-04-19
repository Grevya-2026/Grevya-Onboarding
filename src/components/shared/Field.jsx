import React from 'react'

export function Field({ label, error, required, children, className = '' }) {
  return (
    <div className={className}>
      {label && (
        <label className="label">
          {label}{required && <span className="ml-0.5 text-red-500">*</span>}
        </label>
      )}
      {children}
      {error && <p className="error-text">{error}</p>}
    </div>
  )
}

export function TextInput({ value, onChange, error, placeholder, type = 'text', maxLength, disabled }) {
  return (
    <input
      type={type}
      value={value ?? ''}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      maxLength={maxLength}
      className={`input-base ${error ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : ''}`}
    />
  )
}

export function Select({ value, onChange, options, error, placeholder }) {
  return (
    <select
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value)}
      className={`input-base ${error ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : ''}`}
    >
      {placeholder && <option value="">{placeholder}</option>}
      {options.map((o) => (
        <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>
      ))}
    </select>
  )
}

export function Textarea({ value, onChange, error, placeholder, rows = 3 }) {
  return (
    <textarea
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      className={`input-base resize-y ${error ? 'border-red-500 focus:ring-red-500' : ''}`}
    />
  )
}

export function Checkbox({ checked, onChange, label }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
      <input
        type="checkbox"
        checked={!!checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 rounded border-slate-300 text-sky-accent focus:ring-sky-accent"
      />
      {label}
    </label>
  )
}
