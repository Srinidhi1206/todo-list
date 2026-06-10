const STORAGE_KEY = 'todoAppTasks';
const state = {
  tasks: [],
  filter: 'all'
};

const elements = {
  form: null,
  input: null,
  list: null,
  count: null,
  filterButtons: null,
  clearCompleted: null,
  summaryLabel: null,
  container: null
};

function loadTasks() {
  const saved = window.localStorage.getItem(STORAGE_KEY);
  state.tasks = saved ? JSON.parse(saved) : [];
}

function saveTasks() {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.tasks));
}

function getFilteredTasks() {
  if (state.filter === 'active') {
    return state.tasks.filter(task => !task.completed);
  }
  if (state.filter === 'completed') {
    return state.tasks.filter(task => task.completed);
  }
  return state.tasks;
}

function createTaskElement(task) {
  const item = document.createElement('li');
  item.className = 'task-card';
  item.dataset.id = task.id;
  if (task.completed) item.classList.add('completed');

  const checkboxWrap = document.createElement('button');
  checkboxWrap.type = 'button';
  checkboxWrap.className = 'checkbox-wrap';
  checkboxWrap.dataset.action = 'toggle';
  if (task.completed) checkboxWrap.classList.add('completed');
  checkboxWrap.innerHTML = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <path d="M5 13l4 4L19 7" />
    </svg>`;

  const textWrapper = document.createElement('div');
  textWrapper.className = 'task-text-wrapper';

  const textContent = document.createElement('p');
  textContent.className = 'task-text';
  textContent.textContent = task.text;
  if (task.completed) textContent.classList.add('completed');
  textContent.dataset.action = 'edit';
  textContent.title = 'Double click to edit';

  textWrapper.appendChild(textContent);

  const actions = document.createElement('div');
  actions.className = 'task-actions';

  const editButton = document.createElement('button');
  editButton.type = 'button';
  editButton.dataset.action = 'edit';
  editButton.innerHTML = '✎';
  editButton.title = 'Edit task';

  const deleteButton = document.createElement('button');
  deleteButton.type = 'button';
  deleteButton.dataset.action = 'delete';
  deleteButton.innerHTML = '🗑';
  deleteButton.title = 'Delete task';

  actions.append(editButton, deleteButton);
  item.append(checkboxWrap, textWrapper, actions);

  return item;
}

function updateTaskList() {
  elements.list.innerHTML = '';
  const tasks = getFilteredTasks();

  if (!tasks.length) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    empty.textContent = 'No tasks found. Add a new task to get started!';
    elements.list.appendChild(empty);
  } else {
    tasks.forEach(task => {
      elements.list.appendChild(createTaskElement(task));
    });
  }
  updateSummary();
}

function updateSummary() {
  const activeCount = state.tasks.filter(task => !task.completed).length;
  const totalCount = state.tasks.length;
  elements.count.textContent = `${activeCount} active ${activeCount === 1 ? 'task' : 'tasks'}`;
  elements.summaryLabel.textContent = `${totalCount} total · ${activeCount} active · ${state.tasks.filter(task => task.completed).length} completed`;
}

function addTask(text) {
  state.tasks.unshift({
    id: crypto.randomUUID(),
    text: text.trim(),
    completed: false
  });
  saveTasks();
  updateTaskList();
}

function toggleTaskCompletion(id) {
  state.tasks = state.tasks.map(task => task.id === id ? { ...task, completed: !task.completed } : task);
  saveTasks();
  updateTaskList();
}

function deleteTask(id) {
  state.tasks = state.tasks.filter(task => task.id !== id);
  saveTasks();
  updateTaskList();
}

function clearCompletedTasks() {
  state.tasks = state.tasks.filter(task => !task.completed);
  saveTasks();
  updateTaskList();
}

function setFilter(filter) {
  state.filter = filter;
  document.querySelectorAll('.filter-btn').forEach(button => {
    button.classList.toggle('active', button.dataset.filter === filter);
  });
  updateTaskList();
}

function editTask(id, newText) {
  state.tasks = state.tasks.map(task => task.id === id ? { ...task, text: newText.trim() } : task);
  saveTasks();
  updateTaskList();
}

function createEditInput(taskItem, task) {
  const textWrapper = taskItem.querySelector('.task-text-wrapper');
  textWrapper.innerHTML = '';
  const editInput = document.createElement('input');
  editInput.type = 'text';
  editInput.className = 'task-edit';
  editInput.value = task.text;
  editInput.maxLength = 200;

  editInput.addEventListener('keydown', event => {
    if (event.key === 'Enter') {
      editInput.blur();
    }
    if (event.key === 'Escape') {
      updateTaskList();
    }
  });

  editInput.addEventListener('blur', () => {
    const value = editInput.value.trim();
    if (value) {
      editTask(task.id, value);
    } else {
      updateTaskList();
    }
  });

  textWrapper.appendChild(editInput);
  editInput.focus();
  editInput.select();
}

function handleListClick(event) {
  const action = event.target.closest('[data-action]');
  if (!action) return;

  const taskItem = event.target.closest('li.task-card');
  if (!taskItem) return;
  const id = taskItem.dataset.id;

  if (action.dataset.action === 'toggle') {
    toggleTaskCompletion(id);
  }

  if (action.dataset.action === 'delete') {
    deleteTask(id);
  }

  if (action.dataset.action === 'edit') {
    const task = state.tasks.find(task => task.id === id);
    if (task) createEditInput(taskItem, task);
  }
}

function initialize() {
  elements.form = document.querySelector('.add-task-form');
  elements.input = document.querySelector('.task-input');
  elements.list = document.querySelector('.task-list');
  elements.count = document.querySelector('.task-count');
  elements.filterButtons = document.querySelectorAll('.filter-btn');
  elements.clearCompleted = document.querySelector('.clear-completed');
  elements.summaryLabel = document.querySelector('.summary-label');

  loadTasks();
  updateTaskList();
  setFilter('all');

  elements.form.addEventListener('submit', event => {
    event.preventDefault();
    const value = elements.input.value.trim();
    if (!value) return;
    addTask(value);
    elements.input.value = '';
  });

  elements.list.addEventListener('click', handleListClick);
  elements.list.addEventListener('dblclick', event => {
    const taskItem = event.target.closest('li.task-card');
    if (!taskItem) return;
    const task = state.tasks.find(task => task.id === taskItem.dataset.id);
    if (task) createEditInput(taskItem, task);
  });

  elements.filterButtons.forEach(button => {
    button.addEventListener('click', () => setFilter(button.dataset.filter));
  });

  elements.clearCompleted.addEventListener('click', clearCompletedTasks);
}

window.addEventListener('DOMContentLoaded', initialize);
