import { useState, useEffect, useRef } from 'react'

function EditTaskModal({ open, task, loading, onSave, onClose }) {
  const [title, setTitle] = useState('')
  const [completed, setCompleted] = useState(false)
  const inputRef = useRef(null)

  useEffect(() => {
    if (task) {
      setTitle(task.title || '')
      setCompleted(!!task.completed)
    }
  }, [task])

  useEffect(() => {
    if (open && inputRef.current) {
      inputRef.current.focus()
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !loading) {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, loading, onClose])

  if (!open || !task) return null

  const handleSubmit = (e) => {
    e.preventDefault()
    const trimmed = title.trim()
    if (!trimmed || loading) return
    onSave({ ...task, title: trimmed, completed })
  }

  return (
    <div className="confirm-overlay" onClick={loading ? undefined : onClose}>
      <div
        className="edit-modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="edit-modal-header">
          <h3 id="edit-modal-title" className="edit-modal-heading">
            Edit Task #{task.id}
          </h3>
          <button
            type="button"
            className="edit-modal-close"
            onClick={onClose}
            disabled={loading}
            aria-label="Close modal"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="edit-modal-form">
          <div className="form-group">
            <label htmlFor="edit-task-title" className="form-label">
              Task Title
            </label>
            <input
              id="edit-task-title"
              ref={inputRef}
              type="text"
              className="add-task-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={loading}
              required
            />
          </div>

          <div className="form-group form-checkbox-group">
            <label htmlFor="edit-task-completed" className="form-checkbox-label">
              <input
                id="edit-task-completed"
                type="checkbox"
                checked={completed}
                onChange={(e) => setCompleted(e.target.checked)}
                disabled={loading}
                className="edit-checkbox-input"
              />
              <span>Mark as Completed</span>
            </label>
          </div>

          <div className="confirm-actions">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading || !title.trim()}
            >
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default EditTaskModal
