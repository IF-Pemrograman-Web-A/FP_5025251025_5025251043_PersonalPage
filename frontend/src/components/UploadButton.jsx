import { useRef, useState } from 'react'
import { api } from '../api/index.js'
import { NetworkError } from '../api/client.js'
import { formatBytes } from '../lib/format.js'
import { useToast } from '../context/ToastContext.jsx'

const TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX = 2 * 1024 * 1024

export default function UploadButton({ onUploaded, children = 'Unggah gambar', variant = 'btn-secondary' }) {
  const input = useRef(null)
  const toast = useToast()
  const [busy, setBusy] = useState(false)

  async function onFile(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!TYPES.includes(file.type)) return toast('Format tidak didukung. Gunakan JPG, PNG, atau WebP.', 'error')
    if (file.size > MAX) return toast(`Ukuran ${formatBytes(file.size)} terlalu besar. Maksimal 2 MB.`, 'error')
    setBusy(true)
    try {
      const media = await api.media.upload(file)
      toast('Gambar berhasil diunggah.')
      onUploaded?.(media)
    } catch (err) {
      toast(err instanceof NetworkError ? 'Unggah gambar membutuhkan koneksi internet.' : err.fields?.file ?? err.message, 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <button type="button" className={`btn ${variant}`} onClick={() => input.current?.click()} disabled={busy} aria-busy={busy}>
        {busy ? 'Mengunggah…' : children}
      </button>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" hidden tabIndex={-1} onChange={onFile} />
    </>
  )
}
