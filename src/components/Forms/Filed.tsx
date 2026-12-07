import { useId } from 'react'
import { UseFormRegister, Validate, Path, FieldError } from 'react-hook-form'

type IFormValues = {
  fullName: string
  phone: string
  email: string
  message: string
}

type fieldName = 'fullName' | 'phone' | 'email' | 'message'

interface Props {
  fieldName: fieldName
  inputType?: string
  textarea?: boolean
  required?: boolean
  placeholder?: string
  ref?: HTMLLabelElement
  label: Path<any>
  register: UseFormRegister<any>
  errors?: FieldError
}

export default function Filed({
  fieldName,
  label,
  textarea,
  register,
  errors,
  placeholder = ' ',
  inputType = 'text',
  required = false,
}: Props) {
  // Ties the floating label to its field (screen readers name the field by it); unique per form,
  // as the order modal and another form can be on one page.
  const id = useId()
  // The label stays; the error goes under the field and is read with it (aria-describedby).
  const errorId = `${id}-error`
  // Phone keypad on mobile and autofill of the person's own details.
  const autoComplete = { fullName: 'name', phone: 'tel', email: 'email', message: 'off' }[fieldName]
  const type = fieldName === 'phone' ? 'tel' : inputType
  const a11y = { id, autoComplete, 'aria-invalid': errors ? true : undefined, 'aria-describedby': errors ? errorId : undefined }
  return (
    <div className="relative z-0">
      {textarea ? (
        <textarea
          className={`peer block h-24 w-full resize-none appearance-none border-0 border-b border-gray-400 bg-transparent px-2 py-2.5 text-gray-900  focus:outline-hidden focus:ring-0
						${errors ? 'border-destructive' : 'focus:border-primary'}
					`}
          {...a11y}
          placeholder=" "
          {...register(fieldName)}
        ></textarea>
      ) : (
        <input
          type={type}
          className={`peer block w-full appearance-none border-0 border-b border-gray-400 bg-transparent px-2 py-2.5 text-gray-900 transition-colors focus:outline-hidden focus:ring-0
						${errors ? 'border-destructive' : 'focus:border-primary'}
					`}
          {...a11y}
          placeholder={placeholder}
          {...register(fieldName)}
        />
      )}

      {label && (
        // The label moves and shrinks when the field gets focus or text; with reduced motion it jumps.
        <label
          htmlFor={id}
          className="absolute top-3 -z-10 origin-left -translate-y-8 scale-75 transform pl-2 text-gray-500 duration-300 peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:left-0 peer-focus:-translate-y-8 peer-focus:scale-75 motion-reduce:transition-none"
        >
          {label}
          {required && '*'}
        </label>
      )}
      {errors?.message && (
        <p id={errorId} className="mt-1 px-2 text-sm text-red-600">
          {errors.message}
        </p>
      )}
    </div>
  )
}
