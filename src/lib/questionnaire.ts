// The Patient Medicine Consultation Questionnaire, asked before a pharmacy medicine (P medicine)
// goes in the basket. Answers travel with the basket line and are sent with the order, where the
// API (QuestionnaireIn in glad-pharmacy-chatbot/routers/website/checkout) checks every rule again.

/** What the API stores in order_items_questionnaire. */
export interface Questionnaire {
  for_whom: 'SELF' | 'SOMEONE_ELSE'
  patient_name: string | null
  patient_relationship: string | null
  date_of_birth: string // YYYY-MM-DD
  sex: 'MALE' | 'FEMALE' | 'PREFER_NOT_TO_SAY'
  pregnancy: 'YES' | 'NO' | 'NOT_APPLICABLE'
  pregnancy_details: string | null
  symptoms: string
  symptom_duration: 'UNDER_24_HOURS' | '1_TO_3_DAYS' | '4_TO_7_DAYS' | 'OVER_1_WEEK'
  used_before: 'YES_WORKED' | 'YES_PROBLEMS' | 'NO'
  used_before_details: string | null
  tried_other_treatments: boolean
  other_treatments_details: string | null
  takes_other_medicines: boolean
  other_medicines_details: string | null
  has_medical_conditions: boolean
  medical_conditions_details: string | null
  has_allergies: boolean
  allergies_details: string | null
  has_red_flags: boolean
  red_flags_details: string | null
  declared_accurate: true
  declared_pharmacist_review: true
  declared_read_leaflet: true
}

/** The form while it's being filled in: every answer as the controls hold it. */
export interface Draft {
  /** 'SELF', 'NEW' (someone else, not seen before) or 'PERSON:<n>', one of knownPeople(). */
  who: string
  patient_name: string
  patient_relationship: string
  dob_day: string
  dob_month: string
  dob_year: string
  sex: string
  pregnancy: string
  pregnancy_details: string
  symptoms: string
  symptom_duration: string
  used_before: string
  used_before_details: string
  tried_other_treatments: string // 'yes' | 'no' | ''
  other_treatments_details: string
  takes_other_medicines: string
  other_medicines_details: string
  has_medical_conditions: string
  medical_conditions_details: string
  has_allergies: string
  allergies_details: string
  has_red_flags: string
  red_flags_details: string
  declared_accurate: boolean
  declared_pharmacist_review: boolean
  declared_read_leaflet: boolean
}

export type DraftField = keyof Draft

export const EMPTY_DRAFT: Draft = {
  who: '',
  patient_name: '',
  patient_relationship: '',
  dob_day: '',
  dob_month: '',
  dob_year: '',
  sex: '',
  pregnancy: '',
  pregnancy_details: '',
  symptoms: '',
  symptom_duration: '',
  used_before: '',
  used_before_details: '',
  tried_other_treatments: '',
  other_treatments_details: '',
  takes_other_medicines: '',
  other_medicines_details: '',
  has_medical_conditions: '',
  medical_conditions_details: '',
  has_allergies: '',
  allergies_details: '',
  has_red_flags: '',
  red_flags_details: '',
  declared_accurate: false,
  declared_pharmacist_review: false,
  declared_read_leaflet: false,
}

/**
 * Answers about the person rather than this medicine, so they carry over to the next pharmacy
 * medicine for the same person. Symptoms, past use, other treatments, red flags and the
 * declaration are always asked afresh.
 */
const PERSON_FIELDS = [
  'patient_name',
  'patient_relationship',
  'dob_day',
  'dob_month',
  'dob_year',
  'sex',
  'pregnancy',
  'pregnancy_details',
  'takes_other_medicines',
  'other_medicines_details',
  'has_medical_conditions',
  'medical_conditions_details',
  'has_allergies',
  'allergies_details',
] as const satisfies readonly DraftField[]

