import { request } from './client.js'

export const api = {
  profiles: {
    list: () => request('GET', '/profiles'),
    show: (slug, { preview = false } = {}) => request('GET', `/profiles/${slug}`, { params: preview ? { preview: 1 } : undefined }),
    sendMessage: (slug, body) => request('POST', `/profiles/${slug}/messages`, { body }),
  },
  auth: {
    me: () => request('GET', '/auth/me'),
    login: (username, password) => request('POST', '/auth/login', { body: { username, password } }),
    logout: () => request('POST', '/auth/logout', { body: {} }),
  },
  dashboard: { get: () => request('GET', '/dashboard') },
  sections: {
    list: () => request('GET', '/sections'),
    get: (id) => request('GET', `/sections/${id}`),
    update: (id, body) => request('PUT', `/sections/${id}`, { body }),
    remove: (id) => request('DELETE', `/sections/${id}`),
  },
  projects: {
    list: () => request('GET', '/projects'),
    get: (id) => request('GET', `/projects/${id}`),
    update: (id, body) => request('PUT', `/projects/${id}`, { body }),
    remove: (id) => request('DELETE', `/projects/${id}`),
  },
  media: {
    list: () => request('GET', '/media'),
    upload: (file) => {
      const form = new FormData()
      form.append('file', file)
      return request('POST', '/media', { form })
    },
    remove: (id) => request('DELETE', `/media/${id}`),
  },
  messages: {
    list: () => request('GET', '/messages'),
    setRead: (id, is_read) => request('PATCH', `/messages/${id}`, { body: { is_read } }),
    remove: (id) => request('DELETE', `/messages/${id}`),
  },
}
