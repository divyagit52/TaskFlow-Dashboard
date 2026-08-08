import TaskItem from './TaskItem'

function TaskList({ tasks, onToggle, onEdit, onDelete, updatingId, deletingId }) {
  return (
    <ul className="task-list">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onToggle={onToggle}
          onEdit={onEdit}
          onDelete={onDelete}
          updating={updatingId === task.id}
          deleting={deletingId === task.id}
        />
      ))}
    </ul>
  )
}

export default TaskList