export interface KnownPerson {
  /** null for the customer themselves. */
  name: string | null
  relationship: string | null
  answers: Questionnaire
}

/**
 * Everyone the basket already has answers for, latest answers per person: the customer (if any
 * medicine is for them) first, then other people by name. Answers for someone else never
 * prefill the customer's own, and the other way round.
 */
export function knownPeople(previous: Questionnaire[]): { self: KnownPerson | null; others: KnownPerson[] } {
  let self: KnownPerson | null = null
  const others = new Map<string, KnownPerson>()
  for (const q of previous) {
    if (q.for_whom === 'SELF') self = { name: null, relationship: null, answers: q }
    else if (q.patient_name) {
      const key = q.patient_name.trim().toLowerCase()
      others.delete(key) // re-insert so the latest answers win and keep their place last
      others.set(key, { name: q.patient_name, relationship: q.patient_relationship, answers: q })
    }
  }
  return { self, others: [...others.values()] }
}

const yesNo = (b: boolean) => (b ? 'yes' : 'no')

/** The person-level answers from a previous questionnaire, as draft values. */
function personDraft(q: Questionnaire): Pick<Draft, (typeof PERSON_FIELDS)[number]> {
  const [y, m, d] = q.date_of_birth.split('-')
  return {
    patient_name: q.patient_name ?? '',
    patient_relationship: q.patient_relationship ?? '',
    dob_day: String(Number(d)),
    dob_month: String(Number(m)),
    dob_year: y,
    sex: q.sex,
    pregnancy: q.pregnancy,
    pregnancy_details: q.pregnancy_details ?? '',
    takes_other_medicines: yesNo(q.takes_other_medicines),
    other_medicines_details: q.other_medicines_details ?? '',
    has_medical_conditions: yesNo(q.has_medical_conditions),
    medical_conditions_details: q.medical_conditions_details ?? '',
    has_allergies: yesNo(q.has_allergies),
    allergies_details: q.allergies_details ?? '',
  }
}

/**
 * The draft after answering "who is this for?". The person's answers are filled in from their
 * last questionnaire when there is one, or cleared when there isn't, so nothing carries over
 * from a different person. Answers about this medicine are kept. `prefilled` lists what was filled in.
 */
export function chooseWho(
  draft: Draft,
  who: string,
  people: ReturnType<typeof knownPeople>,
): { draft: Draft; prefilled: Set<DraftField> } {
  const source = who === 'SELF' ? people.self : who.startsWith('PERSON:') ? people.others[Number(who.slice(7))] : null
  const blank = Object.fromEntries(PERSON_FIELDS.map((f) => [f, ''])) as Pick<Draft, (typeof PERSON_FIELDS)[number]>
  const person = source ? personDraft(source.answers) : blank
  const prefilled = new Set<DraftField>(
    source ? PERSON_FIELDS.filter((f) => f !== 'patient_name' && f !== 'patient_relationship') : [],
  )
  return { draft: { ...draft, ...person, who }, prefilled }
}

export type StepId =
  | 'who'
  | 'dob'
  | 'sex'
  | 'pregnancy'
  | 'symptoms'
  | 'duration'
  | 'used_before'
  | 'other_treatments'
  | 'other_medicines'
  | 'conditions'
  | 'allergies'
  | 'red_flags'
  | 'declaration'

export const SECTION: Record<StepId, string> = {
  who: 'About the patient',
  dob: 'About the patient',
  sex: 'About the patient',
  pregnancy: 'About the patient',
  symptoms: 'Symptoms',
  duration: 'Symptoms',
  used_before: 'Symptoms',
  other_treatments: 'Symptoms',
  other_medicines: 'Safety checks',
  conditions: 'Safety checks',
  allergies: 'Safety checks',
  red_flags: 'Safety checks',
  declaration: 'Declaration',
}

