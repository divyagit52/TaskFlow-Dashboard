import { Routes, Route } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import TaskDetails from './pages/TaskDetails'
import './styles/global.css'
import './styles/dashboard.css'
import './styles/task-details.css'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/tasks/:id" element={<TaskDetails />} />
    </Routes>
  )
}

export default App
