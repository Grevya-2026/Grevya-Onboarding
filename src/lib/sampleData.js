import { makeEmptyDocuments } from './constants.js'

// Seed 3 demo candidates. Called only when the candidates table is empty.
export const SAMPLE_CANDIDATES = [
  {
    emp_id: 'EMP-0001',
    status: 'complete',
    personal: {
      fullName: 'Ananya Sharma', dob: '1996-05-12', gender: 'Female', bloodGroup: 'B+',
      fatherName: 'Rajesh Sharma', motherName: 'Sunita Sharma',
      maritalStatus: 'Single', spouseName: '',
      mobile: '9876543210', altMobile: '9123456780',
      personalEmail: 'ananya.sharma@example.com', officialEmail: 'ananya@fsztpartners.com',
      permanentAddress: '12 Green Park, New Delhi 110016',
      currentAddress: '12 Green Park, New Delhi 110016', sameAsPermanent: true,
      emergencyName: 'Rajesh Sharma', emergencyRelation: 'Father', emergencyPhone: '9811122233',
    },
    qualification: [
      { degree: 'B.Tech', stream: 'Computer Science', institution: 'IIT Delhi', year: '2018', grade: '8.6', mode: 'Regular' },
      { degree: 'M.Tech', stream: 'Data Science', institution: 'IIT Delhi', year: '2020', grade: '8.9', mode: 'Regular' },
    ],
    employment: [
      { company: 'Infosys', designation: 'Senior Engineer', department: 'Engineering', doj: '2020-07-01', dol: '2024-03-31', reason: 'Career growth', ctc: '1800000', manager: 'Deepak Iyer', hr: '9811100000' },
    ],
    family: [
      { name: 'Rajesh Sharma', relation: 'Parent', dob: '1968-02-14', occupation: 'Retired', phone: '9811122233', nominee: true, nomineePct: 100 },
    ],
    payroll: {
      bankName: 'HDFC Bank', accountNumber: '50100123456789', confirmAccount: '50100123456789',
      ifsc: 'HDFC0001234', accountType: 'Savings',
      pan: 'ABCDE1234F', aadhaar: '123456789012', pfNumber: 'PF12345', uan: '100200300400', esi: '',
    },
    documents: makeEmptyDocuments().map((d, i) =>
      i < 7 ? { ...d, status: 'Submitted' } : d
    ),
    files: {},
  },
  {
    emp_id: 'EMP-0002',
    status: 'hr_review',
    personal: {
      fullName: 'Rahul Verma', dob: '1993-11-28', gender: 'Male', bloodGroup: 'O+',
      fatherName: 'Mahesh Verma', motherName: 'Kavita Verma',
      maritalStatus: 'Married', spouseName: 'Priya Verma',
      mobile: '9898765432', altMobile: '',
      personalEmail: 'rahul.verma@example.com', officialEmail: 'rahul@fsztpartners.com',
      permanentAddress: 'A-203 Lake View, Mumbai 400076',
      currentAddress: 'A-203 Lake View, Mumbai 400076', sameAsPermanent: true,
      emergencyName: 'Priya Verma', emergencyRelation: 'Spouse', emergencyPhone: '9898111222',
    },
    qualification: [
      { degree: 'B.Com', stream: 'Finance', institution: 'Mumbai University', year: '2014', grade: '72%', mode: 'Regular' },
      { degree: 'MBA', stream: 'Finance', institution: 'NMIMS Mumbai', year: '2017', grade: '7.8', mode: 'Regular' },
    ],
    employment: [
      { company: 'Kotak Mahindra', designation: 'Associate VP', department: 'Finance', doj: '2017-06-05', dol: '2024-01-15', reason: 'New opportunity', ctc: '2800000', manager: 'Sanjay Shah', hr: '9811122222' },
    ],
    family: [
      { name: 'Priya Verma', relation: 'Spouse', dob: '1994-04-03', occupation: 'Teacher', phone: '9898111222', nominee: true, nomineePct: 60 },
      { name: 'Aarav Verma', relation: 'Child', dob: '2020-09-17', occupation: 'Student', phone: '', nominee: true, nomineePct: 40 },
    ],
    payroll: {
      bankName: 'Kotak Mahindra', accountNumber: '3100098765', confirmAccount: '3100098765',
      ifsc: 'KKBK0000123', accountType: 'Salary',
      pan: 'FGHIJ5678K', aadhaar: '987654321012', pfNumber: '', uan: '100200300500', esi: '',
    },
    documents: makeEmptyDocuments().map((d, i) =>
      i < 5 ? { ...d, status: 'Submitted' } : d
    ),
    files: {},
  },
  {
    emp_id: 'EMP-0003',
    status: 'received',
    personal: {
      fullName: 'Sneha Iyer', dob: '1999-01-20', gender: 'Female', bloodGroup: 'A+',
      fatherName: 'Krishnan Iyer', motherName: 'Lakshmi Iyer',
      maritalStatus: 'Single', spouseName: '',
      mobile: '9765432109', altMobile: '',
      personalEmail: 'sneha.iyer@example.com', officialEmail: '',
      permanentAddress: '5 Teynampet, Chennai 600018',
      currentAddress: '12 Koramangala, Bengaluru 560034', sameAsPermanent: false,
      emergencyName: 'Krishnan Iyer', emergencyRelation: 'Father', emergencyPhone: '9840001122',
    },
    qualification: [
      { degree: 'B.E.', stream: 'Electronics', institution: 'Anna University', year: '2021', grade: '8.2', mode: 'Regular' },
    ],
    employment: [],
    family: [
      { name: 'Krishnan Iyer', relation: 'Parent', dob: '1965-08-11', occupation: 'Engineer', phone: '9840001122', nominee: true, nomineePct: 100 },
    ],
    payroll: {
      bankName: 'ICICI Bank', accountNumber: '112233445566', confirmAccount: '112233445566',
      ifsc: 'ICIC0000456', accountType: 'Savings',
      pan: 'LMNOP4321Q', aadhaar: '456789012345', pfNumber: '', uan: '', esi: '',
    },
    documents: makeEmptyDocuments().map((d, i) =>
      i < 3 ? { ...d, status: 'Submitted' } : d
    ),
    files: {},
  },
]
