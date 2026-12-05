// Service pages content. Facts paraphrased from nhs.uk (checked 4 December 2026) and the
// existing gladpharmacy.co.uk service pages. Each service lists its NHS sources so the
// pages can be re-checked when guidance changes (flu/COVID eligibility changes every season).

import { links } from './site'

export type ServiceTag = 'Free' | 'Seasonal' | 'Private'

export interface Source {
  label: string
  url: string
}

export type Block =
  | { kind: 'text'; heading: string; paras: string[] }
  | { kind: 'list'; heading: string; intro?: string; items: string[]; after?: string }
  | { kind: 'steps'; heading: string; items: { title: string; text: string }[] }
  | { kind: 'table'; heading: string; intro?: string; head: [string, string]; rows: [string, string][]; after?: string }
  | { kind: 'alert'; heading: string; items: { when: string; action: string }[] }

export interface Service {
  slug: string
  name: string
  /** One line for lists and the home page. */
  short: string
  tag: ServiceTag
  /** Opening paragraph under the page title. */
  lede: string
  facts: { cost: string; who: string; how: string }
  /** External booking, where the booking site offers this service. */
  booking?: { label: string; note?: string }
  /** Online sign-up form on this site (opens the sign-up dialog) instead of external booking. */
  signup?: { label: string }
  /** What to do when there is no online booking. */
  access: string
  blocks: Block[]
  sources: Source[]
}

const BOOKING_URL = links.booking
export { BOOKING_URL }

