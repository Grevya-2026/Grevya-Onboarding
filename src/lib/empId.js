import { supabase, CANDIDATES } from './supabase.js'

export async function nextEmpId() {
  const { data, error } = await supabase
    .from(CANDIDATES)
    .select('emp_id')
    .not('emp_id', 'is', null)
    .order('emp_id', { ascending: false })
    .limit(1)
  if (error) throw error
  const last = data?.[0]?.emp_id
  const n = last ? parseInt(last.replace(/\D/g, ''), 10) || 0 : 0
  return `EMP-${String(n + 1).padStart(4, '0')}`
}
