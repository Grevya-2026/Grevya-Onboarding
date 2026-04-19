// Letter generation for offer / experience / relieving letters.
// Templates are modelled on common Indian/global MNC formats
// (TCS, Infosys, Wipro, Google, Microsoft) — formal, clause-driven,
// with a company letterhead. All body content is editable plain text.

import html2pdf from 'html2pdf.js'

export const COMPANY = {
  name: 'Grevya Technologies',
  tagline: '',
  logoUrl: '/Grevya%20Logo.png',
  addressLine1: 'Registered Office',
  addressLine2: '—',
  website: 'www.grevya.com',
  email: 'hr@grevya.com',
}

// ---------- formatting helpers ----------

function fmtDate(d) {
  if (!d) return '—'
  const date = typeof d === 'string' ? new Date(d) : d
  if (isNaN(date.getTime())) return String(d)
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })
}

function todayStr() {
  return fmtDate(new Date())
}

function firstName(full) {
  return (full || '').trim().split(/\s+/)[0] || '[Name]'
}

function ctcLabel(candidate) {
  const latestCtc = candidate.employment?.[0]?.ctc
  return latestCtc ? `₹${latestCtc}` : '[CTC to be filled]'
}

function g(v, fallback) {
  const x = (v || '').toString().trim()
  return x || fallback
}

// ---------- offer variants ----------

function renderOfferFullTime(c) {
  const name = g(c.personal?.fullName, '[Name]')
  const designation = g(c.personal?.designation, '[Designation]')
  const department = g(c.personal?.department, '[Department]')
  const doj = fmtDate(c.personal?.dateOfJoining)
  const empId = g(c.emp_id, '[EMP ID]')
  const ctc = ctcLabel(c)
  const fn = firstName(name)
  return [
    `Date: ${todayStr()}`,
    ``,
    `To,`,
    `${name}`,
    `${g(c.personal?.currentAddress, '[Address]')}`,
    ``,
    `Subject: Offer of Employment — ${designation}`,
    ``,
    `Dear ${fn},`,
    ``,
    `We are delighted to offer you the position of ${designation} in the ${department} team at ${COMPANY.name}. This offer reflects our confidence in your background and the discussions we have had during the selection process.`,
    ``,
    `1. COMMENCEMENT OF EMPLOYMENT`,
    `Your employment shall commence on ${doj}. Upon joining, you will be assigned Employee ID ${empId}.`,
    ``,
    `2. COMPENSATION`,
    `Your total annual compensation (CTC) will be ${ctc} per annum, inclusive of all fixed pay, variable pay, statutory contributions (Provident Fund, Gratuity) and benefits such as Group Medical Insurance. A detailed break-up of the compensation structure will be provided as Annexure A at the time of joining.`,
    ``,
    `3. PROBATION`,
    `You will be on probation for a period of six (6) months from your date of joining. Confirmation of employment is subject to satisfactory performance and successful completion of background verification.`,
    ``,
    `4. WORKING HOURS`,
    `The standard working schedule is Monday to Friday, 9:30 AM to 6:30 PM, with flexibility as the role requires. You may be required to work beyond standard hours based on project needs.`,
    ``,
    `5. NOTICE PERIOD`,
    `The notice period during probation shall be thirty (30) days. Post confirmation, the notice period shall be sixty (60) days, by either party.`,
    ``,
    `6. CONFIDENTIALITY & CODE OF CONDUCT`,
    `You will be required to sign the Company's standard Confidentiality & Non-Disclosure Agreement and comply with the Code of Conduct, Information Security Policy, and other policies as amended from time to time.`,
    ``,
    `7. BACKGROUND VERIFICATION`,
    `This offer is contingent upon successful completion of reference and background checks, and submission of all required documents.`,
    ``,
    `8. ACCEPTANCE`,
    `Please signify your acceptance of this offer by signing and returning a copy of this letter within seven (7) days of receipt. This offer shall be deemed withdrawn if not accepted within the stipulated time.`,
    ``,
    `We are confident that your association with ${COMPANY.name} will be mutually rewarding and we look forward to welcoming you on board.`,
    ``,
    `Warm regards,`,
    ``,
    ``,
    `__________________________`,
    `Authorised Signatory`,
    `${COMPANY.name}`,
    ``,
    ``,
    `ACCEPTANCE BY CANDIDATE`,
    ``,
    `I, ${name}, accept the above offer on the terms and conditions mentioned herein.`,
    ``,
    `Signature: ________________________`,
    `Date:      ________________________`,
  ].join('\n')
}

