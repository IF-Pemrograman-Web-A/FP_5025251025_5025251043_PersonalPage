import { api } from '../api/index.js'
import { useApi } from '../hooks/useApi.js'
import UploadButton from './UploadButton.jsx'

/** Pilih satu gambar dari pustaka media milik pemilik, atau unggah yang baru. */
export default function ImagePicker({ legend, value, onChange }) {
  const { data, loading, error, reload } = useApi(api.media.list, [])
  const options = [{ id: null, label: 'Tanpa gambar' }, ...(data ?? [])]

  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-semibold">{legend}</legend>
      {error && <p className="mb-2 text-sm text-danger" role="alert">{error.message}</p>}
      <div className="flex flex-wrap gap-3">
        {loading && <p className="text-sm text-muted" role="status">Memuat gambar…</p>}
        {!loading && options.map((m) => (
          <label key={m.id ?? 'none'} className="relative cursor-pointer">
            <input type="radio" name="image" className="peer sr-only" checked={(value ?? null) === m.id} onChange={() => onChange(m.id)} />
            {m.id === null ? (
              <span className="flex size-24 items-center justify-center rounded-lg border-2 border-dashed border-[#8b94a5] bg-white p-2 text-center text-xs peer-checked:border-solid peer-checked:border-ink peer-checked:ring-2 peer-checked:ring-ink peer-focus-visible:ring-4 peer-focus-visible:ring-ink">
                {m.label}
              </span>
            ) : (
              <img src={m.url} alt={m.original_name} className="size-24 rounded-lg border-2 border-transparent object-cover peer-checked:border-white peer-checked:ring-2 peer-checked:ring-ink peer-focus-visible:ring-4 peer-focus-visible:ring-ink" />
            )}
          </label>
        ))}
      </div>
      <div className="mt-3">
        <UploadButton onUploaded={(m) => { reload(); onChange(m.id) }}>Unggah gambar baru</UploadButton>
      </div>
    </fieldset>
  )
}
