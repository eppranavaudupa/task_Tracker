const API_BASE = ''; 

const endpoints = {
  tasks: (id='') => `${API_BASE}/api/tasks${id ? '/' + id : ''}`,
  users: () => `${API_BASE}/api/users`
}

let state = {
  users: [],
  tasks: [],
  currentUserId: '', 
  filter: 'all',
  selectedTaskId: null
}

const $ = (sel) => document.querySelector(sel)
const $all = (sel) => document.querySelectorAll(sel)
const tasksContainer = $('#tasks-container')
const assigneeSelect = $('#assignee-select')
const meSelect = $('#me-select')
const filters = $all('.filter')
const detailSection = $('#detail-section')
const taskDetail = $('#task-detail')

async function apiGet(url) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`GET ${url} failed ${res.status}`)
  return res.json()
}
async function apiPost(url, data) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  if (!res.ok) throw new Error(`POST ${url} failed ${res.status}`)
  return res.json()
}
async function apiPatch(url, data) {
  const res = await fetch(url, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  if (res.status === 204 || res.status === 200) return res.json().catch(()=>null)
  if (!res.ok) throw new Error(`PATCH ${url} failed ${res.status}`)
  return res.json()
}
async function apiDelete(url) {
  const res = await fetch(url, { method: 'DELETE' })
  if (!res.ok) throw new Error(`DELETE ${url} failed ${res.status}`)
  return res.json().catch(()=>null)
}

async function loadUsers() {
  try {
    const users = await apiGet(endpoints.users())
    state.users = users
  } catch (e) {
    console.error('loadUsers error', e)
    state.users = []
  }
  renderUserSelects()
}

function renderUserSelects() {
  assigneeSelect.innerHTML = '<option value="">Unassigned</option>'
  meSelect.innerHTML = '<option value="">Act as (for "Assigned to me")</option>'
  state.users.forEach(u => {
    const opt = `<option value="${u._id}">${escapeHtml(u.name)}</option>`
    assigneeSelect.insertAdjacentHTML('beforeend', opt)
    meSelect.insertAdjacentHTML('beforeend', opt)
  })
}

async function loadTasks() {
  try {
    const tasks = await apiGet(endpoints.tasks())
    state.tasks = tasks
  } catch (e) {
    console.error('loadTasks error', e)
    state.tasks = []
  }
  renderTasks()
}

function renderTasks() {
  const filter = state.filter
  const currentUserId = state.currentUserId
  let list = state.tasks.slice()

  if (filter === 'assignedToMe' && currentUserId) {
    list = list.filter(t => t.assigneeId && t.assigneeId === currentUserId)
  } else if (filter === 'completed') {
    list = list.filter(t => t.status === 'done')
  }

  if (list.length === 0) {
    tasksContainer.innerHTML = '<div class="muted">No tasks found.</div>'
    return
  }

  tasksContainer.innerHTML = ''
  list.forEach(t => {
    const assigneeName = t.assignee ? escapeHtml(t.assignee.name) : '<span class="muted">Unassigned</span>'
    const due = t.dueDate ? `Due: ${t.dueDate.substring(0,10)}` : ''
    const statusBadgeClass = t.status === 'todo' ? 'badge todo' : t.status === 'in-progress' ? 'badge inprogress' : 'badge done'
    const el = document.createElement('div')
    el.className = 'task'
    el.innerHTML = `
      <div class="main">
        <div style="display:flex; gap:10px; align-items:center;">
          <div style="min-width:8rem;"><strong>${escapeHtml(t.title)}</strong></div>
          <div class="${statusBadgeClass}">${escapeHtml(statusLabel(t.status))}</div>
        </div>
        <div class="muted" style="font-size:13px">${escapeHtml(t.description || '')}</div>
        <div class="muted" style="font-size:13px">${assigneeName} ${due ? ' · ' + due : ''}</div>
      </div>
      <div style="display:flex; flex-direction:column; gap:6px; align-items:flex-end;">
        <button class="btn small" data-id="${t._id}" data-action="detail">Details</button>
        <select data-id="${t._id}" class="assignee-dropdown">
          <option value="">Unassigned</option>
          ${state.users.map(u => `<option value="${u._id}" ${t.assigneeId === u._id ? 'selected' : ''}>${escapeHtml(u.name)}</option>`).join('')}
        </select>
      </div>
    `
    tasksContainer.appendChild(el)

    el.querySelector('[data-action="detail"]').addEventListener('click', () => {
      showTaskDetail(t._id)
    })

    const sel = el.querySelector('.assignee-dropdown')
    sel.addEventListener('change', async (e) => {
      const newAssignee = e.target.value || null
      try {
        await apiPatch(endpoints.tasks(t._id), { assigneeId: newAssignee })
        await loadTasks()
      } catch (err) {
        alert('Failed to change assignee')
        console.error(err)
      }
    })
  })
}

async function showTaskDetail(id) {
  try {
    const t = await apiGet(endpoints.tasks(id))
    state.selectedTaskId = id
    detailSection.style.display = 'block'
    renderTaskDetail(t)
  } catch (e) {
    alert('Failed to load task detail')
    console.error(e)
  }
}

function renderTaskDetail(t) {
  const assigneeName = t.assignee ? escapeHtml(t.assignee.name) : 'Unassigned'
  taskDetail.innerHTML = `
    <p><strong>${escapeHtml(t.title)}</strong></p>
    <p class="muted">${escapeHtml(t.description || '')}</p>
    <p>Assignee: ${assigneeName}</p>
    <p>Due: ${t.dueDate ? t.dueDate.substring(0,10) : '—'}</p>
    <p>Status: 
      <select id="status-select">
        <option value="todo" ${t.status === 'todo' ? 'selected' : ''}>To Do</option>
        <option value="in-progress" ${t.status === 'in-progress' ? 'selected' : ''}>In Progress</option>
        <option value="done" ${t.status === 'done' ? 'selected' : ''}>Done</option>
      </select>
    </p>
    <div class="row">
      <button id="save-status" class="btn primary">Save</button>
      <button id="delete-task" class="btn danger">Delete</button>
      <button id="close-detail" class="btn">Close</button>
    </div>
  `

  $('#save-status').addEventListener('click', async () => {
    const newStatus = $('#status-select').value
    try {
      await apiPatch(endpoints.tasks(t._id), { status: newStatus })
      await loadTasks()
      showTemporaryMessage('Status updated')
      showTaskDetail(t._id)
    } catch (err) {
      alert('Failed to update status')
    }
  })

  $('#delete-task').addEventListener('click', async () => {
    if (!confirm('Delete this task?')) return
    try {
      await apiDelete(endpoints.tasks(t._id))
      state.selectedTaskId = null
      detailSection.style.display = 'none'
      await loadTasks()
      showTemporaryMessage('Task deleted')
    } catch (err) {
      alert('Failed to delete task')
    }
  })

  $('#close-detail').addEventListener('click', () => {
    state.selectedTaskId = null
    detailSection.style.display = 'none'
  })
}

$('#create-form').addEventListener('submit', async (e) => {
  e.preventDefault()
  const title = $('#title').value.trim()
  const description = $('#description').value.trim()
  const assigneeId = $('#assignee-select').value || null
  const dueDate = $('#dueDate').value || null

  if (!title) { alert('Title required'); return }

  try {
    await apiPost(endpoints.tasks(), { title, description, assigneeId, dueDate })
    $('#create-form').reset()
    await loadTasks()
    showTemporaryMessage('Task created')
  } catch (err) {
    alert('Failed to create task')
    console.error(err)
  }
})

filters.forEach(btn => btn.addEventListener('click', (e) => {
  filters.forEach(b => b.classList.remove('active'))
  e.currentTarget.classList.add('active')
  state.filter = e.currentTarget.dataset.filter
  renderTasks()
}))

meSelect.addEventListener('change', (e) => {
  state.currentUserId = e.target.value || ''
  renderTasks()
})

function statusLabel(s) {
  if (s === 'todo') return 'To Do'
  if (s === 'in-progress') return 'In Progress'
  if (s === 'done') return 'Done'
  return s
}

function escapeHtml(s) {
  if (!s) return ''
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;")
}

function showTemporaryMessage(msg, time = 1500) {
  const el = document.createElement('div')
  el.className = 'card'
  el.style.position = 'fixed'
  el.style.right = '20px'
  el.style.top = '20px'
  el.style.zIndex = 9999
  el.innerText = msg
  document.body.appendChild(el)
  setTimeout(() => el.remove(), time)
}

async function init() {
  await loadUsers()
  await loadTasks()
}

init()
