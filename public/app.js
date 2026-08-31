// Task Workspace Client Application

// State
let tasksState = [];
let currentFilter = 'all';
const API_URL = '/api/tasks';

// DOM Elements
const tasksContainer = document.getElementById('tasks-container');
const taskForm = document.getElementById('task-form');
const taskTitleInput = document.getElementById('task-title');
const taskDescInput = document.getElementById('task-desc');

// Stat Elements
const statTotal = document.getElementById('stat-total');
const statCompleted = document.getElementById('stat-completed');
const statPending = document.getElementById('stat-pending');

// Notification Elements
const notificationBanner = document.getElementById('notification-banner');

// Client Console Logger
const clientLogs = document.getElementById('client-logs');

// Filter Tabs
const filterTabs = document.querySelectorAll('.btn-tab');

// Modal Elements
const editModal = document.getElementById('edit-modal');
const editForm = document.getElementById('edit-task-form');
const editIdInput = document.getElementById('edit-task-id');
const editTitleInput = document.getElementById('edit-task-title');
const editDescInput = document.getElementById('edit-task-desc');
const editCompletedInput = document.getElementById('edit-task-completed');
const btnCloseModal = document.getElementById('btn-close-modal');
const btnCancelEdit = document.getElementById('btn-cancel-edit');

// Footer Test Buttons
const btnTest404 = document.getElementById('btn-trigger-404');
const btnTest500 = document.getElementById('btn-trigger-500');
const btnTestUnsupported = document.getElementById('btn-trigger-unsupported');

// --- Helper Functions ---

// Log message in the client dashboard console
function logClientRequest(method, url, status, message = '') {
  const time = new Date().toLocaleTimeString();
  const statusColor = status >= 200 && status < 300 ? 'text-success' : (status === 404 || status === 415 || status === 400 ? 'text-warning' : 'text-danger');
  
  const logHTML = `<div class="log-line">
    <span class="text-muted">[${time}]</span> 
    <strong>${method}</strong> ${url} 
    ➜ status: <span class="${statusColor}">${status}</span> 
    <span class="text-muted">${message ? `(${message})` : ''}</span>
  </div>`;
  
  clientLogs.insertAdjacentHTML('afterbegin', logHTML);
}

// Show Alert Banner
function showBanner(type, title, message) {
  notificationBanner.className = `notification ${type}`;
  notificationBanner.innerHTML = `
    <strong>${title}</strong>
    <span class="notification-details">${message}</span>
  `;
  
  // Auto dismiss after 5 seconds
  setTimeout(() => {
    notificationBanner.classList.add('banner-hidden');
  }, 5000);
}

// Update Dashboard Statistics counters
function updateStats() {
  const total = tasksState.length;
  const completed = tasksState.filter(t => t.completed).length;
  const pending = total - completed;

  statTotal.textContent = total;
  statCompleted.textContent = completed;
  statPending.textContent = pending;
}

// Format ISO date string nicely
function formatDate(isoString) {
  const date = new Date(isoString);
  return date.toLocaleString(undefined, { 
    month: 'short', 
    day: 'numeric', 
    hour: '2-digit', 
    minute: '2-digit' 
  });
}

// --- API Calls ---

// Fetch All Tasks
async function fetchTasks() {
  try {
    const res = await fetch(API_URL);
    logClientRequest('GET', API_URL, res.status, 'Retrieved task inventory');
    
    if (!res.ok) throw new Error('Could not load tasks');
    
    tasksState = await res.json();
    updateStats();
    renderTasks();
  } catch (err) {
    showBanner('error', 'API Sync Failure', err.message);
    tasksContainer.innerHTML = `
      <div class="empty-state text-danger">
        <p>Could not connect to backend tasks repository.</p>
        <button class="btn btn-secondary btn-sm" onclick="fetchTasks()">Retry Connection</button>
      </div>
    `;
  }
}

