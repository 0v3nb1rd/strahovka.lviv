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
      .phone('UA', 'Некоректний номер телефону'),
    email: yup.string().transform(emptyToUndefined).email('некоректний email'),
    message: yup.string().required("Обов'язкове поле"),
  })
  .required()

export const subscribeSchema = yup
  .object({
    email: yup.string().email('некоректний email').required("Обов'язкове поле"),
  })
  .required()
