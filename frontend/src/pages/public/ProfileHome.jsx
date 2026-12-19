import { useOutletContext } from 'react-router-dom'
import EmptyNote from '../../components/EmptyNote.jsx'
import Markdown from '../../components/Markdown.jsx'
import StatusBadge from '../../components/StatusBadge.jsx'

export default function ProfileHome() {
  const { data } = useOutletContext()
  const sections = data.sections.filter((s) => s.slug !== 'contact')
  const about = sections.find((s) => s.slug === 'about')
  const rest = sections.filter((s) => s !== about)

  if (!sections.length) return <EmptyNote>Belum ada konten yang dipublikasikan.</EmptyNote>

  return (
    <div className="space-y-14">
      {about && (
        <section aria-labelledby={`s-${about.id}`} className="flex flex-col gap-6 sm:flex-row">
          {about.image_url && <img src={about.image_url} alt={`Foto ${data.profile.display_name}`} className="size-44 shrink-0 rounded-3xl object-cover" />}
          <div className="max-w-prose">
            <h2 id={`s-${about.id}`} className="font-display text-3xl font-bold">{about.title} {data.preview && about.status === 'draft' && <StatusBadge status="draft" />}</h2>
            <Markdown className="mt-3 text-lg">{about.content}</Markdown>
          </div>
        </section>
      )}
      {rest.map((s) => (
        <section key={s.id} aria-labelledby={`s-${s.id}`} className="max-w-prose">
          <h2 id={`s-${s.id}`} className="font-display text-2xl font-bold">
            {s.title} {data.preview && s.status === 'draft' && <StatusBadge status="draft" />}
          </h2>
          {s.image_url && <img src={s.image_url} alt={s.title} className="mt-4 max-h-72 rounded-2xl object-cover" loading="lazy" />}
          <Markdown className="mt-3" variant={s.slug === 'skills' ? 'chips' : undefined}>{s.content}</Markdown>
        </section>
      ))}
    </div>
  )
}
