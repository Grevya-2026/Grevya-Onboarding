import { supabase } from './supabase.js'

const BUCKET = 'onboarding-files'

function safeName(name) {
  return name.replace(/[^a-zA-Z0-9._-]/g, '_')
}

export async function uploadFile(candidateId, fieldKey, file) {
  const unique = crypto.randomUUID()
  const path = `${candidateId}/${fieldKey}/${unique}-${safeName(file.name)}`
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    cacheControl: '3600',
    upsert: false,
    contentType: file.type || 'application/octet-stream',
  })
  if (error) throw error
  return { path, name: file.name, size: file.size }
}

export async function getSignedUrl(path, expiresInSeconds = 300) {
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(path, expiresInSeconds)
  if (error) throw error
  return data.signedUrl
}

export async function removeFile(path) {
  const { error } = await supabase.storage.from(BUCKET).remove([path])
  if (error) throw error
}

export function folderSlug(fullName, empId) {
  const name = (fullName || 'Candidate').trim().replace(/\s+/g, ' ').replace(/[^a-zA-Z0-9 ._-]/g, '')
  const emp = (empId || 'DRAFT').trim().replace(/[^a-zA-Z0-9._-]/g, '')
  return `${name}-${emp}`
}

// Move all uploaded files from their current top-level folder (candidateId UUID)
// to a human-readable folder "{FullName}-{EmpId}". Returns an updated files map
// with rewritten `path` values. Silently skips entries that fail to move.
export async function moveFilesToFolder(files, fromPrefix, toPrefix) {
  if (!files || !fromPrefix || !toPrefix || fromPrefix === toPrefix) return files
  const next = { ...files }
  for (const [key, meta] of Object.entries(files)) {
    if (!meta?.path || !meta.path.startsWith(`${fromPrefix}/`)) continue
    const tail = meta.path.slice(fromPrefix.length + 1)
    const newPath = `${toPrefix}/${tail}`
    try {
      const { error } = await supabase.storage.from(BUCKET).move(meta.path, newPath)
      if (error) throw error
      next[key] = { ...meta, path: newPath }
    } catch (e) {
      console.warn('move failed for', meta.path, e)
    }
  }
  return next
}
