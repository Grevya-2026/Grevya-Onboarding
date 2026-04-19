import React from 'react'
import { Select, TextInput } from '../shared/Field.jsx'
import FileUpload from '../shared/FileUpload.jsx'
import Badge, { docStatusColor } from '../shared/Badge.jsx'
import { STATUS_OPTIONS } from '../../lib/constants.js'

export default function Step6Documents({ docs, onChange, candidateId, files, onFilesChange }) {
  const setDoc = (idx, patch) => {
    const next = docs.slice()
    next[idx] = { ...next[idx], ...patch }
    onChange(next)
  }

  return (
    <div className="overflow-x-auto rounded-xl ring-1 ring-slate-200 dark:ring-slate-800">
      <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
        <thead>
          <tr>
            <th className="table-th">Document</th>
            <th className="table-th w-40">Status</th>
            <th className="table-th">Remarks</th>
            <th className="table-th w-72">File</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
          {docs.map((d, idx) => {
            const fileKey = `documents.${idx}.file`
            return (
              <tr key={d.name} className="row-striped">
                <td className="table-td">
                  <div className="flex items-center gap-2">
                    <Badge color={docStatusColor(d.status)}>{d.status}</Badge>
                    <span>{d.name}</span>
                  </div>
                </td>
                <td className="table-td">
                  <Select
                    value={d.status}
                    onChange={(v) => setDoc(idx, { status: v })}
                    options={STATUS_OPTIONS}
                  />
                </td>
                <td className="table-td">
                  <TextInput value={d.remarks} onChange={(v) => setDoc(idx, { remarks: v })} />
                </td>
                <td className="table-td">
                  <FileUpload
                    compact
                    candidateId={candidateId}
                    fieldKey={fileKey}
                    value={files?.[fileKey] || null}
                    onChange={(meta) => {
                      onFilesChange({ ...files, [fileKey]: meta || undefined })
                      if (meta) setDoc(idx, { status: 'Submitted', fileKey })
                    }}
                  />
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export function validateStep6() {
  return null // Documents are optional at form level; admin tracks status.
}
