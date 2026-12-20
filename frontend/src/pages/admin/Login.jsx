import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import Field from '../../components/Field.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { useTitle } from '../../hooks/useApi.js'
import { ApiError, NetworkError } from '../../api/client.js'

export default function Login() {
  useTitle('Login pemilik')
  const { user, login, loading } = useAuth()
  const nav = useNavigate()
  const loc = useLocation()
  const [values, setValues] = useState({ username: '', password: '' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)
  const errRef = useRef(null)
  const to = loc.state?.from?.pathname ?? '/admin'

  useEffect(() => { if (formError) errRef.current?.focus() }, [formError])

  if (!loading && user) return <Navigate to={to} replace />

  async function onSubmit(e) {
    e.preventDefault()
    const errs = {}
    if (!values.username.trim()) errs.username = 'Username wajib diisi.'
    if (!values.password) errs.password = 'Password wajib diisi.'
    setErrors(errs)
    setFormError('')
    if (Object.keys(errs).length) return
    setBusy(true)
    try {
      await login(values.username.trim(), values.password)
      nav(to, { replace: true })
    } catch (err) {
      setFormError(err instanceof NetworkError ? err.message : err instanceof ApiError ? err.message : 'Login gagal. Coba lagi.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main id="main" tabIndex={-1} className="flex min-h-dvh items-center justify-center p-4">
      <div className="card w-full max-w-md p-8">
        <h1 className="font-display text-3xl font-bold">Masuk sebagai pemilik</h1>
        <p className="mt-2 text-muted">Hanya pemilik halaman yang perlu login untuk mengelola isi.</p>
        <form onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
          {formError && (
            <p ref={errRef} tabIndex={-1} role="alert" className="rounded-lg bg-[#fee4e2] p-3 text-sm font-medium text-[#7a271a]">{formError}</p>
          )}
          <Field label="Username" error={errors.username} required>
            {(p) => <input {...p} className="input" value={values.username} onChange={(e) => setValues({ ...values, username: e.target.value })} autoComplete="username" autoCapitalize="none" />}
          </Field>
          <Field label="Password" error={errors.password} required>
            {(p) => <input {...p} type="password" className="input" value={values.password} onChange={(e) => setValues({ ...values, password: e.target.value })} autoComplete="current-password" />}
          </Field>
          <button type="submit" className="btn btn-primary w-full" disabled={busy} aria-busy={busy}>{busy ? 'Memeriksa…' : 'Masuk'}</button>
        </form>
        <p className="mt-6 text-center text-sm"><Link to="/" className="underline underline-offset-4">Kembali ke daftar profil</Link></p>
      </div>
    </main>
  )
}