function renderOfferIntern(c) {
  const name = g(c.personal?.fullName, '[Name]')
  const designation = g(c.personal?.designation, '[Role]')
  const department = g(c.personal?.department, '[Team]')
  const doj = fmtDate(c.personal?.dateOfJoining)
  const empId = g(c.emp_id, '[EMP ID]')
  const fn = firstName(name)
  return [
    `Date: ${todayStr()}`,
    ``,
    `To,`,
    `${name}`,
    `${g(c.personal?.currentAddress, '[Address]')}`,
    ``,
    `Subject: Internship Offer — ${designation} Intern`,
    ``,
    `Dear ${fn},`,
    ``,
    `We are pleased to offer you an internship at ${COMPANY.name} as a ${designation} Intern in the ${department} team. This internship is intended to provide you structured exposure to real-world projects and mentorship from our senior team.`,
    ``,
    `1. DURATION`,
    `The internship will commence on ${doj} and continue for a period of [3 / 6] months, unless extended or terminated in accordance with this letter. Employee ID: ${empId}.`,
    ``,
    `2. STIPEND`,
    `You will receive a monthly stipend of ₹[Stipend Amount], payable on or before the 7th of the subsequent month, subject to applicable tax deductions. No other benefits or allowances are applicable during the internship.`,
    ``,
    `3. WORKING SCHEDULE`,
    `Monday to Friday, 9:30 AM to 6:30 PM. You will be assigned a mentor on Day 1 who will guide your deliverables and review progress weekly.`,
    ``,
    `4. DELIVERABLES & EVALUATION`,
    `You will be assigned specific project deliverables. Your performance will be evaluated at the mid-point and at the conclusion of the internship. Based on performance and business need, a Pre-Placement Offer (PPO) may be extended — however, this internship does not guarantee a full-time offer.`,
    ``,
    `5. CONFIDENTIALITY`,
    `All materials, source code, designs, and information you access during the internship are the exclusive property of ${COMPANY.name}. You agree to sign the Company's Non-Disclosure Agreement prior to joining.`,
    ``,
    `6. TERMINATION`,
    `Either party may terminate this internship by providing seven (7) days' written notice. The Company may terminate with immediate effect in case of misconduct or breach of policy.`,
    ``,
    `7. CERTIFICATE`,
    `On successful completion, you will receive an Internship Completion Certificate.`,
    ``,
    `Please signify your acceptance by signing and returning a copy of this letter within five (5) days of receipt.`,
    ``,
    `We look forward to a productive and enjoyable association.`,
    ``,
    `Warm regards,`,
    ``,
    ``,
    `__________________________`,
    `Authorised Signatory`,
    `${COMPANY.name}`,
    ``,
    ``,
    `ACCEPTANCE`,
    ``,
    `I, ${name}, accept the above internship offer on the terms mentioned herein.`,
    ``,
    `Signature: ________________________`,
    `Date:      ________________________`,
  ].join('\n')
}

function renderOfferContract(c) {
  const name = g(c.personal?.fullName, '[Name]')
  const designation = g(c.personal?.designation, '[Designation]')
  const department = g(c.personal?.department, '[Department]')
  const doj = fmtDate(c.personal?.dateOfJoining)
  const empId = g(c.emp_id, '[EMP ID]')
  const fn = firstName(name)
  return [
    `Date: ${todayStr()}`,
    ``,
    `To,`,
    `${name}`,
    `${g(c.personal?.currentAddress, '[Address]')}`,
    ``,
    `Subject: Fixed-Term Contract Offer — ${designation}`,
    ``,
    `Dear ${fn},`,
    ``,
    `We are pleased to engage you on a fixed-term contract basis as ${designation} with the ${department} team at ${COMPANY.name}.`,
    ``,
    `1. TERM`,
    `The contract shall commence on ${doj} and conclude on [End Date], unless extended by mutual written agreement. Employee ID: ${empId}.`,
    ``,
    `2. CONSULTING FEE`,
    `You will be paid a monthly professional fee of ₹[Amount], payable against invoice, subject to applicable tax deductions at source. This engagement is on a principal-to-principal basis; you will not be entitled to any employee benefits such as PF, Gratuity, or paid leave.`,
    ``,
    `3. SCOPE OF WORK`,
    `You will be responsible for the deliverables as defined in the Statement of Work (SOW), which will be shared separately and forms an integral part of this engagement.`,
    ``,
    `4. INDEPENDENT CONTRACTOR`,
    `Nothing in this letter shall be construed to create a relationship of employer-employee. You shall remain responsible for your own statutory filings and taxes.`,
    ``,
    `5. CONFIDENTIALITY & IP`,
    `All work products, deliverables, source code, and intellectual property created during the term shall vest exclusively with ${COMPANY.name}. You agree to sign the Company's Confidentiality & Assignment Agreement.`,
    ``,
    `6. TERMINATION`,
    `Either party may terminate this engagement with fifteen (15) days' written notice. The Company may terminate with immediate effect in case of material breach.`,
    ``,
    `7. NON-SOLICITATION`,
    `During the term and for twelve (12) months thereafter, you agree not to solicit any employee, client, or customer of ${COMPANY.name}.`,
    ``,
    `Please confirm your acceptance by signing and returning a copy of this letter.`,
    ``,
    `Regards,`,
    ``,
    ``,
    `__________________________`,
    `Authorised Signatory`,
    `${COMPANY.name}`,
    ``,
    ``,
    `ACCEPTED`,
    ``,
    `Signature: ________________________`,
    `Name:      ${name}`,
    `Date:      ________________________`,
  ].join('\n')
}

