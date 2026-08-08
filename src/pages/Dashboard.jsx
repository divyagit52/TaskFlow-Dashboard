import { useState, useEffect, useCallback, useMemo } from 'react'
import Header from '../components/Header'
import AddTask from '../components/AddTask'
import SearchBar from '../components/SearchBar'
import TaskTabs from '../components/TaskTabs'
import TaskList from '../components/TaskList'
import Pagination from '../components/Pagination'
import EditTaskModal from '../components/EditTaskModal'
import ConfirmDialog from '../components/ConfirmDialog'
import LoadingState from '../components/LoadingState'
import ErrorState from '../components/ErrorState'
import EmptyState from '../components/EmptyState'
import { getTasks, createTask, updateTask, deleteTask } from '../services/taskApi'
import { taskStorage } from '../services/taskStorage'

function Dashboard() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [creating, setCreating] = useState(false)
  const [updatingId, setUpdatingId] = useState(null)
  const [deletingId, setDeletingId] = useState(null)
  const [actionError, setActionError] = useState(null)
  
  // Filtering & Search state
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTab, setActiveTab] = useState('all')

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  // Modal states
  const [editingTask, setEditingTask] = useState(null)
  const [editLoading, setEditLoading] = useState(false)
  const [confirm, setConfirm] = useState({ open: false, type: null, task: null })

  const fetchTasks = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      // Fetch initial set from API
      const apiData = await getTasks(20)
      // Merge with local storage mutations
      const merged = taskStorage.getMergedTasks(apiData)
      setTasks(merged)
    } catch {
      // If network fails, attempt loading purely from local storage if available
      const localData = taskStorage.getMergedTasks([])
      if (localData.length > 0) {
        setTasks(localData)
      } else {
        setError('Unable to load tasks. Please check your network connection and try again.')
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchTasks()
  }, [fetchTasks])

  // Counts based on total dataset
  const completedCount = useMemo(() => tasks.filter((t) => t.completed).length, [tasks])
  const activeCount = useMemo(() => tasks.length - completedCount, [tasks])

  const tabCounts = useMemo(
    () => ({ all: tasks.length, active: activeCount, completed: completedCount }),
    [tasks.length, activeCount, completedCount]
  )

  // Filter tasks by active tab and search query
  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      // Tab filter
      if (activeTab === 'active' && t.completed) return false
      if (activeTab === 'completed' && !t.completed) return false

      // Search filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim()
        return t.title.toLowerCase().includes(query)
      }

      return true
    })
  }, [tasks, activeTab, searchQuery])

  // Reset pagination when search query, tab, or page size changes
  useEffect(() => {
    setCurrentPage(1)
  }, [searchQuery, activeTab, pageSize])

  // Paginate tasks
  const totalPages = Math.ceil(filteredTasks.length / pageSize) || 1
  const paginatedTasks = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return filteredTasks.slice(start, start + pageSize)
  }, [filteredTasks, currentPage, pageSize])

  // CRUD Operations
  const handleAdd = useCallback(async (title) => {
    setCreating(true)
    setActionError(null)
    try {
      const created = await createTask(title)
      const newTask = {
        id: Date.now(), // Unique local ID
        title: created.title || title,
        completed: false,
        userId: 1,
      }
      taskStorage.saveAddedTask(newTask)
      setTasks((prev) => [newTask, ...prev])
    } catch {
      setActionError('Failed to create the task. Please try again.')
    } finally {
      setCreating(false)
    }
  }, [])

  const handleToggle = useCallback(async (task) => {
    setUpdatingId(task.id)
    setActionError(null)
    try {
      const updated = { ...task, completed: !task.completed }
      await updateTask(task.id, { completed: !task.completed })
      taskStorage.saveUpdatedTask(updated)
      setTasks((prev) =>
        prev.map((t) => (t.id === task.id ? updated : t))
      )
    } catch {
      setActionError('Failed to update task status. Please try again.')
    } finally {
      setUpdatingId(null)
    }
  }, [])

  const handleEditSave = useCallback(async (updatedTask) => {
    setEditLoading(true)
    setActionError(null)
    try {
      await updateTask(updatedTask.id, {
        title: updatedTask.title,
        completed: updatedTask.completed,
      })
      taskStorage.saveUpdatedTask(updatedTask)
      setTasks((prev) =>
        prev.map((t) => (t.id === updatedTask.id ? updatedTask : t))
      )
      setEditingTask(null)
    } catch {
      setActionError('Failed to save task updates. Please try again.')
    } finally {
      setEditLoading(false)
    }
  }, [])

  const handleDelete = useCallback(async (id) => {
    setDeletingId(id)
    setActionError(null)
    try {
      await deleteTask(id)
      taskStorage.saveDeletedTask(id)
      setTasks((prev) => prev.filter((t) => t.id !== id))
    } catch {
      setActionError('Failed to delete task. Please try again.')
    } finally {
      setDeletingId(null)
    }
  }, [])

  // Confirmations
  const requestToggle = useCallback((task) => {
    setConfirm({ open: true, type: 'toggle', task })
  }, [])

  const requestDelete = useCallback(
    (id) => {
      const task = tasks.find((t) => t.id === id)
      setConfirm({ open: true, type: 'delete', task })
    },
    [tasks]
  )

  const handleConfirm = useCallback(async () => {
    const { type, task } = confirm
    if (!task) return
    if (type === 'toggle') {
      await handleToggle(task)
    } else if (type === 'delete') {
      await handleDelete(task.id)
    }
    setConfirm({ open: false, type: null, task: null })
  }, [confirm, handleToggle, handleDelete])

  const handleCancelConfirm = useCallback(() => {
    setConfirm({ open: false, type: null, task: null })
  }, [])

  const confirmConfig = confirm.task
    ? confirm.type === 'toggle'
      ? {
          title: confirm.task.completed ? 'Mark as active?' : 'Mark as completed?',
          message: confirm.task.completed
            ? `"${confirm.task.title}" will be moved back to active tasks.`
            : `"${confirm.task.title}" will be marked as completed.`,
          confirmLabel: confirm.task.completed ? 'Mark Active' : 'Mark Completed',
          variant: 'primary',
          loading: updatingId === confirm.task.id,
        }
      : {
          title: 'Delete this task?',
          message: `"${confirm.task.title}" will be permanently removed. This action cannot be undone.`,
          confirmLabel: 'Delete',
          variant: 'danger',
          loading: deletingId === confirm.task.id,
        }
    : null

  const handleFocusAdd = useCallback(() => {
    const input = document.getElementById('new-task-input')
    if (input) input.focus()
  }, [])

  return (
    <div className="page">
      <Header completedCount={completedCount} />

      <main className="dashboard-main">
        <AddTask onAdd={handleAdd} creating={creating} />

        {actionError && (
          <div className="action-error" role="alert">
            <span>{actionError}</span>
            <button
              type="button"
              className="action-error-dismiss"
              onClick={() => setActionError(null)}
              aria-label="Dismiss error"
            >
              ×
            </button>
          </div>
        )}

        <section className="task-section" aria-label="Task list section">
          {loading ? (
            <LoadingState />
          ) : error ? (
            <ErrorState message={error} onRetry={fetchTasks} />
          ) : tasks.length === 0 ? (
            <EmptyState onAdd={handleFocusAdd} />
          ) : (
            <>
              <div className="task-controls-row">
                <SearchBar
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                />
                <TaskTabs
                  activeTab={activeTab}
                  onTabChange={setActiveTab}
                  counts={tabCounts}
                />
              </div>

              {filteredTasks.length === 0 ? (
                <div className="state state-empty-tab">
                  <p className="state-message">
                    {searchQuery
                      ? `No tasks match "${searchQuery}"`
                      : activeTab === 'active'
                      ? 'No active tasks remaining!'
                      : 'No completed tasks yet.'}
                  </p>
                </div>
              ) : (
                <>
                  <TaskList
                    tasks={paginatedTasks}
                    onToggle={requestToggle}
                    onEdit={setEditingTask}
                    onDelete={requestDelete}
                    updatingId={updatingId}
                    deletingId={deletingId}
                  />

                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    pageSize={pageSize}
                    totalItems={filteredTasks.length}
                    onPageChange={setCurrentPage}
                    onPageSizeChange={setPageSize}
                  />
                </>
              )}
            </>
          )}
        </section>
      </main>

      <EditTaskModal
        open={Boolean(editingTask)}
        task={editingTask}
        loading={editLoading}
        onSave={handleEditSave}
        onClose={() => setEditingTask(null)}
      />

      <ConfirmDialog
        open={confirm.open}
        title={confirmConfig?.title}
        message={confirmConfig?.message}
        confirmLabel={confirmConfig?.confirmLabel}
        variant={confirmConfig?.variant}
        loading={confirmConfig?.loading}
        onConfirm={handleConfirm}
        onCancel={handleCancelConfirm}
      />
    </div>
  )
}

export default Dashboard
