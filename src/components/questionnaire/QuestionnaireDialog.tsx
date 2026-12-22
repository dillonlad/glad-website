import { AlertTriangle, ArrowLeft, ArrowRight, Check, ShieldCheck, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { basketQuestionnaires, type BasketItem } from '../../lib/basket'
import {
  chooseWho,
  EMPTY_DRAFT,
  knownPeople,
  SECTION,
  STEP_FIELDS,
  stepsFor,
  toQuestionnaire,
  validateStep,
  type Draft,
  type DraftField,
  type Errors,
  type Questionnaire,
  type StepId,
} from '../../lib/questionnaire'
import './questionnaire.css'

// The consultation questions for a pharmacy medicine, one at a time, opened by "Add to basket"
// (App.tsx). Answers about the person carry over from the basket's earlier answers for the same
// person; answers about this medicine are always asked afresh.

export interface QuestionsRequest {
  item: BasketItem
  /** add: put it in the basket when done. answer: it's already there and only needs answers. */
  mode: 'add' | 'answer'
}

interface Props {
  request: QuestionsRequest | null
  onDone: (request: QuestionsRequest, answers: Questionnaire) => void
  onClose: () => void
}

interface Saved {
  draft: Draft
  step: number
  prefilled: Set<DraftField>
}

const YES_NO = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
]