// ---------- experience & relieving ----------

function renderExperience(c) {
  const name = g(c.personal?.fullName, '[Name]')
  const designation = g(c.personal?.designation, '[Designation]')
  const department = g(c.personal?.department, '[Department]')
  const doj = fmtDate(c.personal?.dateOfJoining)
  const lwd = fmtDate(c.exit?.lastWorkingDay)
  const empId = g(c.emp_id, '[EMP ID]')
  const fn = firstName(name)
  return [
    `Date: ${todayStr()}`,
    ``,
    `EXPERIENCE CERTIFICATE`,
    ``,
    `TO WHOMSOEVER IT MAY CONCERN`,
    ``,
    `This is to certify that ${name} (Employee ID: ${empId}) was employed with ${COMPANY.name} from ${doj} to ${lwd}.`,
    ``,
    `During this tenure, ${fn} was associated with the ${department} team in the capacity of ${designation}. ${fn}'s responsibilities included contributing to key team deliverables, collaborating with cross-functional stakeholders, and supporting business objectives assigned from time to time.`,
    ``,
    `We found ${fn} to be sincere, diligent, and professionally competent. ${fn}'s conduct during the period of employment was satisfactory.`,
    ``,
    `We take this opportunity to thank ${fn} for ${fn === 'He' || fn === 'She' ? '' : 'the'} contributions and wish ${fn} all success in ${fn}'s future endeavours.`,
    ``,
    `This certificate is issued on request for whatever purpose it may serve.`,
    ``,
    `For ${COMPANY.name},`,
    ``,
    ``,
    `__________________________`,
    `Authorised Signatory`,
  ].join('\n')
}

function renderRelieving(c) {
  const name = g(c.personal?.fullName, '[Name]')
  const designation = g(c.personal?.designation, '[Designation]')
  const doj = fmtDate(c.personal?.dateOfJoining)
  const lwd = fmtDate(c.exit?.lastWorkingDay)
  const empId = g(c.emp_id, '[EMP ID]')
  const reason = g(c.exit?.reason, 'resignation')
  return [
    `Date: ${todayStr()}`,
    ``,
    `RELIEVING LETTER`,
    ``,
    `Dear ${name},`,
    ``,
    `This is to confirm that your ${reason.toLowerCase()} from the services of ${COMPANY.name} has been accepted. You have been relieved of your duties and responsibilities effective close of business on ${lwd}.`,
    ``,
    `Employment Details:`,
    `   • Employee ID      : ${empId}`,
    `   • Designation      : ${designation}`,
    `   • Date of Joining  : ${doj}`,
    `   • Last Working Day : ${lwd}`,
    ``,
    `FULL AND FINAL SETTLEMENT`,
    `Your full and final settlement, including any pending salary, leave encashment, and statutory dues (subject to clearances), will be processed as per the Company's policy. Form 16 and the PF settlement will be shared in accordance with statutory timelines.`,
    ``,
    `HANDOVER & PROPERTY`,
    `You confirm that all Company property — including but not limited to laptop, access cards, documents, and confidential information — has been returned and no dues are pending. Any intellectual property created during your tenure shall continue to remain the sole property of ${COMPANY.name}.`,
    ``,
    `CONTINUING OBLIGATIONS`,
    `You are reminded that the confidentiality, non-solicitation, and non-disclosure obligations you undertook at the time of joining shall continue to remain in force beyond your last working day, in accordance with your employment agreement.`,
    ``,
    `We thank you for your contribution during your tenure with us and wish you the very best in your future endeavours.`,
    ``,
    `For ${COMPANY.name},`,
    ``,
    ``,
    `__________________________`,
    `Authorised Signatory`,
  ].join('\n')
}

