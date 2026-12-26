const todoListUl = document.getElementById('todo-list-ul');
const addTodoForm = document.getElementById('add-todo-form');
const todoInput = document.getElementById('todo-input');
const loginBtn = document.getElementById('login-btn');
const logoutBtn = document.getElementById('logout-btn');
const loginModal = document.getElementById('login-modal');

let todoList = [];   // [{ id, text, done, priority }]
let currentUser = localStorage.getItem('doitnow-user') || null;
let currentFilter = 'all';
let editingId = null;

// --- Encoding (NOT encryption - btoa is easily reversible) ---
// encodeURIComponent first so emoji/Unicode don't crash btoa
function encrypt(data) {
    return btoa(encodeURIComponent(JSON.stringify(data)));
}
function decrypt(encoded) {
    return JSON.parse(decodeURIComponent(atob(encoded)));
}

function storageKey() {
    return `todoList-${currentUser || 'guest'}`;
}
function saveTodoList() {
    localStorage.setItem(storageKey(), encrypt(todoList));
}
function loadTodoList() {
    try {
        const saved = localStorage.getItem(storageKey());
        todoList = saved ? decrypt(saved) : [];
        // Migrate old format (array of plain strings)
        todoList = todoList.map(t => typeof t === 'string'
            ? { id: Date.now() + Math.random(), text: t, done: false, priority: 'medium' }
            : t);
    } catch {
        todoList = [];
    }
    displayTodoList();
}

// Escape user text before putting it in innerHTML (prevents XSS)
function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

function displayTodoList() {
    const visible = todoList.filter(t =>
        currentFilter === 'all' ? true :
            currentFilter === 'done' ? t.done : !t.done
    );

    todoListUl.innerHTML = visible.map(todo => `
        <li class="${todo.done ? 'done' : ''}" data-id="${todo.id}">
            <input type="checkbox" class="toggle-done" ${todo.done ? 'checked' : ''} aria-label="Mark done">
            ${editingId === todo.id
            ? `<input type="text" class="edit-input" value="${escapeHtml(todo.text)}">`
            : `<span class="task-text">${escapeHtml(todo.text)}</span>`}
            <span class="priority-badge priority-${todo.priority}">${todo.priority.toUpperCase()}</span>
            <button class="edit-btn">${editingId === todo.id ? 'Save' : 'Edit'}</button>
            <button class="delete-btn">Delete</button>
        </li>`).join('');

    document.querySelector('.empty-msg').style.display = visible.length ? 'none' : 'block';

    const done = todoList.filter(t => t.done).length;
    document.getElementById('stats').textContent =
        todoList.length ? `${done} of ${todoList.length} tasks completed` : 'No tasks yet';
    document.getElementById('progress-fill').style.width =
        todoList.length ? `${(done / todoList.length) * 100}%` : '0';

    const editInput = document.querySelector('.edit-input');
    if (editInput) { editInput.focus(); editInput.select(); }
}

function addTodoItem(text, priority) {
    todoList.push({ id: Date.now(), text, done: false, priority });
    saveTodoList();
    displayTodoList();
}

// Add task
addTodoForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const text = todoInput.value.trim();
    if (!text) return;
    addTodoItem(text, document.getElementById('priority-select').value);
    todoInput.value = '';
    todoInput.focus();
});

// Task actions via delegation
todoListUl.addEventListener('click', (event) => {
    const li = event.target.closest('li');
    if (!li) return;
    const id = Number(li.dataset.id);
    const todo = todoList.find(t => t.id === id);

    if (event.target.classList.contains('toggle-done')) {
        todo.done = event.target.checked;
        saveTodoList(); displayTodoList();
    }
    if (event.target.classList.contains('delete-btn')) {
        todoList = todoList.filter(t => t.id !== id);
        saveTodoList(); displayTodoList();
    }
    if (event.target.classList.contains('edit-btn')) {
        if (editingId === id) {
            const newText = li.querySelector('.edit-input').value.trim();
            if (newText) todo.text = newText;
            editingId = null;
            saveTodoList();
        } else {
            editingId = id;
        }
        displayTodoList();
    }
});

// Enter saves edit, Esc cancels
todoListUl.addEventListener('keydown', (event) => {
    if (!event.target.classList.contains('edit-input')) return;
    if (event.key === 'Enter') event.target.closest('li').querySelector('.edit-btn').click();
    if (event.key === 'Escape') { editingId = null; displayTodoList(); }
});

// Filters
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        displayTodoList();
    });
});

// Sort / clear
document.getElementById('sort-todo-btn').addEventListener('click', () => {
    todoList.sort((a, b) => a.text.localeCompare(b.text));
    saveTodoList(); displayTodoList();
});
document.getElementById('clear-done-btn').addEventListener('click', () => {
    todoList = todoList.filter(t => !t.done);
    saveTodoList(); displayTodoList();
});
document.getElementById('clear-todo-btn').addEventListener('click', () => {
    if (todoList.length && confirm('Delete ALL tasks?')) {
        todoList = [];
        saveTodoList(); displayTodoList();
    }
});

// --- Auth (demo only - never hardcode passwords in real apps) ---
function updateAuthUI() {
    loginBtn.style.display = currentUser ? 'none' : 'inline-block';
    logoutBtn.style.display = currentUser ? 'inline-block' : 'none';
    document.getElementById('user-label').textContent =
        currentUser ? `👤 ${currentUser}` : '👤 Guest';
}

loginBtn.addEventListener('click', () => { loginModal.style.display = 'block'; });
document.querySelector('.close').addEventListener('click', () => { loginModal.style.display = 'none'; });
window.addEventListener('click', (e) => {
    if (e.target === loginModal) loginModal.style.display = 'none';
});

document.getElementById('login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value;
    if (username === 'admin' && password === 'password') {
        currentUser = username;
        localStorage.setItem('doitnow-user', username);
        loginModal.style.display = 'none';
        document.getElementById('login-msg').textContent = '';
        e.target.reset();
        updateAuthUI();
        loadTodoList(); // switch to this user's list
    } else {
        document.getElementById('login-msg').textContent = '❌ Invalid username or password';
    }
});

logoutBtn.addEventListener('click', () => {
    currentUser = null;
    localStorage.removeItem('doitnow-user');
    updateAuthUI();
    loadTodoList(); // back to guest list
});

updateAuthUI();
loadTodoList();