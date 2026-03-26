import axios from 'axios';

// Configuración de la API
const API_BASE_URL = 'http://localhost:3003/api';
const API_KEY = 'mi_api_key_secreta_12345';

// Configuración global de Axios
axios.defaults.withCredentials = true; // Fundamental para enviar cookies

// Instancia de Axios con interceptor para CSRF
const api = axios.create({
  baseURL: API_BASE_URL
});

// Interceptor para añadir el token CSRF a cada petición
api.interceptors.request.use(config => {
  const csrfToken = sessionStorage.getItem('csrf_token');
  if (csrfToken) {
    config.headers['x-csrf-token'] = csrfToken;
  }
  return config;
});

// Elementos del DOM
const authContainer = document.getElementById('auth-container');
const dashboardContainer = document.getElementById('dashboard-container');
const loginForm = document.getElementById('login-form');
const addTaskForm = document.getElementById('add-task-form');
const taskList = document.getElementById('task-list');
const logoutBtn = document.getElementById('logout-btn');
const userDisplay = document.getElementById('user-display');
const msgOverlay = document.getElementById('message-overlay');

/**
 * Mostrar notificaciones
 */
function notify(text, type = 'success') {
  msgOverlay.textContent = text;
  msgOverlay.className = `glass ${type}`;
  msgOverlay.classList.remove('hidden');
  setTimeout(() => msgOverlay.classList.add('hidden'), 3000);
}

/**
 * Cambiar entre vistas
 */
function showView(view) {
  if (view === 'dashboard') {
    authContainer.classList.add('hidden');
    dashboardContainer.classList.remove('hidden');
    loadTasks();
  } else {
    authContainer.classList.remove('hidden');
    dashboardContainer.classList.add('hidden');
    sessionStorage.removeItem('csrf_token');
  }
}

/**
 * Login
 */
loginForm.onsubmit = async (e) => {
  e.preventDefault();
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;

  try {
    const response = await axios.post(`${API_BASE_URL}/auth/login`, 
      { email, password },
      { headers: { 'x-api-key': API_KEY } }
    );

    if (response.data.success) {
      sessionStorage.setItem('csrf_token', response.data.csrfToken);
      userDisplay.textContent = `Hola, ${response.data.usuario.email}`;
      notify('Bienvenido!');
      showView('dashboard');
    }
  } catch (error) {
    notify(error.response?.data?.error || 'Error al iniciar sesión', 'error');
  }
};

/**
 * Cargar tareas
 */
async function loadTasks() {
  try {
    const response = await api.get('/tareas');
    renderTasks(response.data);
  } catch (error) {
    if (error.response?.status === 401) showView('login');
    notify('Error al cargar tareas', 'error');
  }
}

/**
 * Renderizar lista de tareas
 */
function renderTasks(tasks) {
  if (!tasks || tasks.length === 0) {
    taskList.innerHTML = '<div class="subtitle">No tienes tareas pendientes.</div>';
    return;
  }

  taskList.innerHTML = tasks.map(task => `
    <div class="task-item ${task.completada ? 'completed' : ''}" data-id="${task.id}">
      <span class="task-text">${task.titulo}</span>
      <div class="task-actions">
        <button class="btn-icon btn-check" onclick="toggleTask(${task.id}, ${!task.completada})">
          ${task.completada ? '↩️' : '✅'}
        </button>
        <button class="btn-icon btn-delete" onclick="deleteTask(${task.id})">
          🗑️
        </button>
      </div>
    </div>
  `).join('');
}

/**
 * Añadir tarea
 */
addTaskForm.onsubmit = async (e) => {
  e.preventDefault();
  const titulo = document.getElementById('task-title').value;

  try {
    await api.post('/tareas', { titulo });
    document.getElementById('task-title').value = '';
    loadTasks();
    notify('Tarea añadida');
  } catch (error) {
    notify('Error al añadir tarea', 'error');
  }
};

/**
 * Alternar estado de tarea (PATCH)
 */
window.toggleTask = async (id, completada) => {
  try {
    await api.patch(`/tareas/${id}`, { completada });
    loadTasks();
  } catch (error) {
    notify('Error al actualizar tarea', 'error');
  }
};

/**
 * Eliminar tarea
 */
window.deleteTask = async (id) => {
  if (!confirm('¿Estás seguro de eliminar esta tarea?')) return;
  try {
    await api.delete(`/tareas/${id}`);
    loadTasks();
    notify('Tarea eliminada');
  } catch (error) {
    notify('Error al eliminar tarea', 'error');
  }
};

/**
 * Logout
 */
logoutBtn.onclick = async () => {
  try {
    await api.post('/auth/logout');
    notify('Sesión cerrada');
    showView('login');
  } catch (error) {
    showView('login');
  }
};

// Verificar sesión al cargar
async function init() {
  try {
    const response = await api.get('/auth/verify');
    if (response.data.autenticado) {
      userDisplay.textContent = `Hola, ${response.data.usuario.email}`;
      showView('dashboard');
    }
  } catch (error) {
    showView('login');
  }
}

init();
