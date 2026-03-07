import { createContext, useContext, useMemo, useState } from 'react'
import './styles/ErrorPopup.css'

const ErrorPopupContext = createContext({ showError: () => {} })

function ErrorPopup({ error, onClose }) {
  if (!error) return null

  return (
    <div className="error-popup-backdrop" onClick={onClose}>
      <div className={`error-popup error-${error.type || 'unknown'}`} onClick={e => e.stopPropagation()}>
        <div className="error-popup-head">
          <h3>{error.title || 'Error'}</h3>
          <button type="button" className="error-popup-close" onClick={onClose}>×</button>
        </div>
        <p className="error-popup-body">{error.message || 'Something went wrong.'}</p>
      </div>
    </div>
  )
}

export function ErrorPopupProvider({ children }) {
  const [error, setError] = useState(null)

  const contextValue = useMemo(() => ({
    showError: payload => setError(payload),
    clearError: () => setError(null),
  }), [])

  return (
    <ErrorPopupContext.Provider value={contextValue}>
      {children}
      <ErrorPopup error={error} onClose={() => setError(null)} />
    </ErrorPopupContext.Provider>
  )
}

export function useErrorPopup() {
  return useContext(ErrorPopupContext)
}
