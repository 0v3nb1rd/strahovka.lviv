import * as yup from 'yup'
import 'yup-phone-lite'

const phoneRegExp =
  /^((\\+[1-9]{1,4}[ \\-]*)|(\\([0-9]{2,3}\\)[ \\-]*)|([0-9]{2,4})[ \\-]*)*?[0-9]{3,4}?[ \\-]*[0-9]{3,4}?$/

export const orderSchema = yup
  .object({
    fullName: yup.string().required("Обов'язкове поле"),
    phone: yup
      .string()
      .min(10, 'закороткий номер телефону')
      .phone('UA', 'Некоректний номер телефону')
      .required("Обов'язкове поле"),
    message: yup.string(),
  })
  .required()

/** How the contact form asks to be answered; only that contact is required. */
export const REPLY_OPTIONS = ['phone', 'email'] as const
export type Reply = (typeof REPLY_OPTIONS)[number]

// '' (a cleared or hidden field) counts as not given, so format checks apply only to what was typed.
const emptyToUndefined = (v: unknown) => (v === '' ? undefined : v)

export const contactSchema = yup
  .object({
    fullName: yup.string().required("Обов'язкове поле"),
    reply: yup.string().oneOf(REPLY_OPTIONS, 'Оберіть, як вам відповісти').required('Оберіть, як вам відповісти'),
    phone: yup
      .string()
      .transform(emptyToUndefined)
      .when('reply', { is: 'phone', then: (s) => s.required("Обов'язкове поле") })
      .min(10, 'закороткий номер телефону')
      .phone('UA', 'Некоректний номер телефону'),
    email: yup
      .string()
      .transform(emptyToUndefined)
      .when('reply', { is: 'email', then: (s) => s.required("Обов'язкове поле") })
      .email('некоректний email'),
    message: yup.string().required("Обов'язкове поле"),
  })
  .required()

export const subscribeSchema = yup
  .object({
    email: yup.string().email('некоректний email').required("Обов'язкове поле"),
  })
  .required()
