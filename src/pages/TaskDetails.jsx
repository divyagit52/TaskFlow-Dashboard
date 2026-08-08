import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import LoadingState from '../components/LoadingState'
import ErrorState from '../components/ErrorState'
import EditTaskModal from '../components/EditTaskModal'
import { getTask, deleteTask, updateTask } from '../services/taskApi'
import { taskStorage } from '../services/taskStorage'

const PLACEHOLDER_DESCRIPTION =
  'This is a placeholder description for this task. JSONPlaceholder does not provide task descriptions, so this static text is displayed for demonstration.'

function TaskDetails() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [task, setTask] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [deleting, setDeleting] = useState(false)

  // Edit Modal state
  const [isEditing, setIsEditing] = useState(false)
  const [editLoading, setEditLoading] = useState(false)

  const fetchTask = useCallback(async () => {
    setLoading(true)
    setError(null)

    // Check local storage first
    const localTask = taskStorage.getTaskById(id)
    if (localTask) {
      setTask(localTask)
      setLoading(false)
      return
    }

    try {
      const data = await getTask(id)
      if (!data || data.id === undefined) {
        setError('This task could not be found.')
        setTask(null)
      } else {
        // Apply any local updates if exist
        const mergedTask = taskStorage.getTaskById(id, [data]) || data
        setTask(mergedTask)
      }
    } catch {
      setError('Unable to load task details. Please check connection and try again.')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    fetchTask()
  }, [fetchTask])

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await deleteTask(id)
      taskStorage.saveDeletedTask(id)
      navigate('/')
    } catch {
      setError('Failed to delete the task. Please try again.')
      setDeleting(false)
    }
  }

  const handleEditSave = async (updatedTask) => {
    setEditLoading(true)
    try {
      await updateTask(updatedTask.id, {
        title: updatedTask.title,
        completed: updatedTask.completed,
      })
      taskStorage.saveUpdatedTask(updatedTask)
      setTask(updatedTask)
      setIsEditing(false)
    } catch {
      setError('Failed to update task details.')
    } finally {
      setEditLoading(false)
    }
  }

  const handleBack = () => {
    navigate('/')
  }

  if (loading) {
    return (
      <div className="page">
        <div className="task-details-back-row">
          <Link to="/" className="task-details-back">
            ← Back
          </Link>
        </div>
        <LoadingState message="Loading task details..." />
      </div>
    )
  }

  if (error || !task) {
    return (
      <div className="page">
        <div className="task-details-back-row">
          <Link to="/" className="task-details-back">
            ← Back
          </Link>
        </div>
        <ErrorState
          message={error || 'This task could not be found.'}
          onRetry={fetchTask}
          retryLabel="Retry"
        />
      </div>
    )
  }

  const completed = task.completed === true

  return (
    <div className="page">
      <div className="task-details-back-row">
        <button type="button" className="task-details-back" onClick={handleBack}>
          ← Back to Dashboard
        </button>
      </div>

      <div className="task-details-card">
        <div className="task-details-header-row">
          <div>
            <h1 className="task-details-heading">Task Details</h1>
            <span className="task-details-id">Task #{task.id}</span>
          </div>

          <div className="task-details-actions">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setIsEditing(true)}
            >
              Edit Task
            </button>
            <button
              type="button"
              className="btn btn-danger task-details-delete"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? 'Deleting...' : 'Delete Task'}
            </button>
          </div>
        </div>

        <dl className="task-details-grid">
          <div className="task-details-field">
            <dt className="task-details-label">Title</dt>
            <dd className="task-details-value">{task.title}</dd>
          </div>

          <div className="task-details-field">
            <dt className="task-details-label">User ID</dt>
            <dd className="task-details-value">{task.userId || 1}</dd>
          </div>

          <div className="task-details-field">
            <dt className="task-details-label">Status</dt>
            <dd className="task-details-value">
              <span
                className={`status-badge ${completed ? 'status-completed' : 'status-pending'}`}
              >
                {completed ? 'Completed' : 'Pending'}
              </span>
            </dd>
          </div>

          <div className="task-details-field">
            <dt className="task-details-label">Description</dt>
            <dd className="task-details-value">{PLACEHOLDER_DESCRIPTION}</dd>
          </div>
        </dl>
      </div>

      <EditTaskModal
        open={isEditing}
        task={task}
        loading={editLoading}
        onSave={handleEditSave}
        onClose={() => setIsEditing(false)}
      />
    </div>
  )
}

export default TaskDetails
