import { useEffect, useRef, useState } from 'react'
import { CheckIcon } from '../components/icons.jsx'
import RingAnchor from '../components/RingAnchor.jsx'
import { BRAND } from '../config/brand.js'
import { RINGS, RING_BY_ID, SIZES } from '../data/rings.js'
import { LIMITS, validateEnquiry } from '../lib/validation.js'
import { useStore } from '../lib/store.js'

// Public URL only. Without it the form runs in demo mode and sends nothing.
const ENDPOINT = import.meta.env.VITE_ENQUIRY_ENDPOINT || ''
const EMPTY = { name: '', email: '', phone: '', ringId: '', size: '', message: '', consent: false, website: '' }

async function send(data) {
  if (!ENDPOINT) {
    await new Promise((resolve) => setTimeout(resolve, 700))
    return
  }
  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    signal: AbortSignal.timeout(12000),
  })
  if (!response.ok) throw new Error(`Enquiry failed with status ${response.status}`)
}

function Field({ id, label, error, optional, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[0.62rem] tracking-[0.26em] text-fg/55 uppercase">
        {label} {optional && <span className="tracking-normal normal-case text-fg/35">(optional)</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  )
}

// 6. Enquiry: the ring shrinks and settles above the form.
export default function Enquiry() {
  const enquiryRingId = useStore((s) => s.enquiryRingId)
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // idle | sending | sent | failed
  const formRef = useRef(null)

  // "Enquire" buttons elsewhere on the page pre-select the ring.
  useEffect(() => {
    if (enquiryRingId) setValues((current) => ({ ...current, ringId: enquiryRingId }))
  }, [enquiryRingId])

  const change = (key) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value
    setValues((current) => ({ ...current, [key]: value }))
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }))
  }

  const props = (key) => ({
    id: `enquiry-${key}`,
    name: key,
    value: values[key],
    onChange: change(key),
    'aria-invalid': errors[key] ? 'true' : undefined,
    'aria-describedby': errors[key] ? `enquiry-${key}-error` : undefined,
  })

  const submit = async (event) => {
    event.preventDefault()
    if (status === 'sending') return
    const result = validateEnquiry(values)
    setErrors(result.errors)
    if (!result.ok) {
      const firstInvalid = Object.keys(result.errors)[0]
      formRef.current?.querySelector(`[name="${firstInvalid}"]`)?.focus()
      return
    }
    setStatus('sending')
    try {
      // A filled honeypot means a bot: report success without sending.
      if (!values.website) await send(result.data)
      setStatus('sent')
      setValues(EMPTY)
    } catch (error) {
      console.error(error)
      setStatus('failed')
    }
  }

  const ring = RING_BY_ID[values.ringId]

  return (
    <div className="relative">
    <div className="relative mx-auto flex max-w-3xl flex-col items-center px-6 pb-24 pt-32">
      <RingAnchor name="enquiry" className="h-40 w-full md:h-48" />

      <header className="mt-6 text-center">
        <p className="eyebrow">Enquiry</p>
        <h2 className="mt-4 text-4xl sm:text-5xl">Begin with a conversation</h2>
        <p className="mx-auto mt-4 max-w-md text-fg/65">
          Tell us what you have in mind. We reply to every enquiry personally.
        </p>
      </header>

      {status === 'sent' ? (
        <div className="panel mt-10 w-full rounded-2xl px-6 py-14 text-center" role="status">
          <span className="mx-auto grid size-14 place-items-center rounded-full border border-gold/50 text-gold">
            <CheckIcon width={26} height={26} />
          </span>
          <h3 className="mt-6 text-3xl">Thank you</h3>
          <p className="mx-auto mt-3 max-w-sm text-fg/65">
            {ENDPOINT
              ? 'Your enquiry is with us. We will be in touch shortly.'
              : 'The form passed validation. This preview is not connected to an inbox yet, so nothing was sent.'}
          </p>
          <button type="button" className="btn btn-ghost mt-8" onClick={() => setStatus('idle')}>
            Send another enquiry
          </button>
        </div>
      ) : (
        <form ref={formRef} onSubmit={submit} noValidate className="panel mt-10 w-full rounded-2xl p-6 sm:p-9">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="enquiry-name" label="Name" error={errors.name}>
              <input {...props('name')} type="text" className="field" autoComplete="name" maxLength={LIMITS.name} required />
            </Field>
            <Field id="enquiry-email" label="Email" error={errors.email}>
              <input {...props('email')} type="email" className="field" autoComplete="email" inputMode="email" maxLength={LIMITS.email} required />
            </Field>
            <Field id="enquiry-phone" label="Phone" error={errors.phone} optional>
              <input {...props('phone')} type="tel" className="field" autoComplete="tel" inputMode="tel" maxLength={LIMITS.phone} />
            </Field>
            <div className="grid grid-cols-[1fr_7rem] gap-4">
              <Field id="enquiry-ringId" label="Ring" optional>
                <select {...props('ringId')} className="field">
                  <option value="">Not sure yet</option>
                  {RINGS.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field id="enquiry-size" label="Size" optional>
                <select {...props('size')} className="field">
                  <option value="">—</option>
                  {(ring?.sizes ?? SIZES).map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field id="enquiry-message" label="Message" error={errors.message}>
                <textarea
                  {...props('message')}
                  rows={5}
                  className="field resize-y"
                  maxLength={LIMITS.message}
                  placeholder="Stone shape, metal, budget, the date you have in mind…"
                  required
                />
              </Field>
              <p className="mt-1 text-right text-[0.65rem] text-fg/35 tabular-nums">
                {values.message.length} / {LIMITS.message}
              </p>
            </div>
          </div>

          {/* Honeypot: hidden from people, tempting to bots. */}
          <div className="absolute -left-[9999px]" aria-hidden="true">
            <label htmlFor="enquiry-website">Website</label>
            <input id="enquiry-website" name="website" type="text" tabIndex={-1} autoComplete="off" value={values.website} onChange={change('website')} />
          </div>

          <div className="mt-4">
            <label className="flex cursor-pointer items-start gap-3 text-sm text-fg/70">
              <input
                id="enquiry-consent"
                name="consent"
                type="checkbox"
                checked={values.consent}
                onChange={change('consent')}
                aria-invalid={errors.consent ? 'true' : undefined}
                aria-describedby={errors.consent ? 'enquiry-consent-error' : undefined}
                className="mt-0.5 size-4 accent-cherry-bright"
              />
              <span>I agree to {BRAND.name} using these details to reply to my enquiry.</span>
            </label>
            {errors.consent && (
              <p id="enquiry-consent-error" className="mt-1.5 text-xs text-danger">
                {errors.consent}
              </p>
            )}
          </div>

          {status === 'failed' && (
            <p role="alert" className="mt-5 rounded-lg border border-cherry-bright/50 bg-cherry/20 px-4 py-3 text-sm">
              Something went wrong and your enquiry was not sent. Please try again, or email {BRAND.email}.
            </p>
          )}

          <button type="submit" className="btn btn-primary mt-7 w-full sm:w-auto" disabled={status === 'sending'}>
            {status === 'sending' ? 'Sending…' : 'Send enquiry'}
          </button>
        </form>
      )}
    </div>
    </div>
  )
}
