import { useOutletContext } from 'react-router-dom'
import EmptyNote from '../../components/EmptyNote.jsx'
import Markdown from '../../components/Markdown.jsx'
import StatusBadge from '../../components/StatusBadge.jsx'
import { useTitle } from '../../hooks/useApi.js'

export default function ProfileProjects() {
  const { data } = useOutletContext()
  useTitle(`Proyek ${data.profile.display_name}`)
  return (
    <section aria-labelledby="projects-title">
      <h2 id="projects-title" className="font-display text-3xl font-bold">Proyek</h2>
      {data.projects.length === 0 ? (
        <div className="mt-6"><EmptyNote>Belum ada proyek yang dipublikasikan.</EmptyNote></div>
      ) : (
        <ul className="mt-6 grid gap-6 sm:grid-cols-2">
          {data.projects.map((p) => (
            <li key={p.id}>
              <article className="card flex h-full flex-col overflow-hidden">
                {p.image_url ? (
                  <img src={p.image_url} alt={`Tampilan proyek ${p.title}`} className="aspect-video w-full object-cover" loading="lazy" />
                ) : (
                  <div className="aspect-video w-full bg-[var(--accent)]/10" aria-hidden="true" />
                )}
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-display text-xl font-bold">{p.title} {data.preview && p.status === 'draft' && <StatusBadge status="draft" />}</h3>
                  <Markdown className="mt-2 flex-1 text-[0.97rem]">{p.description}</Markdown>
                  {p.link_url && (
                    <a href={p.link_url} target="_blank" rel="noopener noreferrer" className="btn btn-accent mt-4 self-start">
                      Lihat proyek<span className="sr-only"> {p.title} (buka di tab baru)</span>
                    </a>
                  )}
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
