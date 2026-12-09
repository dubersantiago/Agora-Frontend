import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'

const controlClass = (error?: string) =>
  `w-full rounded-lg border bg-white px-3.5 text-base text-ink outline-none placeholder:text-muted focus:outline-2 focus:outline-offset-1 focus:outline-brand disabled:opacity-60 ${
    error ? 'border-danger' : 'border-line'
  }`

interface ShellProps {
  label: string
  error?: string
  children: (props: { id: string; 'aria-invalid'?: true; 'aria-describedby'?: string }) => ReactNode
}

function FieldShell({ label, error, children }: ShellProps) {
  const id = useId()
  const errorId = `${id}-error`
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      {children({
        id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': error ? errorId : undefined,
      })}
      {error && (
        <p id={errorId} className="m-0 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  )
}

type TextFieldProps = { label: string; error?: string } & InputHTMLAttributes<HTMLInputElement>

export function TextField({ label, error, ...input }: TextFieldProps) {
  return (
    <FieldShell label={label} error={error}>
      {(aria) => <input {...aria} {...input} className={`${controlClass(error)} h-11`} />}
    </FieldShell>
  )
}

type SelectFieldProps = { label: string; error?: string } & SelectHTMLAttributes<HTMLSelectElement>

export function SelectField({ label, error, children, ...select }: SelectFieldProps) {
  return (
    <FieldShell label={label} error={error}>
      {(aria) => (
        <select {...aria} {...select} className={`${controlClass(error)} h-11`}>
          {children}
        </select>
      )}
    </FieldShell>
  )
}

type TextAreaFieldProps = { label: string; error?: string } & TextareaHTMLAttributes<HTMLTextAreaElement>

export function TextAreaField({ label, error, ...textarea }: TextAreaFieldProps) {
  return (
    <FieldShell label={label} error={error}>
      {(aria) => <textarea {...aria} {...textarea} className={`${controlClass(error)} min-h-24 resize-y py-2.5`} />}
    </FieldShell>
  )
}
