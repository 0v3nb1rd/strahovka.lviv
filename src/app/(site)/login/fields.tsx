// Labelled inputs for the auth forms: the label stays visible, errors are announced (role="alert").
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

type FieldProps = {
  id: string
  label: string
  type: 'email' | 'password'
  autoComplete: string
  minLength?: number
}

export function Field({ id, label, type, autoComplete, minLength }: FieldProps) {
  return (
    <div className="flex w-full flex-col gap-2 py-2">
      <Label htmlFor={id} className="text-base font-normal">
        {label}
      </Label>
      <Input
        id={id}
        name={id}
        type={type}
        autoComplete={autoComplete}
        minLength={minLength}
        maxLength={type === 'password' ? 128 : 254}
        required
        className="h-12 rounded-xl bg-white px-4 text-base"
      />
    </div>
  )
}

export function FormMessage({ error, success }: { error?: string | null; success?: string | null }) {
  if (error)
    return (
      <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-red-700">
        {error}
      </p>
    )
  if (success)
    return (
      <p role="status" className="mt-4 rounded-lg bg-green-50 p-3 text-green-800">
        {success}
      </p>
    )
  return null
}

/** Better Auth error → text for the user. Never reveals whether an email is registered. */
export function authErrorMessage(error: { status?: number; code?: string } | null | undefined): string {
  if (!error) return ''
  if (error.status === 429) return 'Забагато спроб. Спробуйте ще раз за кілька хвилин.'
  switch (error.code) {
    case 'INVALID_EMAIL_OR_PASSWORD':
      return 'Неправильний email або пароль.'
    case 'BANNED_USER':
      return 'Цей акаунт заблоковано.'
    case 'INVALID_TOKEN':
      return 'Посилання недійсне або застаріло. Попросіть новий лист.'
    case 'PASSWORD_TOO_SHORT':
      return 'Пароль закороткий: щонайменше 12 символів.'
    case 'PASSWORD_TOO_LONG':
      return 'Пароль задовгий: не більше 128 символів.'
    default:
      return 'Не вдалося виконати дію. Спробуйте ще раз.'
  }
}
