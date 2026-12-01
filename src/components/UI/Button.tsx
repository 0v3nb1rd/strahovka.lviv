export interface ButtonProps
  extends React.DetailedHTMLProps<React.ButtonHTMLAttributes<HTMLButtonElement>, HTMLButtonElement>,
    React.AriaAttributes {
  children: React.ReactNode
  variant?: string
  /** Busy (sending): announced and ignored, but the button keeps focus (unlike `disabled`). */
  disabled?: boolean
}

export default function Button({
  children,
  variant: _variant,
  className,
  disabled,
  type = 'submit',
  onClick,
  ...rest
}: ButtonProps) {
  return (
    <button
      {...rest}
      type={type}
      className={`btn ${className}`}
      aria-disabled={disabled || undefined}
      onClick={(e) => {
        // Also cancels the implicit submit of Enter in a field (it clicks this default button).
        if (disabled) return e.preventDefault()
        onClick?.(e)
      }}
    >
      {children}
    </button>
  )
}
