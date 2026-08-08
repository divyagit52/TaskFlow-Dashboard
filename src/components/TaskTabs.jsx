function TaskTabs({ activeTab, onTabChange, counts }) {
  const tabs = [
    { key: 'all', label: 'All', count: counts.all },
    { key: 'active', label: 'Active', count: counts.active },
    { key: 'completed', label: 'Completed', count: counts.completed },
  ]

  return (
    <div className="task-tabs" role="tablist" aria-label="Filter tasks">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          type="button"
          role="tab"
          aria-selected={activeTab === tab.key}
          className={`task-tab ${activeTab === tab.key ? 'task-tab-active' : ''}`}
          onClick={() => onTabChange(tab.key)}
        >
          <span className="task-tab-label">{tab.label}</span>
          <span className="task-tab-count">{tab.count}</span>
        </button>
      ))}
    </div>
  )
}

export default TaskTabs