/** The questions in order. Pregnancy isn't asked when the patient is male (it's recorded as not applicable). */
export function stepsFor(draft: Draft): StepId[] {
  const all: StepId[] = [
    'who',
    'dob',
    'sex',
    'pregnancy',
    'symptoms',
    'duration',
    'used_before',
    'other_treatments',
    'other_medicines',
    'conditions',
    'allergies',
    'red_flags',
    'declaration',
  ]
  return draft.sex === 'MALE' ? all.filter((s) => s !== 'pregnancy') : all
}

/** The fields a step shows, for the "filled in from before" note and focusing errors. */
export const STEP_FIELDS: Record<StepId, DraftField[]> = {
  who: ['who', 'patient_name', 'patient_relationship'],
  dob: ['dob_day', 'dob_month', 'dob_year'],
  sex: ['sex'],
  pregnancy: ['pregnancy', 'pregnancy_details'],
  symptoms: ['symptoms'],
  duration: ['symptom_duration'],
  used_before: ['used_before', 'used_before_details'],
  other_treatments: ['tried_other_treatments', 'other_treatments_details'],
  other_medicines: ['takes_other_medicines', 'other_medicines_details'],
  conditions: ['has_medical_conditions', 'medical_conditions_details'],
  allergies: ['has_allergies', 'allergies_details'],
  red_flags: ['has_red_flags', 'red_flags_details'],
  declaration: ['declared_accurate', 'declared_pharmacist_review', 'declared_read_leaflet'],
}

export type Errors = Partial<Record<DraftField, string>>

const t = (s: string) => s.trim()