// Add Task
async function addTask(title, description) {
  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ title, description })
    });

    const data = await res.json();
    logClientRequest('POST', API_URL, res.status, res.ok ? 'Created Task' : data.error);

    if (!res.ok) {
      showBanner('error', `Server Reject (${res.status})`, data.message || data.error);
      return;
    }

    showBanner('success', 'Task Created', `"${data.title}" successfully added.`);
    tasksState.push(data);
    updateStats();
    renderTasks();
    
    // Clear inputs
    taskTitleInput.value = '';
    taskDescInput.value = '';
  } catch (err) {
    showBanner('error', 'Network Connection Error', err.message);
  }
}

// Toggle Task Status (Complete/Pending)
async function toggleTaskStatus(id, currentCompleted) {
  try {
    const res = await fetch(`${API_URL}/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ completed: !currentCompleted })
    });

    const data = await res.json();
    logClientRequest('PUT', `${API_URL}/${id}`, res.status, `Toggled completed to ${!currentCompleted}`);

    if (!res.ok) {
      showBanner('error', `Update Failed (${res.status})`, data.message || data.error);
      return;
    }

    // Update state
    tasksState = tasksState.map(t => t.id === id ? data : t);
    updateStats();
    renderTasks();
  } catch (err) {
    showBanner('error', 'Network Connection Error', err.message);
  }
}

// Delete Task
async function deleteTask(id) {
  if (!confirm('Are you sure you want to delete this task?')) return;
  
  try {
    const res = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE'
    });

    const data = await res.json();
    logClientRequest('DELETE', `${API_URL}/${id}`, res.status, res.ok ? 'Deleted Task' : data.error);

    if (!res.ok) {
      showBanner('error', `Deletion Rejected (${res.status})`, data.message || data.error);
      return;
    }

    showBanner('success', 'Task Removed', 'The task has been permanently deleted.');
    tasksState = tasksState.filter(t => t.id !== id);
    updateStats();
    renderTasks();
  } catch (err) {
    showBanner('error', 'Network Connection Error', err.message);
  }
}

// Edit Task Save
async function saveTaskEdit(id, title, description, completed) {
  try {
    const res = await fetch(`${API_URL}/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ title, description, completed })
    });

    const data = await res.json();
    logClientRequest('PUT', `${API_URL}/${id}`, res.status, res.ok ? 'Saved Updates' : data.error);

    if (!res.ok) {
      showBanner('error', `Edit Rejected (${res.status})`, data.message || data.error);
      return;
    }

    showBanner('success', 'Task Updated', 'Changes saved successfully.');
    tasksState = tasksState.map(t => t.id === id ? data : t);
    updateStats();
    renderTasks();
    closeModal();
  } catch (err) {
    showBanner('error', 'Network Connection Error', err.message);
  }
}

// --- Render Logic ---

function renderTasks() {
  tasksContainer.innerHTML = '';
  
  const filteredTasks = tasksState.filter(task => {
    if (currentFilter === 'completed') return task.completed;
    if (currentFilter === 'pending') return !task.completed;
    return true; // 'all'
  });

  if (filteredTasks.length === 0) {
    tasksContainer.innerHTML = `
      <div class="empty-state">
        <p>No tasks found matching filter "${currentFilter}".</p>
      </div>
    `;
    return;
  }

  // Sort: pending first, then by id descending (newest first)
  filteredTasks.sort((a, b) => {
    if (a.completed !== b.completed) {
      return a.completed ? 1 : -1;
    }
    return b.id - a.id;
  });

  filteredTasks.forEach(task => {
    const card = document.createElement('div');
    card.className = `task-card ${task.completed ? 'completed-card' : ''}`;
    card.dataset.id = task.id;

    card.innerHTML = `
      <div class="task-checkbox-wrapper">
        <div class="checkbox-custom" onclick="toggleTaskStatus(${task.id}, ${task.completed})">✓</div>
      </div>
      <div class="task-content">
        <div class="task-title-row">
          <span class="task-id-badge">ID: ${task.id}</span>
          <h3 class="task-title">${escapeHTML(task.title)}</h3>
          <span class="task-badge ${task.completed ? 'badge-completed' : 'badge-pending'}">
            ${task.completed ? 'Completed' : 'Pending'}
          </span>
        </div>
        ${task.description ? `<p class="task-description">${escapeHTML(task.description)}</p>` : ''}
        <div class="task-meta">
          <span>Created: ${formatDate(task.createdAt)}</span>
        </div>
      </div>
      <div class="task-actions">
        <button class="btn-icon btn-edit-task" title="Edit Task" onclick="openEditModal(${task.id})">✎</button>
        <button class="btn-icon btn-delete-task" title="Delete Task" onclick="deleteTask(${task.id})">🗑</button>
      </div>
    `;

    tasksContainer.appendChild(card);
  });
}

