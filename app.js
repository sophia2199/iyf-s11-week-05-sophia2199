// app.js — To-Do List (DOM, events, delegation, persistence)
(() => {
  // DOM refs
  const form = document.getElementById('todo-form');
  const input = document.getElementById('todo-input');
  const list = document.getElementById('todo-list');
  const itemsLeft = document.getElementById('items-left');
  const filters = document.querySelectorAll('.filter');
  const clearCompletedBtn = document.getElementById('clear-completed');

  // State
  let todos = JSON.parse(localStorage.getItem('todos') || '[]');
  let currentFilter = 'all';

  // Helpers
  const save = () => localStorage.setItem('todos', JSON.stringify(todos));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,7);

  // Create DOM element for a todo
  function createTodoElement(todo) {
    const li = document.createElement('li');
    li.className = 'todo-item' + (todo.completed ? ' completed' : '');
    li.dataset.id = todo.id;

    const left = document.createElement('div'); left.className = 'todo-left';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = !!todo.completed;
    checkbox.className = 'todo-checkbox';
    checkbox.setAttribute('aria-label', `Mark ${todo.text} completed`);

    const label = document.createElement('span');
    label.className = 'todo-label';
    label.textContent = todo.text;
    label.tabIndex = 0;

    left.appendChild(checkbox);
    left.appendChild(label);

    const right = document.createElement('div');
    const del = document.createElement('button');
    del.className = 'delete-btn';
    del.title = 'Delete';
    del.textContent = '✕';
    right.appendChild(del);

    li.appendChild(left);
    li.appendChild(right);
    return li;
  }

  // Render todos by filter
  function renderTodos() {
    list.innerHTML = '';
    const filtered = todos.filter(t => {
      if (currentFilter === 'active') return !t.completed;
      if (currentFilter === 'completed') return t.completed;
      return true;
    });
    for(const t of filtered) list.appendChild(createTodoElement(t));
    updateStats();
  }

  function updateStats(){
    const left = todos.filter(t => !t.completed).length;
    itemsLeft.textContent = `${left} item${left !== 1 ? 's' : ''} left`;
  }

  // CRUD
  function addTodo(text) {
    const trimmed = text.trim();
    if(!trimmed) return;
    const todo = { id: uid(), text: trimmed, completed: false };
    todos.unshift(todo); // new at top
    save();
    renderTodos();
  }

  function toggleTodo(id) {
    const t = todos.find(x => x.id === id);
    if(!t) return;
    t.completed = !t.completed;
    save();
    renderTodos();
  }

  function deleteTodo(id){
    todos = todos.filter(x => x.id !== id);
    save();
    renderTodos();
  }

  function editTodo(id, newText) {
    const t = todos.find(x => x.id === id);
    if(!t) return;
    t.text = newText;
    save();
    renderTodos();
  }

  function clearCompleted(){
    todos = todos.filter(t => !t.completed);
    save();
    renderTodos();
  }

  // Event listeners
  form.addEventListener('submit', e => {
    e.preventDefault();
    addTodo(input.value);
    input.value = '';
    input.focus();
  });

  // Delegated click handling for list (toggle, delete)
  list.addEventListener('click', e => {
    const li = e.target.closest('li.todo-item');
    if(!li) return;
    const id = li.dataset.id;
    if(e.target.matches('.todo-checkbox')) {
      toggleTodo(id);
      return;
    }
    if(e.target.matches('.delete-btn')) {
      deleteTodo(id);
      return;
    }
    // clicking label toggles too
    if(e.target.matches('.todo-label')) {
      toggleTodo(id);
    }
  });

  // Double click to edit (delegated)
  list.addEventListener('dblclick', e => {
    const li = e.target.closest('li.todo-item');
    if(!li) return;
    const id = li.dataset.id;
    const label = li.querySelector('.todo-label');
    const inputEdit = document.createElement('input');
    inputEdit.className = 'todo-edit';
    inputEdit.value = label.textContent;
    li.innerHTML = ''; // replace content while editing
    li.appendChild(inputEdit);
    inputEdit.focus();

    function commit() {
      const val = inputEdit.value.trim();
      if(val) editTodo(id, val);
      else deleteTodo(id); // empty -> delete
    }
    function cancel() {
      renderTodos();
    }

    inputEdit.addEventListener('keydown', evt => {
      if(evt.key === 'Enter') commit();
      if(evt.key === 'Escape') cancel();
    });
    inputEdit.addEventListener('blur', commit);
  });

  // Filters
  filters.forEach(btn => btn.addEventListener('click', () => {
    filters.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    renderTodos();
  }));

  clearCompletedBtn.addEventListener('click', clearCompleted);

  // Keyboard shortcuts:
  // Ctrl+Enter to add (when input has text), Escape to clear input
  input.addEventListener('keydown', e => {
    if(e.ctrlKey && e.key === 'Enter') {
      e.preventDefault();
      if(input.value.trim()) { addTodo(input.value); input.value = ''; }
    }
    if(e.key === 'Escape') {
      input.value = '';
    }
  });

  // Initialize
  renderTodos();

  // Expose for debug/test
  window.__todos = todos;
  window.app = { addTodo, toggleTodo, deleteTodo, editTodo, clearCompleted, renderTodos };
})();
