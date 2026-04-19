import React, { useEffect } from 'react'
import { Field, TextInput, Select, Textarea, Checkbox } from '../shared/Field.jsx'

const GENDER = ['Male', 'Female', 'Other']
const BLOOD = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
const MARITAL = ['Single', 'Married', 'Divorced', 'Widowed']

export default function Step1Personal({ data, onChange, errors = {} }) {
  // Mirror permanent → current when "same as permanent" is ticked
  useEffect(() => {
    if (data.sameAsPermanent && data.currentAddress !== data.permanentAddress) {
      onChange({ ...data, currentAddress: data.permanentAddress })
    }
  }, [data.sameAsPermanent, data.permanentAddress]) // eslint-disable-line

  const set = (k) => (v) => onChange({ ...data, [k]: v })

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Field label="Full Name" required error={errors.fullName}>
        <TextInput value={data.fullName} onChange={set('fullName')} error={errors.fullName} />
      </Field>
      <Field label="Date of Birth" required error={errors.dob}>
        <TextInput type="date" value={data.dob} onChange={set('dob')} error={errors.dob} />
      </Field>
      <Field label="Gender" required error={errors.gender}>
        <Select value={data.gender} onChange={set('gender')} options={GENDER} placeholder="Select gender" error={errors.gender} />
      </Field>
      <Field label="Blood Group" error={errors.bloodGroup}>
        <Select value={data.bloodGroup} onChange={set('bloodGroup')} options={BLOOD} placeholder="Select blood group" />
      </Field>

      <Field label="Father's Name" required error={errors.fatherName}>
        <TextInput value={data.fatherName} onChange={set('fatherName')} error={errors.fatherName} />
      </Field>
      <Field label="Mother's Name" required error={errors.motherName}>
        <TextInput value={data.motherName} onChange={set('motherName')} error={errors.motherName} />
      </Field>

      <Field label="Marital Status" required error={errors.maritalStatus}>
        <Select value={data.maritalStatus} onChange={set('maritalStatus')} options={MARITAL} placeholder="Select status" error={errors.maritalStatus} />
      </Field>
      <Field label="Spouse Name" error={errors.spouseName}>
        <TextInput
          value={data.spouseName}
          onChange={set('spouseName')}
          disabled={data.maritalStatus !== 'Married'}
          placeholder={data.maritalStatus !== 'Married' ? 'N/A' : ''}
        />
      </Field>

      <Field label="Mobile Number" required error={errors.mobile}>
        <TextInput value={data.mobile} onChange={set('mobile')} placeholder="10-digit mobile" error={errors.mobile} />
      </Field>
      <Field label="Alternate Number" error={errors.altMobile}>
        <TextInput value={data.altMobile} onChange={set('altMobile')} />
      </Field>

      <Field label="Personal Email" required error={errors.personalEmail}>
        <TextInput type="email" value={data.personalEmail} onChange={set('personalEmail')} error={errors.personalEmail} />
      </Field>
      <Field label="Official Email" error={errors.officialEmail}>
        <TextInput type="email" value={data.officialEmail} onChange={set('officialEmail')} />
      </Field>

      <Field label="Date of Joining" required error={errors.dateOfJoining}>
        <TextInput type="date" value={data.dateOfJoining} onChange={set('dateOfJoining')} error={errors.dateOfJoining} />
      </Field>
      <Field label="Designation" error={errors.designation}>
        <TextInput value={data.designation} onChange={set('designation')} placeholder="e.g. Software Engineer" />
      </Field>
      <Field label="Department" error={errors.department} className="md:col-span-2">
        <TextInput value={data.department} onChange={set('department')} placeholder="e.g. Engineering" />
      </Field>

      <Field label="Permanent Address" required error={errors.permanentAddress} className="md:col-span-2">
        <Textarea value={data.permanentAddress} onChange={set('permanentAddress')} rows={2} error={errors.permanentAddress} />
      </Field>

      <div className="md:col-span-2">
        <Checkbox
          checked={data.sameAsPermanent}
          onChange={(v) => onChange({ ...data, sameAsPermanent: v, currentAddress: v ? data.permanentAddress : data.currentAddress })}
          label="Current address is same as permanent"
        />
      </div>

      <Field label="Current Address" required error={errors.currentAddress} className="md:col-span-2">
        <Textarea
          value={data.currentAddress}
          onChange={set('currentAddress')}
          rows={2}
          error={errors.currentAddress}
        />
      </Field>

      <div className="md:col-span-2 rounded-lg bg-slate-50 p-4 ring-1 ring-slate-200 dark:bg-slate-800/60 dark:ring-slate-700">
        <h4 className="mb-3 text-sm font-semibold text-navy dark:text-sky-300">Emergency Contact</h4>
        <div className="grid gap-4 md:grid-cols-3">
          <Field label="Name" required error={errors.emergencyName}>
            <TextInput value={data.emergencyName} onChange={set('emergencyName')} error={errors.emergencyName} />
          </Field>
          <Field label="Relationship" required error={errors.emergencyRelation}>
            <TextInput value={data.emergencyRelation} onChange={set('emergencyRelation')} error={errors.emergencyRelation} />
          </Field>
          <Field label="Phone" required error={errors.emergencyPhone}>
            <TextInput value={data.emergencyPhone} onChange={set('emergencyPhone')} error={errors.emergencyPhone} />
          </Field>
        </div>
      </div>
    </div>
  )
}

export function validateStep1(d) {
  const errors = {}
  if (!d.fullName?.trim()) errors.fullName = 'Required'
  if (!d.dob) errors.dob = 'Required'
  if (!d.gender) errors.gender = 'Required'
  if (!d.fatherName?.trim()) errors.fatherName = 'Required'
  if (!d.motherName?.trim()) errors.motherName = 'Required'
  if (!d.maritalStatus) errors.maritalStatus = 'Required'
  if (!/^\+?\d{10,15}$/.test(String(d.mobile || '').replace(/\s|-/g, '')))
    errors.mobile = 'Invalid mobile number'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.personalEmail || ''))
    errors.personalEmail = 'Invalid email'
  if (!d.dateOfJoining) errors.dateOfJoining = 'Required'
  if (!d.permanentAddress?.trim()) errors.permanentAddress = 'Required'
  if (!d.currentAddress?.trim()) errors.currentAddress = 'Required'
  if (!d.emergencyName?.trim()) errors.emergencyName = 'Required'
  if (!d.emergencyRelation?.trim()) errors.emergencyRelation = 'Required'
  if (!/^\+?\d{10,15}$/.test(String(d.emergencyPhone || '').replace(/\s|-/g, '')))
    errors.emergencyPhone = 'Invalid phone'
  return errors
}
