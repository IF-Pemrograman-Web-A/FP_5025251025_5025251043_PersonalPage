import { createContext, useCallback, useContext, useRef, useState } from 'react'
import Modal from '../components/Modal.jsx'

const ConfirmCtx = createContext(async () => false)

/** confirm({ title, message, confirmLabel, danger }) -> Promise<boolean> */
export function ConfirmProvider({ children }) {
  const [opts, setOpts] = useState(null)
  const resolver = useRef(null)

  const confirm = useCallback(
    (o) =>
      new Promise((resolve) => {
        resolver.current = resolve
        setOpts(o)
      }),
    [],
  )
  const close = (value) => {
    resolver.current?.(value)
    resolver.current = null
    setOpts(null)
  }

  return (
    <ConfirmCtx.Provider value={confirm}>
      {children}
      <Modal open={!!opts} onClose={() => close(false)} title={opts?.title ?? ''}>
        <p>{opts?.message}</p>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" autoFocus className="btn btn-secondary" onClick={() => close(false)}>Batal</button>
          <button type="button" className={`btn ${opts?.danger ? 'btn-danger' : 'btn-primary'}`} onClick={() => close(true)}>
            {opts?.confirmLabel ?? 'Ya, lanjutkan'}
          </button>
        </div>
      </Modal>
    </ConfirmCtx.Provider>
  )
}

export const useConfirm = () => useContext(ConfirmCtx)
