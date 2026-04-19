import * as XLSX from 'xlsx'

function flatten(c) {
  const p = c.personal || {}
  const pay = c.payroll || {}
  const firstEmp = (c.employment || [])[0] || {}
  return {
    'EMP ID': c.emp_id || '',
    'Status': c.status || '',
    'Full Name': p.fullName || '',
    'Gender': p.gender || '',
    'DOB': p.dob || '',
    'Blood Group': p.bloodGroup || '',
    'Father Name': p.fatherName || '',
    'Mother Name': p.motherName || '',
    'Marital Status': p.maritalStatus || '',
    'Spouse Name': p.spouseName || '',
    'Mobile': p.mobile || '',
    'Alternate Mobile': p.altMobile || '',
    'Personal Email': p.personalEmail || '',
    'Official Email': p.officialEmail || '',
    'Permanent Address': p.permanentAddress || '',
    'Current Address': p.currentAddress || '',
    'Emergency Contact': p.emergencyName || '',
    'Emergency Relation': p.emergencyRelation || '',
    'Emergency Phone': p.emergencyPhone || '',
    'Last Company': firstEmp.company || '',
    'Last Designation': firstEmp.designation || '',
    'Department': firstEmp.department || '',
    'Bank Name': pay.bankName || '',
    'Account Number': pay.accountNumber ? '•••• ' + String(pay.accountNumber).slice(-4) : '',
    'IFSC': pay.ifsc || '',
    'Account Type': pay.accountType || '',
    'PAN': pay.pan || '',
    'Aadhaar': pay.aadhaar ? 'XXXX-XXXX-' + String(pay.aadhaar).slice(-4) : '',
    'UAN': pay.uan || '',
    'PF Number': pay.pfNumber || '',
    'ESI Number': pay.esi || '',
    'Created At': c.created_at || '',
  }
}

export function exportAll(candidates, filename = 'candidates.xlsx') {
  const wb = XLSX.utils.book_new()
  const ws = XLSX.utils.json_to_sheet(candidates.map(flatten))
  XLSX.utils.book_append_sheet(wb, ws, 'Candidates')
  XLSX.writeFile(wb, filename)
}

export function exportOne(candidate) {
  const wb = XLSX.utils.book_new()
  const p = candidate.personal || {}

  // Main sheet
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet([flatten(candidate)]), 'Summary')

  // Qualification sheet
  if ((candidate.qualification || []).length) {
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet(candidate.qualification),
      'Qualification'
    )
  }

  // Employment sheet
  if ((candidate.employment || []).length) {
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet(candidate.employment),
      'Employment'
    )
  }

  // Family sheet
  if ((candidate.family || []).length) {
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet(candidate.family),
      'Family'
    )
  }

  // Documents checklist
  if ((candidate.documents || []).length) {
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet(candidate.documents),
      'Documents'
    )
  }

  const base = candidate.emp_id || (p.fullName || 'candidate').replace(/\s+/g, '_')
  XLSX.writeFile(wb, `${base}.xlsx`)
}