export function QuestionnaireDialog({ request, onDone, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const formRef = useRef<HTMLFormElement>(null)
  // Half-finished answers per product, so closing by accident doesn't lose them.
  const saved = useRef(new Map<string, Saved>())
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT)
  const [step, setStep] = useState(0)
  const [prefilled, setPrefilled] = useState<Set<DraftField>>(new Set())
  const [errors, setErrors] = useState<Errors>({})
  const [people, setPeople] = useState(() => knownPeople([]))

  const item = request?.item
  useEffect(() => {
    if (!request) return
    const resume = saved.current.get(request.item.id)
    setDraft(resume?.draft ?? EMPTY_DRAFT)
    setStep(resume?.step ?? 0)
    setPrefilled(resume?.prefilled ?? new Set())
    setErrors({})
    setPeople(knownPeople(basketQuestionnaires()))
    if (!ref.current?.open) ref.current?.showModal()
  }, [request])

  const steps = useMemo(() => stepsFor(draft), [draft])
  const id: StepId = steps[Math.min(step, steps.length - 1)]
  const last = step >= steps.length - 1
  const self = draft.who === 'SELF'
  const first = draft.patient_name.trim().split(/\s+/)[0] || 'the patient'
  const product = item?.name ?? 'this medicine'
  // Question wording for the customer or the person they're buying for.
  const you = (selfText: string, otherText: string) => (self ? selfText : otherText)

  const set = <K extends DraftField>(field: K, value: Draft[K]) => {
    setDraft((d) => ({ ...d, [field]: value }))
    setPrefilled((p) => {
      if (!p.has(field)) return p
      const next = new Set(p)
      next.delete(field)
      return next
    })
    if (errors[field] || (field.startsWith('dob_') && errors.dob_day)) setErrors({})
  }

  const goTo = (next: number) => {
    setStep(next)
    setErrors({})
    requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('.qn-question')?.focus())
  }

  function close() {
    if (item) saved.current.set(item.id, { draft, step, prefilled })
    ref.current?.close()
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const found = validateStep(id, draft)
    setErrors(found)
    const bad = STEP_FIELDS[id].find((f) => found[f])
    if (bad) {
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>(`[name="${bad}"]`)?.focus())
      return
    }
    if (!last) return goTo(step + 1)
    if (!request) return
    saved.current.delete(request.item.id)
    ref.current?.close()
    onDone(request, toQuestionnaire(draft))
  }

  const errorId = (field: DraftField) => `qn-${field}-error`
  const err = (field: DraftField) =>
    errors[field] ? (
      <p id={errorId(field)} className="ask-error">
        {errors[field]}
      </p>
    ) : null
  const describedBy = (...ids: (string | false | undefined)[]) => ids.filter(Boolean).join(' ') || undefined

  /** The question itself: the step's one heading, focused when the step changes. */
  const question = (text: string, hint?: ReactNode) => (
    <>
      <h2 id="qn-question" className="qn-question" tabIndex={-1}>
        {text}
      </h2>
      {hint && (
        <p id="qn-hint" className="ask-hint qn-hint">
          {hint}
        </p>
      )}
    </>
  )

  const radios = (field: DraftField, options: { value: string; label: string }[], hint = false) => (
    <div
      className="su-radios qn-options"
      role="radiogroup"
      aria-labelledby="qn-question"
      aria-describedby={describedBy(hint && 'qn-hint', errors[field] && errorId(field))}
      aria-invalid={!!errors[field]}
    >
      {options.map((o) => (
        <label key={o.value} className={`su-radio ${draft[field] === o.value ? 'is-checked' : ''}`}>
          <input
            type="radio"
            name={field}
            value={o.value}
            checked={draft[field] === o.value}
            onChange={() => set(field, o.value as Draft[typeof field])}
          />
          <span className="su-radio-label">{o.label}</span>
        </label>
      ))}
      {err(field)}
    </div>
  )

  const details = (field: DraftField, label: string, hint?: string) => (
    <div className="ask-field qn-details">
      <label htmlFor={`qn-${field}`}>{label}</label>
      {hint && (
        <p id={`qn-${field}-hint`} className="ask-hint">
          {hint}
        </p>
      )}
      <textarea
        id={`qn-${field}`}
        name={field}
        rows={3}
        maxLength={2000}
        value={draft[field] as string}
        onChange={(e) => set(field, e.target.value)}
        aria-invalid={!!errors[field]}
        aria-describedby={describedBy(hint && `qn-${field}-hint`, errors[field] && errorId(field))}
      />
      {err(field)}
    </div>
  )

  const text = (field: DraftField, label: string, opts: { hint?: string; autoComplete?: string } = {}) => (
    <div className="ask-field">
      <label htmlFor={`qn-${field}`}>{label}</label>
      {opts.hint && (
        <p id={`qn-${field}-hint`} className="ask-hint">
          {opts.hint}
        </p>
      )}
      <input
        id={`qn-${field}`}
        name={field}
        type="text"
        maxLength={100}
        autoComplete={opts.autoComplete ?? 'off'}
        value={draft[field] as string}
        onChange={(e) => set(field, e.target.value)}
        aria-invalid={!!errors[field]}
        aria-describedby={describedBy(opts.hint && `qn-${field}-hint`, errors[field] && errorId(field))}
      />
      {err(field)}
    </div>
  )

  /** A yes/no question whose "yes" needs details. */
  const yesNoStep = (field: DraftField, detailsField: DraftField, q: string, hint: ReactNode, detailsLabel: string, detailsHint?: string) => (
    <>
      {question(q, hint)}
      {radios(field, YES_NO, !!hint)}
      {draft[field] === 'yes' && details(detailsField, detailsLabel, detailsHint)}
    </>
  )

  function body(): ReactNode {
    switch (id) {
      case 'who': {
        const options = [
          { value: 'SELF', label: 'Me' },
          ...people.others.map((p, i) => ({ value: `PERSON:${i}`, label: `${p.name}${p.relationship ? `, my ${p.relationship.toLowerCase()}` : ''}` })),
          { value: 'NEW', label: 'Someone else' },
        ]
        return (
          <>
            <p className="qn-intro">
              {product} is a pharmacy medicine, so our pharmacist checks a few things before it’s sent. It takes about
              two minutes, and your answers go to our pharmacist.
            </p>
            {question('Who is this medicine for?')}
            <div
              className="su-radios qn-options"
              role="radiogroup"
              aria-labelledby="qn-question"
              aria-describedby={errors.who ? errorId('who') : undefined}
              aria-invalid={!!errors.who}
            >
              {options.map((o) => (
                <label key={o.value} className={`su-radio ${draft.who === o.value ? 'is-checked' : ''}`}>
                  <input
                    type="radio"
                    name="who"
                    value={o.value}
                    checked={draft.who === o.value}
                    onChange={() => {
                      const next = chooseWho(draft, o.value, people)
                      setDraft(next.draft)
                      setPrefilled(next.prefilled)
                      setErrors({})
                    }}
                  />
                  <span className="su-radio-label">{o.label}</span>
                </label>
              ))}
              {err('who')}
            </div>
            {draft.who === 'NEW' && (
              <div className="qn-details qn-pair">
                {text('patient_name', 'Their full name')}
                {text('patient_relationship', 'Their relationship to you', { hint: 'For example, son, mother or partner' })}
              </div>
            )}
          </>
        )
      }
      case 'dob':
        return (
          <>
            {question(you('What is your date of birth?', `What is ${first}’s date of birth?`), 'For example, 27 3 1958')}
            <div
              className="qn-dob"
              role="group"
              aria-labelledby="qn-question"
              aria-describedby={describedBy('qn-hint', errors.dob_day && errorId('dob_day'))}
            >
              {(
                [
                  ['dob_day', 'Day', 2, 'bday-day'],
                  ['dob_month', 'Month', 2, 'bday-month'],
                  ['dob_year', 'Year', 4, 'bday-year'],
                ] as const
              ).map(([field, label, size, auto]) => (
                <div key={field} className={`ask-field qn-dob-${size === 4 ? 'year' : 'part'}`}>
                  <label htmlFor={`qn-${field}`}>{label}</label>
                  <input
                    id={`qn-${field}`}
                    name={field}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={size}
                    autoComplete={self ? auto : 'off'}
                    value={draft[field]}
                    onChange={(e) => set(field, e.target.value.replace(/\D/g, ''))}
                    aria-invalid={!!errors.dob_day}
                  />
                </div>
              ))}
            </div>
            {err('dob_day')}
          </>
        )
      case 'sex':
        return (
          <>
            {question(
              you('What is your biological sex?', `What is ${first}’s biological sex?`),
              'Some medicines affect men and women differently.',
            )}
            {radios(
              'sex',
              [
                { value: 'FEMALE', label: 'Female' },
                { value: 'MALE', label: 'Male' },
                { value: 'PREFER_NOT_TO_SAY', label: 'Prefer not to say' },
              ],
              true,
            )}
          </>
        )
      case 'pregnancy':
        return (
          <>
            {question(you('Are you pregnant, trying to get pregnant or breastfeeding?', `Is ${first} pregnant, trying to get pregnant or breastfeeding?`))}
            {radios('pregnancy', [
              { value: 'YES', label: 'Yes' },
              { value: 'NO', label: 'No' },
              { value: 'NOT_APPLICABLE', label: 'Not applicable' },
            ])}
            {draft.pregnancy === 'YES' && details('pregnancy_details', 'Tell us more', 'For example, how many weeks pregnant, or if you’re breastfeeding')}
          </>
        )
      case 'symptoms':
        return (
          <>
            {question(
              you(`Why do you need ${product}?`, `Why does ${first} need ${product}?`),
              'Tell us the symptoms or condition you’d like it for, in your own words.',
            )}
            <div className="ask-field">
              <textarea
                id="qn-symptoms"
                name="symptoms"
                rows={4}
                maxLength={2000}
                value={draft.symptoms}
                onChange={(e) => set('symptoms', e.target.value)}
                aria-labelledby="qn-question"
                aria-describedby={describedBy('qn-hint', errors.symptoms && errorId('symptoms'))}
                aria-invalid={!!errors.symptoms}
              />
              {err('symptoms')}
            </div>
          </>
        )
      case 'duration':
        return (
          <>
            {question('How long have the symptoms been there?')}
            {radios('symptom_duration', [
              { value: 'UNDER_24_HOURS', label: 'Less than 24 hours' },
              { value: '1_TO_3_DAYS', label: '1 to 3 days' },
              { value: '4_TO_7_DAYS', label: '4 to 7 days' },
              { value: 'OVER_1_WEEK', label: 'More than a week' },
            ])}
          </>
        )
      case 'used_before':
        return (
          <>
            {question(you(`Have you used ${product} before?`, `Has ${first} used ${product} before?`))}
            {radios('used_before', [
              { value: 'YES_WORKED', label: 'Yes, it worked well with no side effects' },
              { value: 'YES_PROBLEMS', label: 'Yes, but it caused side effects or didn’t work' },
              { value: 'NO', label: 'No, this is the first time' },
            ])}
            {draft.used_before === 'YES_PROBLEMS' && details('used_before_details', 'What happened?')}
          </>
        )
      case 'other_treatments':
        return yesNoStep(
          'tried_other_treatments',
          'other_treatments_details',
          you('Have you already tried anything else for this?', `Has ${first} already tried anything else for this?`),
          null,
          'What was tried, and did it help?',
        )
      case 'other_medicines':
        return yesNoStep(
          'takes_other_medicines',
          'other_medicines_details',
          you('Are you taking any other medicines?', `Is ${first} taking any other medicines?`),
          'Include prescription medicines, ones you’ve bought, herbal remedies and supplements.',
          'Which medicines, and how much?',
          'For example, ramipril 5mg once a day',
        )
      case 'conditions':
        return yesNoStep(
          'has_medical_conditions',
          'medical_conditions_details',
          you('Do you have any medical conditions?', `Does ${first} have any medical conditions?`),
          'For example, high blood pressure, heart, liver or kidney problems, asthma or diabetes.',
          'Which conditions?',
        )
      case 'allergies':
        return yesNoStep(
          'has_allergies',
          'allergies_details',
          you('Are you allergic to any medicines or ingredients?', `Is ${first} allergic to any medicines or ingredients?`),
          null,
          'What are the allergies?',
        )
      case 'red_flags':
        return (
          <>
            {question(you('Have you had any of these symptoms?', `Has ${first} had any of these symptoms?`))}
            <ul className="qn-flags" id="qn-hint">
              <li>severe pain</li>
              <li>weight loss you can’t explain</li>
              <li>difficulty breathing</li>
              <li>a high temperature</li>
              <li>bleeding</li>
            </ul>
            {radios('has_red_flags', YES_NO, true)}
            {draft.has_red_flags === 'yes' && (
              <>
                {details('red_flags_details', 'Describe the symptoms')}
                <aside className="svc-alert qn-alert" aria-labelledby="qn-alert-title">
                  <p id="qn-alert-title" className="svc-alert-title">
                    <AlertTriangle aria-hidden="true" size={20} />
                    Our pharmacist needs to review this
                  </p>
                  <p>
                    We’ll check these answers before we send anything, and may contact you. If the symptoms are severe
                    or getting worse, don’t wait for us: call NHS 111, or 999 in an emergency.
                  </p>
                </aside>
              </>
            )}
          </>
        )
      case 'declaration': {
        const checks: [DraftField, string][] = [
          ['declared_accurate', 'The answers are accurate and complete, to the best of my knowledge.'],
          ['declared_pharmacist_review', 'A pharmacist will review these answers before the medicine is supplied, and may contact me for more details.'],
          ['declared_read_leaflet', 'I’ll read the patient information leaflet that comes with the medicine before it’s used.'],
        ]
        return (
          <>
            {question('Please confirm')}
            <div className="qn-checks" role="group" aria-labelledby="qn-question">
              {checks.map(([field, label]) => (
                <div key={field}>
                  <label className={`su-check qn-check ${draft[field] ? 'is-checked' : ''}`}>
                    <input
                      type="checkbox"
                      name={field}
                      checked={draft[field] as boolean}
                      onChange={(e) => set(field, e.target.checked as Draft[typeof field])}
                      aria-invalid={!!errors[field]}
                      aria-describedby={errors[field] ? errorId(field) : undefined}
                    />
                    <span>{label}</span>
                  </label>
                  {err(field)}
                </div>
              ))}
            </div>
          </>
        )
      }
    }
  }

  const fromBefore = STEP_FIELDS[id].some((f) => prefilled.has(f))
  const progress = ((step + 1) / steps.length) * 100

  return (
    <dialog
      ref={ref}
      className="shop-dialog ask-dialog qn-dialog"
      aria-labelledby="qn-question"
      aria-describedby="qn-product"
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      {item && (
        <form ref={formRef} className="ask-form qn-form" noValidate onSubmit={onSubmit}>
          <header className="qn-head">
            <p id="qn-product" className="qn-product">
              <ShieldCheck aria-hidden="true" size={18} strokeWidth={2.25} />
              <span>
                <span className="visually-hidden">Questions for </span>
                {product}
              </span>
            </p>
            <button type="button" className="qn-close" onClick={close} aria-label="Close. Your answers are kept for now">
              <X aria-hidden="true" size={22} />
            </button>
          </header>

          <div className="qn-progress">
            <div className="qn-track" aria-hidden="true">
              <span style={{ width: `${progress}%` }} />
            </div>
            <p className="su-step-title">
              Question {step + 1} of {steps.length}: <strong>{SECTION[id]}</strong>
            </p>
          </div>

          <div key={id} className="qn-step">
            {fromBefore && (
              <p className="qn-prefilled">
                <Check aria-hidden="true" size={18} strokeWidth={2.5} />
                Filled in from {self ? 'your' : `${first}’s`} last answers. Check it’s still right.
              </p>
            )}
            {body()}
          </div>

          <div className="ask-actions qn-actions">
            {step > 0 && (
              <button type="button" className="btn ask-cancel qn-back" onClick={() => goTo(step - 1)}>
                <ArrowLeft aria-hidden="true" size={18} />
                Back
              </button>
            )}
            <button type="submit" className="btn btn-navy qn-next">
              {last ? (request?.mode === 'answer' ? 'Save answers' : 'Add to basket') : 'Continue'}
              {!last && <ArrowRight aria-hidden="true" size={18} />}
            </button>
          </div>
        </form>
      )}
    </dialog>
  )
}
