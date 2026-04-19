import React, { useEffect, useState } from 'react'
import StepIndicator from '../shared/StepIndicator.jsx'
import ProgressBar from '../shared/ProgressBar.jsx'
import Step1Personal, { validateStep1 } from './Step1Personal.jsx'
import Step2Qualification, { validateStep2 } from './Step2Qualification.jsx'
import Step3Employment, { validateStep3 } from './Step3Employment.jsx'
import Step4Family, { validateStep4 } from './Step4Family.jsx'
import Step5Payroll, { validateStep5 } from './Step5Payroll.jsx'
import Step6Documents, { validateStep6 } from './Step6Documents.jsx'
import SuccessScreen from './SuccessScreen.jsx'
import { ONBOARDING_STEPS, emptyCandidate } from '../../lib/constants.js'
import { createDraft, updateCandidate, getCandidate } from '../../lib/supabase.js'
import { nextEmpId } from '../../lib/empId.js'
import { folderSlug, moveFilesToFolder } from '../../lib/storage.js'
import { useToast } from '../shared/Toast.jsx'

const DRAFT_KEY = 'onboarding_draft_id'

export default function MultiStepForm({ onExit }) {
  const toast = useToast()
  const [step, setStep] = useState(0)
  const [candidateId, setCandidateId] = useState(null)
  const [state, setState] = useState(() => emptyCandidate())
  const [files, setFiles] = useState({})
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(null) // { empId, candidate }
  const [initializing, setInitializing] = useState(true)

  // On mount: create draft or resume existing one from sessionStorage.
  useEffect(() => {
    let ignore = false
    async function boot() {
      try {
        const existing = sessionStorage.getItem(DRAFT_KEY)
        if (existing) {
          try {
            const row = await getCandidate(existing)
            if (!ignore && row.status === 'draft') {
              setCandidateId(row.id)
              setState({
                personal: { ...emptyCandidate().personal, ...(row.personal || {}) },
                qualification: row.qualification || [],
                employment: row.employment || [],
                family: row.family || [],
                payroll: { ...emptyCandidate().payroll, ...(row.payroll || {}) },
                documents: row.documents?.length ? row.documents : emptyCandidate().documents,
              })
              setFiles(row.files || {})
              setInitializing(false)
              return
            }
          } catch {
            sessionStorage.removeItem(DRAFT_KEY)
          }
        }
        const draft = await createDraft()
        if (!ignore) {
          sessionStorage.setItem(DRAFT_KEY, draft.id)
          setCandidateId(draft.id)
          setInitializing(false)
        }
      } catch (e) {
        toast.show('Failed to initialize form: ' + (e.message || e), 'error')
        setInitializing(false)
      }
    }
    boot()
    return () => { ignore = true }
  }, []) // eslint-disable-line

  // Persist everything to Supabase on step transitions (called by next/back).
  async function persistStep() {
    if (!candidateId) return
    await updateCandidate(candidateId, {
      personal: state.personal,
      qualification: state.qualification,
      employment: state.employment,
      family: state.family,
      payroll: state.payroll,
      documents: state.documents,
      files,
    })
  }

  function validateCurrent() {
    switch (step) {
      case 0: {
        const e = validateStep1(state.personal)
        return Object.keys(e).length ? { personal: e } : null
      }
      case 1: return validateStep2(state.qualification) ? { qualification: validateStep2(state.qualification) } : null
      case 2: return validateStep3(state.employment) ? { employment: validateStep3(state.employment) } : null
      case 3: return validateStep4(state.family) ? { family: validateStep4(state.family) } : null
      case 4: {
        const e = validateStep5(state.payroll)
        return Object.keys(e).length ? { payroll: e } : null
      }
      case 5: return validateStep6() ? { documents: validateStep6() } : null
      default: return null
    }
  }

  async function handleNext() {
    const e = validateCurrent()
    if (e) {
      setErrors(e)
      toast.show('Please fix the highlighted fields.', 'error')
      return
    }
    setErrors({})
    try {
      await persistStep()
    } catch (err) {
      toast.show('Auto-save failed: ' + (err.message || err), 'error')
      return
    }
    setStep((s) => Math.min(s + 1, ONBOARDING_STEPS.length - 1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleBack() {
    try { await persistStep() } catch {}
    setStep((s) => Math.max(0, s - 1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleSubmit() {
    const e = validateCurrent()
    if (e) { setErrors(e); return }
    setSubmitting(true)
    try {
      const empId = await nextEmpId()
      const targetFolder = folderSlug(state.personal?.fullName, empId)
      const movedFiles = await moveFilesToFolder(files, candidateId, targetFolder)
      const updated = await updateCandidate(candidateId, {
        personal: state.personal,
        qualification: state.qualification,
        employment: state.employment,
        family: state.family,
        payroll: state.payroll,
        documents: state.documents,
        files: movedFiles,
        emp_id: empId,
        status: 'received',
      })
      setFiles(movedFiles)
      sessionStorage.removeItem(DRAFT_KEY)
      setDone({ empId, candidate: updated })
      toast.show('Application submitted successfully.', 'success')
    } catch (err) {
      toast.show('Submission failed: ' + (err.message || err), 'error')
    } finally {
      setSubmitting(false)
    }
  }

  if (done) {
    return <SuccessScreen empId={done.empId} candidate={done.candidate} onExit={onExit} />
  }

  const progressPct = ((step + 1) / ONBOARDING_STEPS.length) * 100
  const current = ONBOARDING_STEPS[step]

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <button onClick={onExit} className="btn-ghost">← Back</button>
        <div className="text-sm text-slate-500 dark:text-slate-400">
          Step {step + 1} of {ONBOARDING_STEPS.length}
        </div>
      </div>

      <div className="mb-6 overflow-x-auto">
        <StepIndicator steps={ONBOARDING_STEPS} current={step} />
      </div>
      <div className="mb-8">
        <ProgressBar value={progressPct} />
      </div>

      <div className="card">
        <div className="mb-6 border-b border-slate-200 pb-4 dark:border-slate-800">
          <h2 className="text-xl font-bold text-navy dark:text-sky-300">{current.title} Details</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">{current.sub}</p>
        </div>

        {initializing ? (
          <div className="py-12 text-center text-slate-500">Preparing your form…</div>
        ) : (
          <>
            {step === 0 && (
              <Step1Personal
                data={state.personal}
                onChange={(personal) => setState((s) => ({ ...s, personal }))}
                errors={errors.personal || {}}
              />
            )}
            {step === 1 && (
              <Step2Qualification
                rows={state.qualification}
                onChange={(qualification) => setState((s) => ({ ...s, qualification }))}
                candidateId={candidateId}
                files={files}
                onFilesChange={setFiles}
                errors={errors.qualification?.rows || []}
              />
            )}
            {step === 2 && (
              <Step3Employment
                rows={state.employment}
                onChange={(employment) => setState((s) => ({ ...s, employment }))}
                candidateId={candidateId}
                files={files}
                onFilesChange={setFiles}
                errors={errors.employment?.rows || []}
              />
            )}
            {step === 3 && (
              <Step4Family
                rows={state.family}
                onChange={(family) => setState((s) => ({ ...s, family }))}
                errors={errors.family?.rows || []}
              />
            )}
            {step === 4 && (
              <Step5Payroll
                data={state.payroll}
                onChange={(payroll) => setState((s) => ({ ...s, payroll }))}
                candidateId={candidateId}
                files={files}
                onFilesChange={setFiles}
                errors={errors.payroll || {}}
              />
            )}
            {step === 5 && (
              <Step6Documents
                docs={state.documents}
                onChange={(documents) => setState((s) => ({ ...s, documents }))}
                candidateId={candidateId}
                files={files}
                onFilesChange={setFiles}
              />
            )}
          </>
        )}

        {errors.family?._form && (
          <div className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800 ring-1 ring-red-200">
            {errors.family._form}
          </div>
        )}
      </div>

      <div className="mt-6 flex items-center justify-between">
        <button
          onClick={handleBack}
          disabled={step === 0}
          className="btn-secondary disabled:opacity-50"
        >
          ← Back
        </button>
        {step < ONBOARDING_STEPS.length - 1 ? (
          <button onClick={handleNext} className="btn-primary">
            Save & Continue →
          </button>
        ) : (
          <button onClick={handleSubmit} disabled={submitting} className="btn-primary">
            {submitting ? 'Submitting…' : 'Submit Application'}
          </button>
        )}
      </div>
    </div>
  )
}