/** The date of birth as YYYY-MM-DD, or null if it isn't a real date. */
function birthDate(d: Draft): string | null {
  const day = Number(d.dob_day)
  const month = Number(d.dob_month)
  const year = Number(d.dob_year)
  if (!/^\d{1,2}$/.test(t(d.dob_day)) || !/^\d{1,2}$/.test(t(d.dob_month)) || !/^\d{4}$/.test(t(d.dob_year))) return null
  const date = new Date(Date.UTC(year, month - 1, day))
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

/** What's missing or wrong on one step. `subject` is "you" or the patient's first name. */
export function validateStep(step: StepId, d: Draft): Errors {
  const e: Errors = {}
  const needDetails = (answer: DraftField, details: DraftField, message: string) => {
    if (!d[answer]) e[answer] = 'Choose an answer.'
    else if (d[answer] === 'yes' && !t(d[details] as string)) e[details] = message
  }
  switch (step) {
    case 'who':
      if (!d.who) e.who = 'Choose who the medicine is for.'
      else if (d.who !== 'SELF') {
        if (!t(d.patient_name)) e.patient_name = 'Enter their full name.'
        if (!t(d.patient_relationship)) e.patient_relationship = 'Enter how they’re related to you.'
      }
      break
    case 'dob': {
      const iso = birthDate(d)
      if (!t(d.dob_day) && !t(d.dob_month) && !t(d.dob_year)) e.dob_day = 'Enter the date of birth.'
      else if (!iso) e.dob_day = 'Enter a real date, for example 27 3 1958.'
      else {
        const born = new Date(`${iso}T00:00:00Z`)
        const now = new Date()
        if (born > now) e.dob_day = 'The date of birth can’t be in the future.'
        else if (born.getUTCFullYear() < now.getFullYear() - 120) e.dob_day = 'Check the year of birth.'
      }
      break
    }
    case 'sex':
      if (!d.sex) e.sex = 'Choose an answer.'
      break
    case 'pregnancy':
      if (!d.pregnancy) e.pregnancy = 'Choose an answer.'
      else if (d.pregnancy === 'YES' && !t(d.pregnancy_details)) e.pregnancy_details = 'Tell us a little more.'
      break
    case 'symptoms':
      if (!t(d.symptoms)) e.symptoms = 'Describe the symptoms or condition.'
      break
    case 'duration':
      if (!d.symptom_duration) e.symptom_duration = 'Choose how long.'
      break
    case 'used_before':
      if (!d.used_before) e.used_before = 'Choose an answer.'
      else if (d.used_before === 'YES_PROBLEMS' && !t(d.used_before_details))
        e.used_before_details = 'Tell us about the side effects, or how it didn’t work.'
      break
    case 'other_treatments':
      needDetails('tried_other_treatments', 'other_treatments_details', 'Tell us what was tried, and whether it helped.')
      break
    case 'other_medicines':
      needDetails('takes_other_medicines', 'other_medicines_details', 'List the medicines and their doses.')
      break
    case 'conditions':
      needDetails('has_medical_conditions', 'medical_conditions_details', 'Tell us which conditions.')
      break
    case 'allergies':
      needDetails('has_allergies', 'allergies_details', 'Tell us what the allergies are.')
      break
    case 'red_flags':
      needDetails('has_red_flags', 'red_flags_details', 'Describe the symptoms.')
      break
    case 'declaration':
      if (!d.declared_accurate) e.declared_accurate = 'Tick to confirm.'
      if (!d.declared_pharmacist_review) e.declared_pharmacist_review = 'Tick to confirm.'
      if (!d.declared_read_leaflet) e.declared_read_leaflet = 'Tick to confirm.'
      break
  }
  return e
}

/** The finished answers in the API's shape. Call once every step validates. */
export function toQuestionnaire(d: Draft): Questionnaire {
  const opt = (s: string) => t(s) || null
  const yes = (s: string) => s === 'yes'
  const self = d.who === 'SELF'
  const pregnancy = (d.sex === 'MALE' ? 'NOT_APPLICABLE' : d.pregnancy) as Questionnaire['pregnancy']
  return {
    for_whom: self ? 'SELF' : 'SOMEONE_ELSE',
    patient_name: self ? null : t(d.patient_name),
    patient_relationship: self ? null : t(d.patient_relationship),
    date_of_birth: birthDate(d)!,
    sex: d.sex as Questionnaire['sex'],
    pregnancy,
    pregnancy_details: pregnancy === 'YES' ? opt(d.pregnancy_details) : null,
    symptoms: t(d.symptoms),
    symptom_duration: d.symptom_duration as Questionnaire['symptom_duration'],
    used_before: d.used_before as Questionnaire['used_before'],
    used_before_details: d.used_before === 'YES_PROBLEMS' ? opt(d.used_before_details) : null,
    tried_other_treatments: yes(d.tried_other_treatments),
    other_treatments_details: yes(d.tried_other_treatments) ? opt(d.other_treatments_details) : null,
    takes_other_medicines: yes(d.takes_other_medicines),
    other_medicines_details: yes(d.takes_other_medicines) ? opt(d.other_medicines_details) : null,
    has_medical_conditions: yes(d.has_medical_conditions),
    medical_conditions_details: yes(d.has_medical_conditions) ? opt(d.medical_conditions_details) : null,
    has_allergies: yes(d.has_allergies),
    allergies_details: yes(d.has_allergies) ? opt(d.allergies_details) : null,
    has_red_flags: yes(d.has_red_flags),
    red_flags_details: yes(d.has_red_flags) ? opt(d.red_flags_details) : null,
    declared_accurate: true,
    declared_pharmacist_review: true,
    declared_read_leaflet: true,
  }
}

/** A questionnaire read back from storage still has the shape the API needs. */
export function isQuestionnaire(x: unknown): x is Questionnaire {
  const q = x as Questionnaire
  return (
    !!q &&
    (q.for_whom === 'SELF' || q.for_whom === 'SOMEONE_ELSE') &&
    typeof q.date_of_birth === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(q.date_of_birth) &&
    typeof q.symptoms === 'string' &&
    q.declared_accurate === true &&
    q.declared_pharmacist_review === true &&
    q.declared_read_leaflet === true
  )
}
