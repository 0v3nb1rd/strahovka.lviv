import * as yup from 'yup'

// The forms run these schemas in the browser, so the phone check here is light: a Ukrainian number
// as 0XXXXXXXXX or +380XXXXXXXXX, spaces, brackets and dashes allowed. libphonenumber (34 KB
// compressed) stays on the server: lib/validation/lead.ts checks the same field with it.
export const PHONE_MESSAGE = 'Некоректний номер телефону'
export const looksLikeUaPhone = (value?: string) => !value || /^(?:\+?38)?0\d{9}$/.test(value.replace(/[\s()-]/g, ''))

export const orderSchema = yup
  .object({
    fullName: yup.string().required("Обов'язкове поле"),
    phone: yup
      .string()
      .min(10, 'закороткий номер телефону')
      .test('ua-phone', PHONE_MESSAGE, looksLikeUaPhone)
      .required("Обов'язкове поле"),
    message: yup.string(),
  })
  .required()

// '' (a cleared field) counts as not given, so format checks apply only to what was typed.
const emptyToUndefined = (v: unknown) => (v === '' ? undefined : v)

/** Contact form: a phone, an email or both; at least one. The error goes on the phone field. */
export const contactSchema = yup
  .object({
    fullName: yup.string().required("Обов'язкове поле"),
    phone: yup
      .string()
      .transform(emptyToUndefined)
      .when('email', { is: (email?: string) => !email, then: (s) => s.required('Вкажіть телефон або email') })
      .min(10, 'закороткий номер телефону')
      .test('ua-phone', PHONE_MESSAGE, looksLikeUaPhone),
    email: yup.string().transform(emptyToUndefined).email('некоректний email'),
    message: yup.string().required("Обов'язкове поле"),
  })
  .required()

export const subscribeSchema = yup
  .object({
    email: yup.string().email('некоректний email').required("Обов'язкове поле"),
  })
  .required()
