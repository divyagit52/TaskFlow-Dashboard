import { useState } from 'react'

function AddTask({ onAdd, creating }) {
  const [title, setTitle] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    const trimmed = title.trim()
    if (!trimmed || creating) return
    onAdd(trimmed)
    setTitle('')
  }

  return (
    <form className="add-task" onSubmit={handleSubmit}>
      <label htmlFor="new-task-input" className="add-task-label">
        Add a new task
      </label>
      <div className="add-task-row">
        <input
          id="new-task-input"
          type="text"
          className="add-task-input"
          placeholder="Enter a new task..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          disabled={creating}
          autoComplete="off"
        />
        <button
          type="submit"
          className="btn btn-primary add-task-button"
          disabled={creating || !title.trim()}
        >
          {creating ? 'Adding...' : 'Add Task'}
        </button>
      </div>
    </form>
  )
}

export default AddTask
