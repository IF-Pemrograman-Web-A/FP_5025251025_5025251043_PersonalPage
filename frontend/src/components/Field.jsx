import { useId } from 'react'

/** Label + pesan error + petunjuk, dengan atribut ARIA tersambung otomatis. */
export default function Field({ label, error, hint, required, children }) {
  const id = useId()
  const hintId = hint ? `${id}-hint` : undefined
  const errId = error ? `${id}-err` : undefined
  const props = {
    id,
    'aria-invalid': error ? 'true' : undefined,
    'aria-describedby': [hintId, errId].filter(Boolean).join(' ') || undefined,
    'aria-required': required ? 'true' : undefined,
  }
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label}
        {required && <span className="text-danger" aria-hidden="true"> *</span>}
      </label>
      {children(props)}
      {hint && <p id={hintId} className="mt-1.5 text-sm text-muted">{hint}</p>}
      {error && <p id={errId} className="mt-1.5 text-sm font-medium text-danger">{error}</p>}
    </div>
  )
}
