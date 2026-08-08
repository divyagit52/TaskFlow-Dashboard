function EmptyState({ onAdd }) {
  return (
    <div className="state state-empty">
      <span className="state-icon state-icon-empty" aria-hidden="true">+</span>
      <h3 className="state-title">No tasks yet</h3>
      <p className="state-message">Create your first task to get started.</p>
      {onAdd && (
        <button type="button" className="btn btn-primary" onClick={onAdd}>
          Add Task
        </button>
      )}
    </div>
  )
}

export default EmptyState
