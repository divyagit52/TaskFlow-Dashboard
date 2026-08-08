import { Link } from 'react-router-dom'

function TaskItem({ task, onToggle, onEdit, onDelete, updating, deleting }) {
  const handleCheckboxClick = (e) => {
    e.stopPropagation()
    onToggle(task)
  }

  const handleEditClick = (e) => {
    e.stopPropagation()
    onEdit(task)
  }

  const handleDeleteClick = (e) => {
    e.stopPropagation()
    onDelete(task.id)
  }

  return (
    <li className={`task-item ${task.completed ? 'task-item-completed' : ''}`}>
      <div className="task-item-main">
        <button
          type="button"
          className="task-checkbox"
          onClick={handleCheckboxClick}
          aria-pressed={task.completed}
          aria-label={
            task.completed
              ? `Mark "${task.title}" as pending`
              : `Mark "${task.title}" as completed`
          }
          disabled={updating}
        >
          <span className={`task-checkbox-box ${task.completed ? 'checked' : ''}`}>
            {task.completed && (
              <svg
                viewBox="0 0 16 16"
                className="task-checkbox-icon"
                aria-hidden="true"
              >
                <path
                  d="M3 8.5L6.5 12L13 4.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </span>
        </button>

        <Link to={`/tasks/${task.id}`} className="task-content">
          <span className="task-title">{task.title}</span>
          <span className="task-meta">Task #{task.id}</span>
        </Link>
      </div>

      <div className="task-item-actions">
        <button
          type="button"
          className="btn btn-ghost task-action-btn"
          onClick={handleEditClick}
          disabled={updating || deleting}
          aria-label={`Edit task "${task.title}"`}
          title="Edit Task"
        >
          Edit
        </button>

        <button
          type="button"
          className="btn btn-danger task-delete"
          onClick={handleDeleteClick}
          disabled={deleting}
          aria-label={`Delete task "${task.title}"`}
        >
          {deleting ? 'Deleting...' : 'Delete'}
        </button>
      </div>
    </li>
  )
}

export default TaskItem
