import { useLayoutEffect, useRef, useState } from 'react'
import { api } from '../api/index.js'
import { insertImage, insertLink, toggleList, wrapSelection } from '../lib/markdownEdit.js'
import { useApi } from '../hooks/useApi.js'
import Markdown from './Markdown.jsx'
import Modal from './Modal.jsx'

/** Editor Markdown: tebal, daftar, tautan, gambar, dengan tab Tulis/Pratinjau. */
export default function MarkdownEditor({ value, onChange, inputProps }) {
  const ref = useRef(null)
  const [tab, setTab] = useState('write')
  const [linkOpen, setLinkOpen] = useState(false)
  const [imageOpen, setImageOpen] = useState(false)
  const [linkUrl, setLinkUrl] = useState('https://')
  const range = useRef({ start: 0, end: 0 })

  // Textarea tetap menyimpan seleksinya walau fokus pindah ke tombol toolbar.
  // Seleksi baru diterapkan setelah render (useLayoutEffect) agar tidak berebut dengan ketikan.
  const pendingSelection = useRef(null)
  const apply = (fn) => {
    const el = ref.current
    const start = el?.selectionStart ?? range.current.start
    const end = el?.selectionEnd ?? range.current.end
    const r = fn(value, start, end)
    pendingSelection.current = { start: r.start, end: r.end }
    onChange(r.value)
  }
  useLayoutEffect(() => {
    const sel = pendingSelection.current
    if (sel && ref.current) {
      ref.current.focus()
      ref.current.setSelectionRange(sel.start, sel.end)
      pendingSelection.current = null
    }
  }, [value])

  const remember = () => {
    const el = ref.current
    if (el) range.current = { start: el.selectionStart, end: el.selectionEnd }
  }

  const tools = [
    { label: 'Tebal', className: 'font-bold', run: () => apply((v, s, e) => wrapSelection(v, s, e, '**')) },
    { label: 'Daftar', run: () => apply(toggleList) },
    { label: 'Tautan', run: () => { remember(); setLinkOpen(true) } },
    { label: 'Gambar', run: () => { remember(); setImageOpen(true) } },
  ]

  return (
    <div className="rounded-lg border border-[#8b94a5] bg-white">
      <div className="flex flex-wrap items-center gap-1 border-b border-line p-2">
        <div role="toolbar" aria-label="Format teks" className="flex flex-wrap gap-1">
          {tools.map((t) => (
            <button key={t.label} type="button" className={`btn btn-secondary px-3 ${t.className ?? ''}`} onClick={t.run} disabled={tab !== 'write'}>
              {t.label}
            </button>
          ))}
        </div>
        <div role="group" aria-label="Mode editor" className="ml-auto flex gap-1">
          {[['write', 'Tulis'], ['preview', 'Pratinjau']].map(([key, label]) => (
            <button key={key} type="button" aria-pressed={tab === key} onClick={() => setTab(key)} className={`btn ${tab === key ? 'btn-primary' : 'btn-ghost'}`}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'write' ? (
        <textarea
          ref={ref}
          {...inputProps}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={12}
          className="block w-full resize-y rounded-b-lg bg-white p-3 font-mono text-sm leading-relaxed text-ink"
        />
      ) : (
        <div className="min-h-48 p-4" aria-live="polite">
          {value.trim() ? <Markdown>{value}</Markdown> : <p className="text-muted">Belum ada isi untuk dipratinjau.</p>}
        </div>
      )}

      <Modal open={linkOpen} onClose={() => setLinkOpen(false)} title="Sisipkan tautan">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            e.stopPropagation()
            apply((v, s, en) => insertLink(v, s, en, linkUrl.trim()))
            setLinkOpen(false)
          }}
        >
          <label htmlFor="link-url" className="mb-1.5 block text-sm font-semibold">Alamat tautan</label>
          <input id="link-url" type="url" required className="input" value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} autoFocus />
          <p className="mt-1.5 text-sm text-muted">Teks yang Anda blok akan menjadi teks tautan.</p>
          <div className="mt-5 flex justify-end gap-2">
            <button type="button" className="btn btn-secondary" onClick={() => setLinkOpen(false)}>Batal</button>
            <button type="submit" className="btn btn-primary">Sisipkan tautan</button>
          </div>
        </form>
      </Modal>

      <Modal open={imageOpen} onClose={() => setImageOpen(false)} title="Sisipkan gambar">
        <ImageChooser
          onPick={(m) => {
            apply((v, s, e) => insertImage(v, s, e, m.original_name.replace(/\.[^.]+$/, ''), m.url))
            setImageOpen(false)
          }}
        />
        <div className="mt-5 flex justify-end">
          <button type="button" className="btn btn-secondary" onClick={() => setImageOpen(false)}>Tutup</button>
        </div>
      </Modal>
    </div>
  )
}

function ImageChooser({ onPick }) {
  const { data, loading, error } = useApi(api.media.list, [])
  if (loading) return <p className="text-muted" role="status">Memuat gambar…</p>
  if (error) return <p className="text-danger" role="alert">{error.message}</p>
  if (!data.length) return <p>Belum ada gambar. Unggah dulu lewat menu Media.</p>
  return (
    <ul className="grid max-h-80 grid-cols-3 gap-2 overflow-y-auto">
      {data.map((m) => (
        <li key={m.id}>
          <button type="button" onClick={() => onPick(m)} className="block w-full overflow-hidden rounded-lg border border-line hover:border-ink">
            <img src={m.url} alt="" className="aspect-square w-full object-cover" />
            <span className="block truncate px-1.5 py-1 text-xs">{m.original_name}</span>
          </button>
        </li>
      ))}
    </ul>
  )
}
