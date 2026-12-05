import * as yup from 'yup'
import 'yup-phone-lite'

import { contactSchema, orderSchema, PHONE_MESSAGE, subscribeSchema } from './schema'

// Server-side schema of POST /api/mailer. Field rules come from the same schemas the forms use;
// here they get length limits and the request envelope (form type, anti-duplicate key, captcha).

const text = (max: number) => yup.string().trim().max(max)

// The forms' phone rule plus the full libphonenumber check (server only; the browser has a light one).
// Extending the field keeps its other rules, e.g. «phone or email» in contactSchema.
const strictPhone = (field: unknown) => (field as yup.StringSchema).phone('UA', PHONE_MESSAGE)

const envelope = {
  idempotencyKey: yup.string().strict().min(8).max(100).required(),
  captcha: yup.string().strict().min(1).max(4000).required(),
  source: text(300).optional(),
  // Honeypot: hidden in the form, real users leave it empty. Checked in the handler, not here,
  // so a bot gets the same 200 as a person and learns nothing.
  website: text(500).optional(),
}

export const leadRequestSchemas = {
  form_service: orderSchema.shape({
    ...envelope,
    title: text(200).required(),
    fullName: text(100).required(),
    phone: strictPhone(orderSchema.fields.phone),
    message: text(2000).optional(),
  }),
  // A phone, an email or both; at least one (the phone rule in contactSchema looks at the email).
  form_contacts: contactSchema.shape({
    ...envelope,
    fullName: text(100).required(),
    phone: strictPhone(contactSchema.fields.phone),
    email: text(254)
      .transform((v) => (v === '' ? undefined : v))
      .email('некоректний email'),
    message: text(2000).required(),
  }),
  form_subscribe: subscribeSchema.shape({
    ...envelope,
    email: text(254).email().required(),
  }),
} as const

export type LeadAction = keyof typeof leadRequestSchemas

export const isLeadAction = (v: unknown): v is LeadAction =>
  typeof v === 'string' && Object.prototype.hasOwnProperty.call(leadRequestSchemas, v)
