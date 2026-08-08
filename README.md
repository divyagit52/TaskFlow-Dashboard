# TaskFlow Dashboard

A high-performance, responsive, state-of-the-art Task Management Dashboard built with **React**, **React Router DOM**, and **Plain CSS**. 

TaskFlow allows users to view, create, edit, toggle, search, paginate, and delete tasks seamlessly with API integration and real-time local persistence.

---

## Features

- **Dashboard Header & Branding**: Logo, brand title, live completed task counter, and Dark/Light Mode theme toggle.
- **Task List & Pagination**: Interactive list with configurable page size (5, 10, 20 per page), page numbers, and Next/Prev controls.
- **Search & Quick Filtering**: Real-time title search input and status tabs (**All**, **Active**, **Completed**) with live task counts.
- **Full CRUD Operations**:
  - **Create**: Add new tasks with inline loading state and input validation.
  - **Read**: View task list on Dashboard and inspect detailed task view at `/tasks/:id`.
  - **Update / Edit**: Full title renaming and completion status updates via dedicated Edit Modal (on both Dashboard & Task Details page).
  - **Delete**: Confirmation modal and immediate UI removal from list or details view.
- **Persistence & API Mock Integration**: Merges JSONPlaceholder server requests (`GET`, `POST`, `PATCH`, `DELETE`) with `localStorage` so user modifications persist across browser reloads.
- **404 Resolution for New Tasks**: Newly created tasks (e.g. ID `201` or timestamp IDs) load without error on `/tasks/:id` via local fallback cache.
- **States & Accessibility**: Built-in Loading spinner, Error states with Retry capability, Empty states, keyboard shortcuts (`Escape` to close modals), and high-contrast ARIA attributes.
- **Responsive Layout**: Designed for mobile devices (320px+), tablets (560px-768px), and desktops (920px+).

---

## Tech Stack

- **React 18** (`useState`, `useEffect`, `useCallback`, `useMemo`, `useRef`)
- **React Router DOM v6** (`BrowserRouter`, `Routes`, `Route`, `useParams`, `useNavigate`, `Link`)
- **Plain CSS** (Custom CSS Design Tokens, CSS Grid & Flexbox, Light/Dark theme modes)
- **JavaScript (ES6+)**
- **Fetch API**
- **JSONPlaceholder REST API** (`https://jsonplaceholder.typicode.com`)

---

## Installation & Setup

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Run Development Server**:
   ```bash
   npm run dev
   ```

3. **Build for Production**:
   ```bash
   npm run build
   ```

---

## API Endpoints Integration

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/todos?_limit=10` | Fetch initial todo items |
| `GET` | `/todos/{id}` | Fetch individual todo item details |
| `POST` | `/todos` | Create a new task |
| `PATCH` | `/todos/{id}` | Update task title or completed status |
| `DELETE` | `/todos/{id}` | Delete a task |

*Note: Because JSONPlaceholder is a mock REST API, network calls return 200/201 responses but do not mutate remote server databases. TaskFlow uses `taskStorage.js` to ensure all user mutations persist in `localStorage` across page reloads.*

---

## Project Structure

```text
src/
  components/
    Header.jsx          Top bar with logo, completed counter, and Dark/Light theme toggle
    AddTask.jsx         New task form with input validation and loading state
    SearchBar.jsx       Live search bar with clear button
    TaskTabs.jsx        Filter tabs (All / Active / Completed) with item counts
    TaskList.jsx        Renders TaskItem components
    TaskItem.jsx        Individual task row with checkbox, title link, edit & delete buttons
    Pagination.jsx      Page navigation and limit per page selector (5, 10, 20)
    EditTaskModal.jsx   Modal form to edit task title and completion status
    ConfirmDialog.jsx   Confirmation modal for toggle and delete actions
    LoadingState.jsx    Loading spinner and message
    ErrorState.jsx      Error display with Retry action
    EmptyState.jsx      Empty list state with quick Add Task prompt

  pages/
    Dashboard.jsx       Main dashboard page combining all components and state logic
    TaskDetails.jsx     Detailed task view at /tasks/:id with edit, delete, and back actions

  services/
    taskApi.js          Fetch API wrappers for all REST endpoints
    taskStorage.js      LocalStorage layer to persist local creations, edits, and deletes

  styles/
    global.css          Design tokens, CSS variables, Dark Mode styles, button resets
    dashboard.css       Dashboard layout, search, tabs, task list, modal & pagination styles
    task-details.css    Task details page grid layout and status badges

  App.jsx               Route definitions (/ and /tasks/:id)
  main.jsx              App root with BrowserRouter
  index.css             Global resets
```