// ---------- registry ----------

export const LETTER_TEMPLATES = {
  offer: {
    label: 'Offer Letter',
    defaultVariant: 'fulltime',
    variants: {
      fulltime: { label: 'Full-Time Employment', render: renderOfferFullTime },
      intern: { label: 'Internship', render: renderOfferIntern },
      contract: { label: 'Fixed-Term Contract', render: renderOfferContract },
    },
  },
  experience: {
    label: 'Experience Letter',
    defaultVariant: 'standard',
    variants: {
      standard: { label: 'Standard', render: renderExperience },
    },
  },
  relieving: {
    label: 'Relieving Letter',
    defaultVariant: 'standard',
    variants: {
      standard: { label: 'Standard', render: renderRelieving },
    },
  },
}

export const LETTER_LABELS = Object.fromEntries(
  Object.entries(LETTER_TEMPLATES).map(([k, v]) => [k, v.label])
)

export function renderLetter(type, variant, candidate) {
  const tpl = LETTER_TEMPLATES[type]
  if (!tpl) return ''
  const v = tpl.variants[variant] || tpl.variants[tpl.defaultVariant]
  return v.render(candidate)
}

// ---------- print ----------

function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

// Render body: split into paragraphs; lines beginning with "1. SECTION", a digit-dot-space
// followed by ALL CAPS, are treated as section headings. A line of underscores is rendered
// as a signature spacer so the following text ("Authorised Signatory") sits cleanly below it.
function bodyToHtml(text) {
  const lines = String(text || '').split('\n')
  const out = []
  let buf = []
  const flush = () => {
    if (!buf.length) return
    out.push(`<p>${buf.map(escapeHtml).join('<br/>')}</p>`)
    buf = []
  }
  for (const line of lines) {
    const trimmed = line.trim()
    if (trimmed === '') { flush(); continue }
    if (/^_{5,}$/.test(trimmed)) {
      flush()
      out.push(`<div class="sig-line"></div>`)
      continue
    }
    const headingMatch = /^(\d+\.\s+)?([A-Z][A-Z0-9 &\-/]{3,})$/.test(trimmed)
    if (headingMatch) {
      flush()
      out.push(`<h3>${escapeHtml(trimmed)}</h3>`)
      continue
    }
    buf.push(line)
  }
  flush()
  return out.join('\n')
}

// Shared letterhead styles used for both preview and PDF.
const LETTERHEAD_STYLES = `
  :root { --ink: #0f172a; --muted: #475569; --rule: #cbd5e1; }
  * { box-sizing: border-box; }
  body {
    font-family: 'Georgia', 'Times New Roman', serif;
    color: var(--ink);
    line-height: 1.65;
    max-width: 760px;
    margin: 0 auto;
    padding: 18px 22px 40px;
    background: #fff;
  }
  header.letterhead {
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 2px solid var(--ink);
    padding-bottom: 14px;
    margin-bottom: 28px;
    gap: 20px;
  }
  header .brand { display: flex; align-items: center; gap: 14px; }
  header .brand img { height: 56px; width: auto; object-fit: contain; }
  header .brand .name { font-family: 'Inter', Helvetica, Arial, sans-serif; font-size: 22px; font-weight: 700; letter-spacing: .3px; }
  header .brand .tagline { font-family: 'Inter', sans-serif; font-size: 11px; color: var(--muted); text-transform: uppercase; letter-spacing: 1.2px; }
  header .meta { text-align: right; font-family: 'Inter', sans-serif; font-size: 11px; color: var(--muted); line-height: 1.5; }
  main { font-size: 13px; }
  main h3 {
    font-family: 'Inter', sans-serif;
    font-size: 11.5px;
    font-weight: 700;
    letter-spacing: .8px;
    color: var(--ink);
    margin: 22px 0 6px;
    padding-bottom: 4px;
    border-bottom: 1px solid var(--rule);
  }
  main p { margin: 0 0 10px; text-align: justify; }
  main p:first-of-type { margin-top: 0; }
  main .sig-line {
    width: 220px;
    border-bottom: 1px solid var(--ink);
    margin: 36px 0 6px;
  }
  main .sig-line + p { margin-top: 0; }
  .title-badge {
    display: inline-block;
    margin-bottom: 20px;
    padding: 5px 14px 4px;
    font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
    font-size: 10.5px;
    line-height: 14px;
    font-weight: 700;
    letter-spacing: 1.5px;
    text-transform: uppercase;
    background: var(--ink);
    color: #fff;
    border-radius: 999px;
    vertical-align: middle;
    white-space: nowrap;
    overflow: visible;
  }
`

