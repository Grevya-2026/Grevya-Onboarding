// Document checklist template (fixed order)
export const DOCUMENT_CHECKLIST = [
  'Offer Letter Acknowledgement',
  'Photo ID Proof (Aadhaar / Passport / Voter ID)',
  'Address Proof',
  'PAN Card Copy',
  'Educational Certificates',
  'Experience / Relieving Letters',
  'Passport Size Photos (4 nos.)',
  'Bank Passbook / Cancelled Cheque',
  'Medical Fitness Certificate',
  'Background Verification Form',
]

export const STATUS_OPTIONS = ['Submitted', 'Pending', 'Not Applicable']

export const ONBOARDING_STEPS = [
  { key: 'personal', title: 'Personal', sub: 'Basic details about you' },
  { key: 'qualification', title: 'Qualification', sub: 'Your academic background' },
  { key: 'employment', title: 'Employment', sub: 'Previous work experience' },
  { key: 'family', title: 'Family', sub: 'Family and nominee details' },
  { key: 'payroll', title: 'Payroll', sub: 'Bank and statutory details' },
  { key: 'documents', title: 'Documents', sub: 'Upload required documents' },
]

export const PIPELINE = [
  { key: 'received', label: 'Application Received' },
  { key: 'docs_verified', label: 'Documents Verified' },
  { key: 'hr_review', label: 'HR Review' },
  { key: 'complete', label: 'Onboarding Complete' },
]

export function makeEmptyDocuments() {
  return DOCUMENT_CHECKLIST.map((name) => ({
    name,
    status: 'Pending',
    remarks: '',
    fileKey: null, // key into files jsonb
  }))
}

export function emptyCandidate() {
  return {
    personal: {
      fullName: '', dob: '', gender: '', bloodGroup: '',
      fatherName: '', motherName: '', maritalStatus: '', spouseName: '',
      mobile: '', altMobile: '', personalEmail: '', officialEmail: '',
      permanentAddress: '', currentAddress: '', sameAsPermanent: false,
      emergencyName: '', emergencyRelation: '', emergencyPhone: '',
      dateOfJoining: '', designation: '', department: '',
    },
    qualification: [],
    employment: [],
    family: [],
    payroll: {
      bankName: '', accountNumber: '', confirmAccount: '', ifsc: '',
      accountType: 'Savings', pan: '', aadhaar: '',
      pfNumber: '', uan: '', esi: '',
    },
    documents: makeEmptyDocuments(),
  }
}
