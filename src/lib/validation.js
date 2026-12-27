import { RING_BY_ID, SIZES } from '../data/rings.js'

// Client-side validation is for the visitor's convenience. Whatever receives
// the enquiry must validate again: anyone can bypass code that runs in a browser.

const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g
const NAME = /^[\p{L}\p{M}][\p{L}\p{M} .'’-]*$/u
const EMAIL = /^[^\s@<>()[\]\\,;:"]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)+$/
const PHONE = /^\+?[0-9][0-9 ()-]{6,18}$/

export const LIMITS = { name: 80, email: 254, phone: 20, message: 1000 }

const clean = (value, max, multiline = false) => {
  let text = String(value ?? '').normalize('NFC').replace(CONTROL_CHARS, '')
  text = multiline ? text.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n') : text.replace(/\s+/g, ' ')
  return text.trim().slice(0, max)
}

export function validateEnquiry(values) {
  const data = {
    name: clean(values.name, LIMITS.name),
    email: clean(values.email, LIMITS.email).toLowerCase(),
    phone: clean(values.phone, LIMITS.phone),
    ringId: RING_BY_ID[values.ringId] ? values.ringId : '',
    size: SIZES.includes(Number(values.size)) ? Number(values.size) : null,
    message: clean(values.message, LIMITS.message, true),
    consent: values.consent === true,
  }
  const errors = {}

  if (data.name.length < 2) errors.name = 'Please enter your name.'
  else if (!NAME.test(data.name)) errors.name = 'Use letters, spaces, hyphens and apostrophes only.'

  if (!data.email) errors.email = 'Please enter your email address.'
  else if (!EMAIL.test(data.email)) errors.email = 'That email address does not look right.'

  if (data.phone && !PHONE.test(data.phone)) errors.phone = 'Use digits, spaces and + ( ) - only.'

  if (data.message.length < 10) errors.message = 'Tell us a little more (at least 10 characters).'

  if (!data.consent) errors.consent = 'Please agree so we can reply to you.'

  return { ok: Object.keys(errors).length === 0, errors, data }
}