function buildLetterhead(type, candidate, content, variantLabel) {
  const letterLabel = LETTER_LABELS[type] || 'Letter'
  const fullTitle = variantLabel ? `${letterLabel} (${variantLabel})` : letterLabel
  const logoAbs = (typeof window !== 'undefined' ? window.location.origin : '') + COMPANY.logoUrl
  return {
    fullTitle,
    html: `
      <header class="letterhead">
        <div class="brand">
          <img src="${logoAbs}" alt="${escapeHtml(COMPANY.name)}" onerror="this.style.display='none'" />
          <div>
            <div class="name">${escapeHtml(COMPANY.name)}</div>
            ${COMPANY.tagline ? `<div class="tagline">${escapeHtml(COMPANY.tagline)}</div>` : ''}
          </div>
        </div>
        <div class="meta">
          ${escapeHtml(COMPANY.website)}<br/>
          ${escapeHtml(COMPANY.email)}
        </div>
      </header>
      <div class="title-badge">${escapeHtml(fullTitle)}</div>
      <main>${bodyToHtml(content)}</main>
    `,
  }
}

// Open a preview window with Print and Download PDF actions.
export function printLetter(type, candidate, content, variantLabel) {
  const { fullTitle, html: letterHtml } = buildLetterhead(type, candidate, content, variantLabel)
  const title = `${fullTitle} - ${candidate.personal?.fullName || ''}`
  const safeFilename = `${fullTitle} - ${candidate.personal?.fullName || 'letter'}`.replace(/[^a-zA-Z0-9 ._-]/g, '').trim() || 'letter'
  const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>${escapeHtml(title)}</title>
<style>
  @page { size: A4; margin: 22mm 20mm; }
  ${LETTERHEAD_STYLES}
  .no-print {
    position: fixed; top: 14px; right: 14px; z-index: 10;
    display: flex; gap: 8px;
  }
  .no-print button {
    font-family: 'Inter', sans-serif; font-size: 12px; font-weight: 600;
    padding: 8px 14px; border-radius: 6px; cursor: pointer; border: 1px solid var(--ink);
  }
  .no-print .primary { background: var(--ink); color: #fff; }
  .no-print .ghost { background: #fff; color: var(--ink); }
  @media print {
    .no-print { display: none; }
    body { max-width: none; padding: 0; }
  }
</style>
</head>
<body>
  <div class="no-print">
    <button class="ghost" onclick="window.close()">Close</button>
    <button class="primary" onclick="window.print()">Print</button>
    <button class="primary" onclick="window.opener && window.opener.__grevyaDownloadPdf && window.opener.__grevyaDownloadPdf('${escapeHtml(safeFilename)}', document.getElementById('letter-body').innerHTML)">Download PDF</button>
  </div>
  <div id="letter-body">${letterHtml}</div>
</body>
</html>`
  const w = window.open('', '_blank', 'width=960,height=1100')
  if (!w) return
  // Expose a tiny hook on the opener so the preview window can trigger html2pdf.
  // html2pdf can't reliably run inside a popup that was written via document.write.
  window.__grevyaDownloadPdf = (filename, innerHtml) => downloadLetterPdfFromHtml(filename, innerHtml)
  w.document.write(html)
  w.document.close()
}

// Direct download (no preview window) — used from the editor modal.
export async function downloadLetterPdf(type, candidate, content, variantLabel) {
  const { fullTitle, html: letterHtml } = buildLetterhead(type, candidate, content, variantLabel)
  const safeFilename = `${fullTitle} - ${candidate.personal?.fullName || 'letter'}`.replace(/[^a-zA-Z0-9 ._-]/g, '').trim() || 'letter'
  await downloadLetterPdfFromHtml(safeFilename, letterHtml)
}

function downloadLetterPdfFromHtml(filename, innerHtml) {
  const container = document.createElement('div')
  container.style.position = 'fixed'
  container.style.left = '-10000px'
  container.style.top = '0'
  container.innerHTML = `<style>${LETTERHEAD_STYLES}</style><div id="letter-root">${innerHtml}</div>`
  document.body.appendChild(container)
  const el = container.querySelector('#letter-root')
  return html2pdf()
    .set({
      margin: [12, 12, 12, 12],
      filename: `${filename}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, logging: false },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      pagebreak: { mode: ['avoid-all', 'css', 'legacy'] },
    })
    .from(el)
    .save()
    .finally(() => container.remove())
}

export function employmentStatus(candidate) {
  if (candidate.exit?.lastWorkingDay) return 'exited'
  if (candidate.status === 'complete') return 'active'
  return 'onboarding'
}