function escapeHTML(str) {
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}

// --- Modal Handling ---

function openEditModal(id) {
  const task = tasksState.find(t => t.id === id);
  if (!task) return;

  editIdInput.value = task.id;
  editTitleInput.value = task.title;
  editDescInput.value = task.description || '';
  editCompletedInput.checked = task.completed;

  editModal.classList.add('modal-open');
}

function closeModal() {
  editModal.classList.remove('modal-open');
}

// --- Event Listeners ---

// Task creation submit
taskForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const title = taskTitleInput.value.trim();
  const desc = taskDescInput.value.trim();
  if (title) {
    addTask(title, desc);
  }
});

// Edit form submit
editForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const id = parseInt(editIdInput.value, 10);
  const title = editTitleInput.value.trim();
  const desc = editDescInput.value.trim();
  const completed = editCompletedInput.checked;

  if (id && title) {
    saveTaskEdit(id, title, desc, completed);
  }
});

// Filter Tabs Click
filterTabs.forEach(tab => {
  tab.addEventListener('click', (e) => {
    filterTabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    currentFilter = tab.dataset.filter;
    renderTasks();
  });
});

// Modal close triggers
btnCloseModal.addEventListener('click', closeModal);
btnCancelEdit.addEventListener('click', closeModal);
window.addEventListener('click', (e) => {
  if (e.target === editModal) closeModal();
});

// --- Footer Test Buttons (Supplementary / Error Handling Testing) ---

// 1. Test 404 Handler on Undefined Route
btnTest404.addEventListener('click', async () => {
  const route = '/api/nonexistent-route';
  try {
    const res = await fetch(route);
    const data = await res.json();
    logClientRequest('GET', route, res.status, 'Simulated 404 Trigger');
    showBanner('error', `404 Handler Triggered`, data.message || JSON.stringify(data));
  } catch (err) {
    showBanner('error', 'Network Connection Error', err.message);
  }
});

// 2. Test 500 Handler on Server Crash Endpoint
btnTest500.addEventListener('click', async () => {
  const route = '/api/debug/error';
  try {
    const res = await fetch(route);
    const data = await res.json();
    logClientRequest('GET', route, res.status, 'Simulated 500 Trigger');
    showBanner('error', `500 Handler Triggered (Internal Server Error)`, `Type: ${data.error}. Message: "${data.message}"`);
  } catch (err) {
    showBanner('error', 'Network Connection Error', err.message);
  }
});

// 3. Test Unsupported Content Type Header Rejection
btnTestUnsupported.addEventListener('click', async () => {
  const route = '/api/tasks';
  try {
    // Send standard POST request but set content-type to plain/text to trigger validation failure
    const res = await fetch(route, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain' // NOT application/json
      },
      body: 'title=Raw+Plain+Text+Task'
    });
    const data = await res.json();
    logClientRequest('POST', route, res.status, 'Simulated Bad Content-Type');
    showBanner('error', `415 Unsupported Media Type`, `Type: ${data.error}. Message: "${data.message}"`);
  } catch (err) {
    showBanner('error', 'Network Connection Error', err.message);
  }
});

// Initial Setup
fetchTasks();
logClientRequest('SYSTEM', 'App Start', 200, 'Frontend loaded, matching REST pipeline');
