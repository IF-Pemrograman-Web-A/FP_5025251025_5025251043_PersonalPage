import { useEffect, useRef, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { api } from '../../api/index.js'
import { ApiError, NetworkError } from '../../api/client.js'
import Field from '../../components/Field.jsx'
import Markdown from '../../components/Markdown.jsx'
import { useTitle } from '../../hooks/useApi.js'
import { addToOutbox } from '../../lib/outbox.js'
import { validateMessage } from '../../lib/validators.js'

const EMPTY = { name: '', email: '', message: '' }

export default function ProfileContact() {
  const { data, slug } = useOutletContext()
  const name = data.profile.display_name
  useTitle(`Kontak ${name}`)
  const intro = data.sections.find((s) => s.slug === 'contact')

  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [sending, setSending] = useState(false)
  const [done, setDone] = useState(null) // 'sent' | 'queued'
  const [formError, setFormError] = useState('')
  const formRef = useRef(null)
  const doneRef = useRef(null)
  const set = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.value }))

  useEffect(() => { if (done) doneRef.current?.focus() }, [done])
  useEffect(() => {
    if (Object.keys(errors).length) formRef.current?.querySelector('[aria-invalid="true"]')?.focus()
  }, [errors])

  async function onSubmit(e) {
    e.preventDefault()
    setFormError('')
    const errs = validateMessage(values)
    setErrors(errs)
    if (Object.keys(errs).length) return
    setSending(true)
    try {
      await api.profiles.sendMessage(slug, values)
      setDone('sent')
      setValues(EMPTY)
    } catch (err) {
      if (err instanceof NetworkError) {
        try {
          await addToOutbox({ method: 'POST', path: `/profiles/${slug}/messages`, body: values, label: `Pesan untuk ${name}` })
          setDone('queued')
          setValues(EMPTY)
        } catch {
          setFormError('Anda sedang offline dan pesan tidak dapat disimpan di perangkat ini. Coba lagi saat online.')
        }
      } else if (err instanceof ApiError && Object.keys(err.fields).length) {
        setErrors(err.fields)
      } else {
        setFormError(err.message)
      }
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="grid gap-10 md:grid-cols-[1fr_1.1fr]">
      <section aria-labelledby="contact-title">
        <h2 id="contact-title" className="font-display text-3xl font-bold">{intro?.title ?? 'Kontak'}</h2>
        {intro && <Markdown className="mt-3">{intro.content}</Markdown>}
      </section>

      <section aria-labelledby="form-title" className="card p-6">
        <h2 id="form-title" className="font-display text-xl font-bold">Kirim pesan ke {name}</h2>

        {done ? (
          <div ref={doneRef} tabIndex={-1} role="status" className="mt-4">
            <p className="font-semibold text-ok">{done === 'sent' ? 'Pesan terkirim.' : 'Anda sedang offline. Pesan disimpan di perangkat ini.'}</p>
            <p className="mt-1 text-muted">
              {done === 'sent' ? `${name} akan membacanya di kotak pesan.` : 'Pesan akan dikirim otomatis begitu koneksi internet kembali.'}
            </p>
            <button type="button" className="btn btn-accent mt-4" onClick={() => setDone(null)}>Tulis pesan lain</button>
          </div>
        ) : (
          <form ref={formRef} onSubmit={onSubmit} noValidate className="mt-4 space-y-4">
            {formError && <p role="alert" className="rounded-lg bg-[#fee4e2] p-3 text-sm font-medium text-[#7a271a]">{formError}</p>}
            <Field label="Nama" error={errors.name} required>
              {(p) => <input {...p} className="input" value={values.name} onChange={set('name')} autoComplete="name" maxLength={100} />}
            </Field>
            <Field label="Email" error={errors.email} required hint="Dipakai agar pesan Anda bisa dibalas.">
              {(p) => <input {...p} type="email" className="input" value={values.email} onChange={set('email')} autoComplete="email" maxLength={150} />}
            </Field>
            <Field label="Pesan" error={errors.message} required>
              {(p) => <textarea {...p} className="input" rows={5} value={values.message} onChange={set('message')} maxLength={2000} />}
            </Field>
            <button type="submit" className="btn btn-accent w-full" disabled={sending} aria-busy={sending}>
              {sending ? 'Mengirim…' : 'Kirim pesan'}
            </button>
          </form>
        )}
      </section>
    </div>
  )
}
