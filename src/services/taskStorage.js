const STORAGE_KEY = 'taskflow_storage_v1'

function getStorageData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { added: [], updated: {}, deleted: [] }
    return JSON.parse(raw)
  } catch (err) {
    console.error('Failed to read from localStorage:', err)
    return { added: [], updated: {}, deleted: [] }
  }
}

function saveStorageData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch (err) {
    console.error('Failed to save to localStorage:', err)
  }
}

export const taskStorage = {
  getMergedTasks(apiTasks = []) {
    const { added, updated, deleted } = getStorageData()
    const deletedSet = new Set(deleted)

    const processedApiTasks = apiTasks
      .filter((t) => !deletedSet.has(t.id))
      .map((t) => (updated[t.id] ? { ...t, ...updated[t.id] } : t))

    const processedAdded = added
      .filter((t) => !deletedSet.has(t.id))
      .map((t) => (updated[t.id] ? { ...t, ...updated[t.id] } : t))

    return [...processedAdded, ...processedApiTasks]
  },

  getTaskById(id, apiTasks = []) {
    const numId = Number(id)
    const { added, updated, deleted } = getStorageData()
    if (deleted.includes(numId)) return null

    const foundAdded = added.find((t) => Number(t.id) === numId)
    if (foundAdded) {
      return updated[numId] ? { ...foundAdded, ...updated[numId] } : foundAdded
    }

    const foundApi = apiTasks.find((t) => Number(t.id) === numId)
    if (foundApi) {
      return updated[numId] ? { ...foundApi, ...updated[numId] } : foundApi
    }

    if (updated[numId]) {
      return {
        id: numId,
        title: updated[numId].title || 'Task',
        completed: !!updated[numId].completed,
        userId: 1,
        ...updated[numId],
      }
    }

    return null
  },

  saveAddedTask(newTask) {
    const data = getStorageData()
    data.added = [newTask, ...data.added]
    saveStorageData(data)
  },

  saveUpdatedTask(task) {
    const data = getStorageData()
    const numId = Number(task.id)

    const addedIndex = data.added.findIndex((t) => Number(t.id) === numId)
    if (addedIndex !== -1) {
      data.added[addedIndex] = { ...data.added[addedIndex], ...task }
    } else {
      data.updated[numId] = { ...(data.updated[numId] || {}), ...task }
    }
    saveStorageData(data)
  },

  saveDeletedTask(id) {
    const data = getStorageData()
    const numId = Number(id)
    data.added = data.added.filter((t) => Number(t.id) !== numId)
    if (!data.deleted.includes(numId)) {
      data.deleted.push(numId)
    }
    delete data.updated[numId]
    saveStorageData(data)
  },

  clearStorage() {
    localStorage.removeItem(STORAGE_KEY)
  },
}
