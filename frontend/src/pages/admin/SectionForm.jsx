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
import { slugify, validateSection } from '../../lib/validators.js'

const EMPTY = { title: '', slug: '', content: '', image_id: null, sort_order: '0' }

export default function SectionForm() {
  const { id } = useParams()
  const isNew = !id
  useTitle(isNew ? 'Tambah section' : 'Edit section')
  const nav = useNavigate()
  const toast = useToast()
  const { user } = useAuth()
  const formRef = useRef(null)
  const [values, setValues] = useState(EMPTY)
  const [slugTouched, setSlugTouched] = useState(!isNew)
  const [currentStatus, setCurrentStatus] = useState(null)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(null)

  const { data, loading, error, reload } = useApi(() => (isNew ? Promise.resolve(null) : api.sections.get(id)), [id])
  useEffect(() => {
    if (data) {
      setValues({ title: data.title, slug: data.slug, content: data.content, image_id: data.image_id, sort_order: String(data.sort_order) })
      setCurrentStatus(data.status)
    }
  }, [data])
  useEffect(() => {
    if (Object.keys(errors).length) formRef.current?.querySelector('[aria-invalid="true"]')?.focus()
  }, [errors])

  const set = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.value }))
  const onTitle = (e) => {
    const title = e.target.value
    setValues((v) => ({ ...v, title, slug: slugTouched ? v.slug : slugify(title) }))
  }

  async function onSave(status) {
    const errs = validateSection(values)
    setErrors(errs)
    if (Object.keys(errs).length) return
    const body = { title: values.title.trim(), slug: values.slug.trim(), content: values.content, image_id: values.image_id, sort_order: Number(values.sort_order || 0), status }
    setSaving(status)
    try {
      if (isNew) {
        const r = await submitOrQueue({ method: 'POST', path: '/sections', body, label: `Section "${body.title}"`, ownerId: user.id })
        if (r.queued) toast('Anda sedang offline. Section disimpan di perangkat dan dikirim saat online.', 'info')
        else toast(status === 'published' ? 'Section dipublikasikan.' : 'Draft disimpan.')
      } else {
        await api.sections.update(id, body)
        toast(status === 'published' ? 'Section dipublikasikan.' : 'Draft disimpan.')
      }
      nav('/admin/sections')
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.fields).length) setErrors(err.fields)
      else toast(err.name === 'NetworkError' ? 'Anda sedang offline. Perubahan pada section yang sudah ada belum bisa disimpan offline.' : err.message, 'error')
    } finally {
      setSaving(null)
    }
  }

  if (loading) return <Spinner />
  if (error) return <ErrorState error={error} onRetry={reload} backTo={{ to: '/admin/sections', label: 'Kembali ke daftar' }} />

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-display text-3xl font-bold">{isNew ? 'Tambah section' : 'Edit section'}</h1>
      {!isNew && <p className="mt-1"><Link to={`/u/${user.slug}?preview=1`} className="text-sm underline underline-offset-4">Pratinjau halaman saya</Link></p>}
      <form ref={formRef} noValidate onSubmit={(e) => e.preventDefault()} className="mt-6 space-y-6">
        <Field label="Judul" error={errors.title} required>
          {(p) => <input {...p} className="input" value={values.title} onChange={onTitle} maxLength={100} />}
        </Field>
        <div className="grid gap-6 sm:grid-cols-[2fr_1fr]">
          <Field label="Slug" error={errors.slug} required hint="Penanda unik di URL. Gunakan about, experience, skills, atau contact untuk bagian utama.">
            {(p) => <input {...p} className="input" value={values.slug} onChange={(e) => { setSlugTouched(true); set('slug')(e) }} maxLength={50} />}
          </Field>
          <Field label="Urutan" error={errors.sort_order} hint="Angka kecil tampil lebih dulu.">
            {(p) => <input {...p} type="number" min="0" max="9999" className="input" value={values.sort_order} onChange={set('sort_order')} />}
          </Field>
        </div>
        <ImagePicker legend="Gambar (opsional)" value={values.image_id} onChange={(imageId) => setValues((v) => ({ ...v, image_id: imageId }))} />
        {errors.image_id && <p className="text-sm font-medium text-danger">{errors.image_id}</p>}
        <Field label="Isi" error={errors.content} required hint="Mendukung teks tebal, daftar, tautan, dan gambar (Markdown).">
          {(p) => <MarkdownEditor value={values.content} onChange={(content) => setValues((v) => ({ ...v, content }))} inputProps={p} />}
        </Field>
        <SaveBar saving={saving} onSave={onSave} cancelTo="/admin/sections" wasPublished={currentStatus === 'published'} />
      </form>
    </div>
  )
}
