import { api } from '../../api/index.js'
import ResourceList from './ResourceList.jsx'

export default function SectionsList() {
  return (
    <ResourceList
      title="Section halaman"
      noun="section"
      basePath="/admin/sections"
      load={api.sections.list}
      remove={api.sections.remove}
      previewPath={(u) => `/u/${u.slug}?preview=1`}
      extraColumn={{ header: 'Slug', render: (r) => r.slug }}
    />
  )
}