export const services: Service[] = [
  {
    slug: 'pharmacy-first',
    name: 'Pharmacy First',
    short: 'Treatment for seven common conditions without a GP appointment.',
    tag: 'Free',
    lede:
      'For seven common conditions, you can see one of our pharmacists instead of waiting for a GP appointment. We can assess you and, where it’s right for you, supply NHS treatment, including some prescription-only medicines such as antibiotics.',
    facts: {
      cost: 'Free NHS consultation',
      who: 'Seven conditions, each with its own age range',
      how: 'Walk in, call, or book online',
    },
    booking: { label: 'Book a Pharmacy First consultation', note: 'Choose the condition on our booking site.' },
    access: 'Walk in to either branch during opening hours, or call ahead so we can tell you when a pharmacist is free.',
    blocks: [
      {
        kind: 'table',
        heading: 'Conditions we can treat',
        intro: 'Each condition has an age range set by the NHS.',
        head: ['Condition', 'Who can be treated'],
        rows: [
          ['Impetigo', 'Aged 1 and over'],
          ['Infected insect bites', 'Aged 1 and over'],
          ['Earache (ear infection)', 'Aged 1 to 17'],
          ['Sore throat', 'Aged 5 and over'],
          ['Sinusitis', 'Aged 12 and over'],
          ['Urinary tract infection (UTI)', 'Women aged 16 to 64'],
          ['Shingles', 'Aged 18 and over'],
        ],
        after:
          'Outside these age ranges we can still give you self-care advice, but you may need to see your GP for treatment.',
      },
      {
        kind: 'steps',
        heading: 'What happens',
        items: [
          { title: 'Tell us your symptoms', text: 'A pharmacist asks about your symptoms and medical history, usually in our private consultation room.' },
          { title: 'Get advice or treatment', text: 'If it’s right for you, we supply treatment there and then. If not, we explain why and what to do next.' },
          { title: 'Your GP is told', text: 'We let your GP surgery know, so your medical record stays up to date.' },
        ],
      },
      {
        kind: 'text',
        heading: 'If we can’t treat you',
        paras: [
          'Sometimes symptoms need a GP or another service. We’ll refer you on and tell you where to go, so you don’t have to start again.',
          'The consultation is free on the NHS. If we supply a medicine, ask us whether a prescription charge applies to you.',
        ],
      },
      {
        kind: 'alert',
        heading: 'Get urgent help instead',
        items: [{ when: 'If you feel very unwell or your symptoms are getting worse quickly', action: 'Call NHS 111, or 999 in an emergency.' }],
      },
    ],
    sources: [{ label: 'NHS: How pharmacies can help', url: 'https://www.nhs.uk/nhs-services/pharmacies/how-pharmacies-can-help/' }],
  },
  {
    slug: 'blood-pressure-check',
    name: 'Blood pressure check',
    short: 'A quick, free check in store for adults aged 40 and over.',
    tag: 'Free',
    lede:
      'High blood pressure rarely causes symptoms, so the only way to know is to have it checked. We can check yours in a few minutes, explain the result and tell you what to do next.',
    facts: {
      cost: 'Free on the NHS if you’re eligible',
      who: 'Adults aged 40 and over in England',
      how: 'Book online or ask in store',
    },
    booking: { label: 'Book a blood pressure check' },
    access: 'Ask at the counter in either branch, or call to arrange a time.',
    blocks: [
      {
        kind: 'list',
        heading: 'Who can get a free check',
        intro: 'You can get a free NHS check if all of these apply:',
        items: [
          'You’re aged 40 or over',
          'You live in England',
          'You haven’t been diagnosed with high blood pressure',
          'You haven’t had your blood pressure checked in the last 5 years',
        ],
        after: 'Some people under 40 who are at higher risk can also have a free check. Just ask.',
      },
      {
        kind: 'list',
        heading: 'You’re more likely to have high blood pressure if you',
        items: [
          'Are over 40',
          'Have a family history of heart disease or stroke',
          'Are overweight',
          'Smoke or drink alcohol regularly',
          'Have diabetes',
          'Have a stressful or inactive lifestyle',
        ],
      },
      {
        kind: 'steps',
        heading: 'What happens',
        items: [
          { title: 'A cuff on your arm', text: 'We put an inflatable cuff around your upper arm. It squeezes for a moment while it takes the reading.' },
          { title: 'We explain the result', text: 'You get your reading straight away, with advice on keeping your blood pressure healthy.' },
          { title: 'Next steps if needed', text: 'We may lend you a monitor to use at home, or advise you to see your GP. If you’re registered with a GP, the result is added to your record.' },
        ],
      },
      {
        kind: 'table',
        heading: 'What the numbers mean',
        intro: 'Blood pressure is written as two numbers, such as 120/80. The NHS usually counts it as high when it’s:',
        head: ['Where it’s measured', 'High blood pressure'],
        rows: [
          ['By a pharmacist, nurse or doctor', '140/90 or higher'],
          ['At home with your own monitor', '135/85 or higher'],
        ],
      },
      {
        kind: 'alert',
        heading: 'Get urgent help instead',
        items: [
          { when: 'You often have headaches or blurred vision, or chest pain that comes and goes', action: 'Call NHS 111 or use 111 online.' },
          {
            when: 'Sudden chest pain that won’t go away, pain spreading to your arm, neck, jaw, stomach or back, or chest pain with sweating, feeling sick, light-headedness or shortness of breath',
            action: 'Call 999. Do not drive yourself to A&E.',
          },
        ],
      },
    ],
    sources: [
      { label: 'NHS: High blood pressure', url: 'https://www.nhs.uk/conditions/high-blood-pressure/' },
      {
        label: 'NHS: Free blood pressure checks at pharmacies',
        url: 'https://www.nhs.uk/nhs-services/prescriptions-and-pharmacies/find-a-pharmacy-that-offers-free-blood-pressure-checks/',
      },
    ],
  },
  {
    slug: 'flu-vaccination',
    name: 'Flu vaccination',
    short: 'Free NHS flu jabs for eligible adults, plus a private vaccine for everyone else.',
    tag: 'Seasonal',
    lede:
      'Flu can be serious, especially for older people and anyone with a long-term condition. The vaccine is the best protection, and it’s free on the NHS for many adults. If you don’t qualify, you can pay for a private flu vaccine with us.',
    facts: {
      cost: 'Free if eligible; private vaccine available',
      who: 'Adults 65+, pregnant women, carers and people with some health conditions',
      how: 'Book online or ask in store',
    },
    booking: { label: 'Book a flu vaccination', note: 'Choose the NHS or private flu vaccine on our booking site.' },
    access: 'Ask at either branch or call us to arrange your vaccination.',
    blocks: [
      {
        kind: 'list',
        heading: 'Who can get a free NHS flu vaccine (2026 to 2027)',
        items: [
          'Adults aged 65 or over, including anyone turning 65 by 31 March 2027',
          'Adults aged 18 to 64 with certain long-term conditions, such as a heart, lung, kidney, liver or neurological condition, diabetes, a learning disability, a weakened immune system or a BMI of 40 or above',
          'Pregnant women, at any stage of pregnancy',
          'People living in a care home',
          'Main carers, or anyone getting Carer’s Allowance',
          'People who live with someone who has a weakened immune system',
          'People aged 16 or over who are sleeping rough or living in a hostel or night shelter',
        ],
        after: 'Frontline health and social care workers are usually vaccinated through their employer.',
      },
      {
        kind: 'text',
        heading: 'When to have it',
        paras: [
          'The flu vaccine is given each autumn and winter. The last day to have the NHS vaccine this season is 31 March 2027, but it’s best to have it early, before flu starts spreading.',
          'You can have your flu and COVID-19 vaccines at the same appointment.',
        ],
      },
      {
        kind: 'list',
        heading: 'Before your vaccination',
        items: [
          'Tell us if you’ve ever had a serious allergic reaction (anaphylaxis) to a vaccine or any of its ingredients',
          'If you have a high temperature, wait until you feel better before having the vaccine',
        ],
      },
    ],
    sources: [{ label: 'NHS: Flu vaccine', url: 'https://www.nhs.uk/vaccinations/flu-vaccine/' }],
  },
  {
    slug: 'covid-19-vaccination',
    name: 'COVID-19 vaccination',
    short: 'NHS winter COVID-19 vaccines for people at highest risk.',
    tag: 'Seasonal',
    lede:
      'The NHS offers a COVID-19 vaccine each winter to the people most at risk of becoming seriously ill. It’s free, usually a single injection, and you don’t need to wait for an invitation.',
    facts: {
      cost: 'Free on the NHS',
      who: 'Adults 75+, care home residents, and people with a weakened immune system',
      how: 'Book online or ask in store',
    },
    booking: { label: 'Book a COVID-19 vaccination' },
    access: 'Ask at either branch or call us to arrange your vaccination.',
    blocks: [
      {
        kind: 'list',
        heading: 'Who can get it this winter',
        items: [
          'Adults aged 75 or over, including anyone turning 75 by 31 January 2027',
          'Anyone aged 6 months to 74 with a weakened immune system because of a health condition or treatment, such as blood cancer, an organ transplant, HIV, chemotherapy or long-term immunosuppressant medicines',
          'People living in a care home for older adults',
        ],
        after: 'Children and some age groups may need to be vaccinated elsewhere. Ask us when you book and we’ll point you to the right place.',
      },
      {
        kind: 'text',
        heading: 'When to have it',
        paras: [
          'The winter COVID-19 vaccine is available until 31 January 2027. The NHS national booking service closes on 30 January 2027.',
          'You can have it at the same appointment as your flu vaccine.',
        ],
      },
      {
        kind: 'text',
        heading: 'If you need extra doses',
        paras: ['If you have a severely weakened immune system, your GP or specialist will tell you whether you need more than one dose.'],
      },
    ],
    sources: [{ label: 'NHS: COVID-19 vaccine', url: 'https://www.nhs.uk/vaccinations/covid-19-vaccine/' }],
  },
  {
    slug: 'new-medicine-service',
    name: 'New Medicine Service',
    short: 'Free support from a pharmacist when you start a new medicine.',
    tag: 'Free',
    lede:
      'Starting a new medicine for a long-term condition can raise a lot of questions. The NHS New Medicine Service gives you three free conversations with one of our pharmacists over your first few weeks, so you can use your medicine safely and get the most from it.',
    facts: {
      cost: 'Free on the NHS',
      who: 'Anyone in England newly prescribed a medicine for certain conditions',
      how: 'Ask when you collect your new prescription',
    },
    access: 'Ask at the counter when you collect your new medicine, or call your branch and we’ll set up your first conversation.',
    blocks: [
      {
        kind: 'list',
        heading: 'Conditions it covers',
        intro: 'You can join if you’ve just been prescribed a new medicine for:',
        items: [
          'Asthma or COPD',
          'Atrial fibrillation, coronary heart disease or heart failure',
          'Unstable angina or a previous heart attack',
          'High blood pressure or high cholesterol',
          'Type 2 diabetes',
          'Stroke or transient ischaemic attack (TIA)',
          'Long-term risk of blood clots, including DVT',
          'Depression (adults aged 18 and over)',
          'Epilepsy or Parkinson’s disease',
          'Glaucoma',
          'Gout or osteoporosis',
          'Urinary incontinence or retention',
        ],
      },
      {
        kind: 'steps',
        heading: 'How it works',
        items: [
          { title: 'Sign up', text: 'Ask us when you pick up your new medicine. It only takes a moment.' },
          { title: 'Three conversations', text: 'We talk with you three times over several weeks, by phone or in our private consultation room.' },
          { title: 'Help along the way', text: 'Ask anything about side effects or how to take your medicine. If something isn’t right, we can refer you back to your GP.' },
        ],
      },
    ],
    sources: [
      {
        label: 'NHS: Get help with newly prescribed medicines',
        url: 'https://www.nhs.uk/nhs-services/pharmacies/get-help-with-newly-prescribed-medicines/',
      },
    ],
  },
  {
    slug: 'diabetes-screening',
    name: 'Diabetes screening',
    short: 'Find out your risk of type 2 diabetes.',
    tag: 'Free',
    lede:
      'Type 2 diabetes often develops slowly and many people have no symptoms at first. Our free screening helps you understand your risk, and we’ll advise you on what to do next.',
    facts: {
      cost: 'Free',
      who: 'Adults who want to know their risk of type 2 diabetes',
      how: 'Ask in store or call',
    },
    access: 'Ask at either branch or call us. We’ll explain what the check involves and arrange a time.',
    blocks: [
      {
        kind: 'list',
        heading: 'You’re more likely to get type 2 diabetes if you',
        items: [
          'Are white and over 40, or over 25 and of South Asian, Chinese, Black African or Black Caribbean origin',
          'Have a parent, brother or sister with diabetes',
          'Are overweight and not very physically active',
          'Have a condition that raises your risk, such as high blood pressure',
        ],
      },
      {
        kind: 'list',
        heading: 'Symptoms to look out for',
        items: [
          'Peeing more than usual, especially at night',
          'Feeling thirsty all the time',
          'Feeling very tired',
          'Losing weight without trying',
          'Blurred vision',
          'Cuts or wounds that take longer to heal',
          'Itching around the genitals, or repeated thrush',
        ],
        after: 'If you have any of these symptoms, see your GP. Many people with early type 2 diabetes have no symptoms at all.',
      },
      {
        kind: 'text',
        heading: 'Other ways to check',
        paras: [
          'If you’re aged 40 to 74, your GP surgery should invite you for a free NHS Health Check every five years, which includes your diabetes risk.',
          'Type 2 diabetes can often be prevented, or even put into remission, through weight loss and changes to diet and activity. We can talk you through where to start.',
        ],
      },
    ],
    sources: [
      { label: 'NHS: Type 2 diabetes symptoms and risk', url: 'https://www.nhs.uk/conditions/type-2-diabetes/symptoms/' },
      { label: 'NHS: What is type 2 diabetes?', url: 'https://www.nhs.uk/conditions/type-2-diabetes/what-is-type-2-diabetes/' },
    ],
  },
  {
    slug: 'minor-ailments',
    name: 'Minor ailments',
    short: 'Advice and treatment for everyday illnesses, without a GP visit.',
    tag: 'Free',
    lede:
      'For coughs, colds and other everyday illnesses, a pharmacist is often the quickest place to start. There’s no appointment and the advice is free. We’ll recommend a treatment if one will help, or tell you if you need to see someone else.',
    facts: {
      cost: 'Free advice',
      who: 'Everyone',
      how: 'Walk in or call',
    },
    access: 'Walk in to either branch during opening hours, or call or WhatsApp us for advice.',
    blocks: [
      {
        kind: 'list',
        heading: 'We can help with',
        items: [
          'Coughs, colds and sore throats',
          'Earache',
          'Aches and pains',
          'Skin complaints such as athlete’s foot',
          'Questions about how to take a medicine',
          'Worries about side effects',
        ],
      },
      {
        kind: 'text',
        heading: 'More we can do',
        paras: [
          'We stock a wide range of over-the-counter treatments and can tell you which is right for you, including for children.',
          'If your symptoms need a GP or another service, we’ll tell you, and for seven common conditions we may be able to treat you ourselves through Pharmacy First.',
          'You can also bring unwanted or out-of-date medicines to us for safe disposal.',
        ],
      },
    ],
    sources: [{ label: 'NHS: How pharmacies can help', url: 'https://www.nhs.uk/nhs-services/pharmacies/how-pharmacies-can-help/' }],
  },
  {
    slug: 'travel-health',
    name: 'Travel health',
    short: 'Travel vaccinations, malaria advice and essentials before you go.',
    tag: 'Private',
    lede:
      'Some destinations carry health risks that a vaccine or the right medicine can protect you from. Book a travel health appointment and we’ll go through your trip, recommend the right vaccinations and protection, and supply what you need.',
    facts: {
      cost: 'Private service; some vaccines are free from your GP',
      who: 'Anyone travelling abroad',
      how: 'Book online, 4 to 6 weeks before you travel',
    },
    booking: { label: 'Book a travel health appointment' },
    access: 'Book online, or call either branch to arrange a travel health appointment.',
    blocks: [
      {
        kind: 'text',
        heading: 'Plan ahead',
        paras: [
          'Try to see us at least 4 to 6 weeks before you travel. Some vaccines need more than one dose, or time to start working.',
          'Even if you’re leaving soon, it’s still worth coming in. We can advise on what you can do in the time you have.',
        ],
      },
      {
        kind: 'table',
        heading: 'NHS or private?',
        intro: 'Some travel vaccines are free on the NHS from your GP surgery. Others have to be paid for.',
        head: ['Vaccine', 'Where to get it'],
        rows: [
          ['Cholera, hepatitis A, typhoid, polio (as part of the combined diphtheria, tetanus and polio booster)', 'Usually free from your GP surgery'],
          ['Hepatitis B, rabies, Japanese encephalitis, tick-borne encephalitis', 'Private, from a travel clinic or pharmacy'],
          ['Yellow fever', 'Only at registered yellow fever centres'],
        ],
        after: 'Ask us which vaccines we can give for your trip.',
      },
      {
        kind: 'list',
        heading: 'Bring with you',
        items: [
          'Where you’re going, when, and for how long',
          'Details of any vaccines you’ve had before',
          'A list of your current medicines',
          'Anything about your health we should know, including pregnancy or allergies',
        ],
      },
      {
        kind: 'text',
        heading: 'Malaria',
        paras: [
          'If you’re visiting a malaria area, we can advise on preventing bites and on antimalarial tablets. Check the latest advice for your destination on TravelHealthPro before you book.',
        ],
      },
    ],
    sources: [
      { label: 'NHS: Travel vaccinations', url: 'https://www.nhs.uk/conditions/travel-vaccinations/' },
      { label: 'TravelHealthPro: country information', url: 'https://travelhealthpro.org.uk/countries' },
    ],
  },
  {
    slug: 'repeat-prescriptions',
    name: 'Repeat prescription collection and delivery',
    short: 'We order, collect and deliver your repeat prescriptions, free.',
    tag: 'Free',
    lede:
      'Let us take care of your repeat prescriptions. Nominate one of our branches once, and we’ll get your medicines ready and let you know. Collect them in store or we’ll deliver them to your door, free of charge.',
    facts: {
      cost: 'Free collection and delivery',
      who: 'Anyone with a repeat prescription',
      how: 'Sign up online, or call or WhatsApp your branch',
    },
    signup: { label: 'Sign up online' },
    access: 'Sign up online in about three minutes, or call or WhatsApp your branch and we’ll set it up with you.',
    blocks: [
      {
        kind: 'steps',
        heading: 'How it works',
        items: [
          { title: 'Nominate us', text: 'Choose Lowdham Pharmacy or Glad Pharmacy Calverton as your nominated pharmacy in the NHS App, or ask us or your GP surgery to do it for you.' },
          { title: 'Order your repeat', text: 'Order through the NHS App or your GP surgery, up to 5 working days before you need it. Your prescription comes to us electronically.' },
          { title: 'We get it ready', text: 'We prepare your medicines and let you know by WhatsApp, phone, text or email when they’re ready.' },
          { title: 'Collect or delivered', text: 'Pick them up from either branch, or we deliver them to your home for free.' },
        ],
      },
      {
        kind: 'text',
        heading: 'Good to know',
        paras: [
          'Allow up to 3 to 5 working days for a prescription to be ready, so order in good time.',
          'Your nomination stays in place until you change it. To remove a nomination, ask your GP surgery.',
          'In England, prescriptions cost £9.90 per item unless you get free prescriptions. Many people don’t pay, including people over 60 and under 16. Use the NHS checker to see if you qualify.',
        ],
      },
    ],
    sources: [
      { label: 'NHS App: Nominating a pharmacy', url: 'https://www.nhs.uk/nhs-app/help/prescriptions/nominating-a-pharmacy/' },
      { label: 'NHS: How to order a repeat prescription', url: 'https://www.nhs.uk/nhs-services/prescriptions/how-to-order-a-repeat-prescription/' },
      { label: 'NHS: Check if you can get free prescriptions', url: 'https://www.nhs.uk/nhs-services/prescriptions/check-if-you-can-get-free-prescriptions/' },
    ],
  },
]

export const serviceBySlug = (slug: string | undefined) => services.find((s) => s.slug === slug)

export const servicePath = (slug: string) => `/services/${slug}`

export const SOURCES_CHECKED = '4 December 2026'
