import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api } from '../api/index.js'
import { NetworkError } from '../api/client.js'

const AuthCtx = createContext(null)
const KEY = 'pp_user'

const readCached = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY) || 'null')
  } catch {
    return null
  }
}
const writeCached = (user) => {
  try {
    user ? localStorage.setItem(KEY, JSON.stringify(user)) : localStorage.removeItem(KEY)
  } catch {
    /* penyimpanan tidak tersedia */
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    api.auth
      .me()
      .then((u) => {
        if (!alive) return
        setUser(u)
        writeCached(u)
      })
      .catch((e) => {
        if (!alive) return
        // Offline: pakai data pengguna terakhir agar form tetap bisa dibuka (data diantrekan).
        setUser(e instanceof NetworkError ? readCached() : null)
      })
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
  }, [])

  const login = useCallback(async (username, password) => {
    const u = await api.auth.login(username, password)
    setUser(u)
    writeCached(u)
    return u
  }, [])

  const logout = useCallback(async () => {
    try {
      await api.auth.logout()
    } finally {
      setUser(null)
      writeCached(null)
    }
  }, [])

  const value = useMemo(() => ({ user, loading, login, logout }), [user, loading, login, logout])
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>
}

export const useAuth = () => useContext(AuthCtx)
