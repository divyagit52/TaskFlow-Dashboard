const BASE_URL = 'https://jsonplaceholder.typicode.com'

async function handleResponse(response) {
  if (!response.ok) {
    const errorText = await response.text().catch(() => '')
    throw new Error(`Request failed with status ${response.status}: ${errorText || response.statusText}`)
  }
  return response.json()
}

export async function getTasks(limit = 10) {
  const response = await fetch(`${BASE_URL}/todos?_limit=${limit}`)
  return handleResponse(response)
}

export async function getTask(id) {
  const response = await fetch(`${BASE_URL}/todos/${id}`)
  return handleResponse(response)
}

export async function createTask(title) {
  try {
    const response = await fetch(`${BASE_URL}/todos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=UTF-8',
      },
      body: JSON.stringify({
        title,
        completed: false,
        userId: 1,
      }),
    })
    return await handleResponse(response)
  } catch (err) {
    console.warn('API createTask failed, proceeding with local fallback:', err)
    return { id: Date.now(), title, completed: false, userId: 1 }
  }
}

export async function updateTask(id, data) {
  const numId = Number(id)
  // Local/Custom created task IDs (>= 201 or NaN) don't exist on JSONPlaceholder
  if (numId > 200 || Number.isNaN(numId)) {
    return Promise.resolve({ id, ...data })
  }

  try {
    const response = await fetch(`${BASE_URL}/todos/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json; charset=UTF-8',
      },
      body: JSON.stringify(data),
    })
    return await handleResponse(response)
  } catch (err) {
    console.warn(`API updateTask failed for ID ${id}, proceeding with local update:`, err)
    return { id, ...data }
  }
}

export async function deleteTask(id) {
  const numId = Number(id)
  if (numId > 200 || Number.isNaN(numId)) {
    return Promise.resolve({ id })
  }

  try {
    const response = await fetch(`${BASE_URL}/todos/${id}`, {
      method: 'DELETE',
    })
    return await handleResponse(response)
  } catch (err) {
    console.warn(`API deleteTask failed for ID ${id}, proceeding with local deletion:`, err)
    return { id }
  }
}
