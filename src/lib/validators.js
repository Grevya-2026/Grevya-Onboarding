// Field-level validators — return '' for valid, else error message.
export const required = (v) => (v == null || String(v).trim() === '' ? 'Required' : '')

export const email = (v) => {
  if (!v) return 'Required'
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Invalid email'
}

export const mobile = (v) => {
  if (!v) return 'Required'
  return /^\+?\d{10,15}$/.test(String(v).replace(/\s|-/g, '')) ? '' : 'Invalid mobile number'
}

export const pan = (v) => {
  if (!v) return 'Required'
  return /^[A-Z]{5}\d{4}[A-Z]$/.test(v) ? '' : 'Invalid PAN (e.g. ABCDE1234F)'
}

export const aadhaar = (v) => {
  if (!v) return 'Required'
  return /^\d{12}$/.test(String(v).replace(/\s/g, '')) ? '' : 'Aadhaar must be 12 digits'
}

export const ifsc = (v) => {
  if (!v) return 'Required'
  return /^[A-Z]{4}0[A-Z0-9]{6}$/.test(v) ? '' : 'Invalid IFSC (e.g. HDFC0001234)'
}

export const digits = (min, max) => (v) => {
  if (!v) return 'Required'
  const s = String(v).replace(/\s|-/g, '')
  if (!/^\d+$/.test(s)) return 'Digits only'
  if (s.length < min || s.length > max) return `Must be ${min}-${max} digits`
  return ''
}

export const match = (otherVal, label) => (v) =>
  v === otherVal ? '' : `Does not match ${label}`

// Run a bag of validators against a state object. Returns { ok, errors }.
export function runValidators(state, schema) {
  const errors = {}
  for (const [key, fn] of Object.entries(schema)) {
    const msg = fn(state[key], state)
    if (msg) errors[key] = msg
  }
  return { ok: Object.keys(errors).length === 0, errors }
}
