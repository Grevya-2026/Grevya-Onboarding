import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!url || !key) {
  console.error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_PUBLISHABLE_KEY in .env')
}

export const supabase = createClient(url, key, {
  auth: { persistSession: false },
})

export const CANDIDATES = 'candidates'

// ---- Candidate helpers ---------------------------------------------------

export async function listCandidates() {
  const { data, error } = await supabase
    .from(CANDIDATES)
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function getCandidate(id) {
  const { data, error } = await supabase.from(CANDIDATES).select('*').eq('id', id).single()
  if (error) throw error
  return data
}

export async function createDraft() {
  const { data, error } = await supabase
    .from(CANDIDATES)
    .insert({ status: 'draft' })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateCandidate(id, patch) {
  const { data, error } = await supabase
    .from(CANDIDATES)
    .update(patch)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteCandidate(id) {
  const { error } = await supabase.from(CANDIDATES).delete().eq('id', id)
  if (error) throw error
}

export async function countCandidates() {
  const { count, error } = await supabase
    .from(CANDIDATES)
    .select('*', { count: 'exact', head: true })
  if (error) throw error
  return count ?? 0
}
