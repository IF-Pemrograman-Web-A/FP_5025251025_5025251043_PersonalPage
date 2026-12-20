import { api } from '../../api/index.js'
import ResourceList from './ResourceList.jsx'

export default function ProjectsList() {
  return (
    <ResourceList
      title="Proyek portofolio"
      noun="proyek"
      basePath="/admin/projects"
      load={api.projects.list}
      remove={api.projects.remove}
      previewPath={(u) => `/u/${u.slug}/projects?preview=1`}
    />
  )
}
