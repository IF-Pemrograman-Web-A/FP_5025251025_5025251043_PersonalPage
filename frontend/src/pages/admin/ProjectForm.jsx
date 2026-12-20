import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../../api/index.js'
import { ApiError } from '../../api/client.js'
import ErrorState from '../../components/ErrorState.jsx'
import Field from '../../components/Field.jsx'
import ImagePicker from '../../components/ImagePicker.jsx'
import MarkdownEditor from '../../components/MarkdownEditor.jsx'
import SaveBar from '../../components/SaveBar.jsx'
import Spinner from '../../components/Spinner.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { useToast } from '../../context/ToastContext.jsx'
import { useApi, useTitle } from '../../hooks/useApi.js'
import { submitOrQueue } from '../../lib/sync.js'
import { validateProject } from '../../lib/validators.js'

const EMPTY = { title: '', description: '', link_url: '', image_id: null, sort_order: '0' }

export default function ProjectForm() {
  const { id } = useParams()
  const isNew = !id
  useTitle(isNew ? 'Tambah proyek' : 'Edit proyek')
  const nav = useNavigate()
  const toast = useToast()
  const { user } = useAuth()
  const formRef = useRef(null)
  const [values, setValues] = useState(EMPTY)
  const [currentStatus, setCurrentStatus] = useState(null)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(null)

  const { data, loading, error, reload } = useApi(() => (isNew ? Promise.resolve(null) : api.projects.get(id)), [id])
  useEffect(() => {
    if (data) {
      setValues({ title: data.title, description: data.description, link_url: data.link_url ?? '', image_id: data.image_id, sort_order: String(data.sort_order) })
      setCurrentStatus(data.status)
    }
  }, [data])
  useEffect(() => {
    if (Object.keys(errors).length) formRef.current?.querySelector('[aria-invalid="true"]')?.focus()
  }, [errors])

  const set = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.value }))

  async function onSave(status) {
    const errs = validateProject(values)
    setErrors(errs)
    if (Object.keys(errs).length) return
    const body = { title: values.title.trim(), description: values.description, link_url: values.link_url.trim() || null, image_id: values.image_id, sort_order: Number(values.sort_order || 0), status }
    setSaving(status)
    try {
      if (isNew) {
        const r = await submitOrQueue({ method: 'POST', path: '/projects', body, label: `Proyek "${body.title}"`, ownerId: user.id })
        if (r.queued) toast('Anda sedang offline. Proyek disimpan di perangkat dan dikirim saat online.', 'info')
        else toast(status === 'published' ? 'Proyek dipublikasikan.' : 'Draft disimpan.')
      } else {
        await api.projects.update(id, body)
        toast(status === 'published' ? 'Proyek dipublikasikan.' : 'Draft disimpan.')
      }
      nav('/admin/projects')
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.fields).length) setErrors(err.fields)
      else toast(err.name === 'NetworkError' ? 'Anda sedang offline. Perubahan pada proyek yang sudah ada belum bisa disimpan offline.' : err.message, 'error')
    } finally {
      setSaving(null)
    }
  }

  if (loading) return <Spinner />
  if (error) return <ErrorState error={error} onRetry={reload} backTo={{ to: '/admin/projects', label: 'Kembali ke daftar' }} />

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-display text-3xl font-bold">{isNew ? 'Tambah proyek' : 'Edit proyek'}</h1>
      {!isNew && <p className="mt-1"><Link to={`/u/${user.slug}/projects?preview=1`} className="text-sm underline underline-offset-4">Pratinjau halaman proyek</Link></p>}
      <form ref={formRef} noValidate onSubmit={(e) => e.preventDefault()} className="mt-6 space-y-6">
        <Field label="Judul" error={errors.title} required>
          {(p) => <input {...p} className="input" value={values.title} onChange={set('title')} maxLength={150} />}
        </Field>
        <div className="grid gap-6 sm:grid-cols-[2fr_1fr]">
          <Field label="Link proyek (opsional)" error={errors.link_url} hint="Contoh: https://github.com/nama/proyek">
            {(p) => <input {...p} type="url" inputMode="url" className="input" value={values.link_url} onChange={set('link_url')} maxLength={255} />}
          </Field>
          <Field label="Urutan" error={errors.sort_order} hint="Angka kecil tampil lebih dulu.">
            {(p) => <input {...p} type="number" min="0" max="9999" className="input" value={values.sort_order} onChange={set('sort_order')} />}
          </Field>
        </div>
        <ImagePicker legend="Gambar sampul (opsional)" value={values.image_id} onChange={(imageId) => setValues((v) => ({ ...v, image_id: imageId }))} />
        {errors.image_id && <p className="text-sm font-medium text-danger">{errors.image_id}</p>}
        <Field label="Deskripsi" error={errors.description} required hint="Mendukung teks tebal, daftar, tautan, dan gambar (Markdown).">
          {(p) => <MarkdownEditor value={values.description} onChange={(description) => setValues((v) => ({ ...v, description }))} inputProps={p} />}
        </Field>
        <SaveBar saving={saving} onSave={onSave} cancelTo="/admin/projects" wasPublished={currentStatus === 'published'} />
      </form>
    </div>
  )
}
