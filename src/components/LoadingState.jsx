function LoadingState({ message = 'Loading tasks...' }) {
  return (
    <div className="state state-loading" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <p className="state-message">{message}</p>
    </div>
  )
}

export default LoadingState
