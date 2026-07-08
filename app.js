// ========== DOM Element References ==========
const todoInput = document.getElementById('todoInput');
const addBtn = document.getElementById('addBtn');
const todoList = document.getElementById('todoList');
const taskCount = document.getElementById('taskCount');
const clearCompletedBtn = document.getElementById('clearCompletedBtn');
const emptyState = document.getElementById('emptyState');
const filterBtns = document.querySelectorAll('.filter-btn');

// ========== State ==========
let todos = JSON.parse(localStorage.getItem('todos')) || [];
let currentFilter = 'all';
let editingId = null;

// ========== Initialize ==========
document.addEventListener('DOMContentLoaded', () => {
  renderTodos();
});

// ========== Event Listeners ==========
addBtn.addEventListener('click', addTodo);
todoInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addTodo();
});
clearCompletedBtn.addEventListener('click', clearCompleted);

// Filter buttons
filterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    filterBtns.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    renderTodos();
  });
});

// ========== Add Todo ==========
function addTodo() {
  const text = todoInput.value.trim();
  if (!text) {
    todoInput.focus();
    shakeElement(todoInput);
    return;
  }

  const todo = {
    id: Date.now(),
    text: text,
    completed: false,
  };

  todos.push(todo);
  saveTodos();
  renderTodos();
  todoInput.value = '';
  todoInput.focus();
}

// ========== Render Todos ==========
function renderTodos() {
  todoList.innerHTML = '';

  const filtered = todos.filter((todo) => {
    if (currentFilter === 'active') return !todo.completed;
    if (currentFilter === 'completed') return todo.completed;
    return true;
  });

  // Toggle empty state
  if (filtered.length === 0) {
    emptyState.classList.remove('hidden');
  } else {
    emptyState.classList.add('hidden');
  }

  // Update task counter
  const remaining = todos.filter((t) => !t.completed).length;
  taskCount.textContent = `${remaining} task${remaining !== 1 ? 's' : ''} remaining`;

  // Create task elements using DOM manipulation
  filtered.forEach((todo) => {
    const li = document.createElement('li');
    li.classList.add('todo-item');
    li.dataset.id = todo.id;

    if (todo.completed) {
      li.classList.add('completed');
    }

    // Checkbox
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.classList.add('todo-checkbox');
    checkbox.checked = todo.completed;
    checkbox.addEventListener('change', () => toggleTodo(todo.id));

    // Text span
    const textSpan = document.createElement('span');
    textSpan.classList.add('todo-text');
    textSpan.textContent = todo.text;

    // Actions container
    const actionsDiv = document.createElement('div');
    actionsDiv.classList.add('todo-actions');

    // Edit button
    const editBtn = document.createElement('button');
    editBtn.classList.add('action-btn', 'edit-btn');
    editBtn.innerHTML = '&#9998;'; // pencil symbol
    editBtn.title = 'Edit task';
    editBtn.addEventListener('click', () => startEdit(todo.id, li, textSpan));

    // Delete button
    const deleteBtn = document.createElement('button');
    deleteBtn.classList.add('action-btn', 'delete-btn');
    deleteBtn.innerHTML = '&#10005;'; // X symbol
    deleteBtn.title = 'Delete task';
    deleteBtn.addEventListener('click', () => deleteTodo(todo.id, li));

    // Append elements
    actionsDiv.appendChild(editBtn);
    actionsDiv.appendChild(deleteBtn);

    li.appendChild(checkbox);
    li.appendChild(textSpan);
    li.appendChild(actionsDiv);

    todoList.appendChild(li);
  });
}

// ========== Toggle Complete ==========
function toggleTodo(id) {
  const todo = todos.find((t) => t.id === id);
  if (todo) {
    todo.completed = !todo.completed;
    saveTodos();
    renderTodos();
  }
}

// ========== Delete Todo ==========
function deleteTodo(id, element) {
  element.classList.add('removing');
  setTimeout(() => {
    todos = todos.filter((t) => t.id !== id);
    saveTodos();
    renderTodos();
  }, 300);
}

// ========== Edit Todo ==========
function startEdit(id, li, textSpan) {
  if (editingId === id) return; // already editing
  editingId = id;

  const todo = todos.find((t) => t.id === id);
  const currentText = todo.text;

  // Replace text span with input
  const editInput = document.createElement('input');
  editInput.type = 'text';
  editInput.classList.add('todo-edit-input');
  editInput.value = currentText;

  // Replace
  li.replaceChild(editInput, textSpan);
  editInput.focus();
  editInput.select();

  // Save on Enter or blur
  const saveEdit = () => {
    const newText = editInput.value.trim();
    if (newText && newText !== currentText) {
      todo.text = newText;
      saveTodos();
    }
    editingId = null;
    renderTodos();
  };

  editInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') saveEdit();
    if (e.key === 'Escape') {
      editingId = null;
      renderTodos();
    }
  });

  editInput.addEventListener('blur', saveEdit);
}

// ========== Clear Completed ==========
function clearCompleted() {
  const completedItems = document.querySelectorAll('.todo-item.completed');
  completedItems.forEach((item) => item.classList.add('removing'));

  setTimeout(() => {
    todos = todos.filter((t) => !t.completed);
    saveTodos();
    renderTodos();
  }, 300);
}

// ========== Persist to localStorage ==========
function saveTodos() {
  localStorage.setItem('todos', JSON.stringify(todos));
}

// ========== Utility: Shake Animation ==========
function shakeElement(el) {
  el.style.animation = 'none';
  el.offsetHeight; // trigger reflow
  el.style.animation = 'shake 0.4s ease';
  setTimeout(() => {
    el.style.animation = '';
  }, 400);
}