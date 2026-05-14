// ── مسار الـ backend ──────────────────────────────────────
var BASE = "http://localhost/todo-app/backend/";

// ── Init ──────────────────────────────────────────────────
document.getElementById('date-label').textContent =
  new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

var filter = 'all';

// ── Fetch Tasks من الـ Database ───────────────────────────
function loadTasks() {
  fetch(BASE + "fetch.php")
    .then(function (res) { return res.json(); })
    .then(function (tasks) { render(tasks); });
}

// ── Add Task ──────────────────────────────────────────────
document.getElementById('add-btn').addEventListener('click', addTask);
document.getElementById('task-input').addEventListener('keydown', function (e) {
  if (e.key === 'Enter') addTask();
});

function addTask() {
  var input = document.getElementById('task-input');
  var text  = input.value.trim();
  if (!text) return;

  fetch(BASE + "add.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: text })
  })
    .then(function (res) { return res.json(); })
    .then(function (data) {
      if (data.success) {
        input.value = '';
        loadTasks();
      }
    });
}

// ── Toggle Done ───────────────────────────────────────────
function toggleTask(id) {
  fetch(BASE + "toggle.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: id })
  })
    .then(function () { loadTasks(); });
}

// ── Delete Task ───────────────────────────────────────────
function deleteTask(id) {
  fetch(BASE + "delete.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: id })
  })
    .then(function () { loadTasks(); });
}

// ── Filters ───────────────────────────────────────────────
document.querySelectorAll('.filter-btn').forEach(function (btn) {
  btn.addEventListener('click', function () {
    filter = this.getAttribute('data-filter');
    document.querySelectorAll('.filter-btn').forEach(function (b) {
      b.classList.remove('active');
    });
    this.classList.add('active');
    loadTasks();
  });
});

// ── Clear Done ────────────────────────────────────────────
document.getElementById('clear-btn').addEventListener('click', function () {
  fetch(BASE + "fetch.php")
    .then(function (res) { return res.json(); })
    .then(function (tasks) {
      var doneTasks = tasks.filter(function (t) { return t.done == 1; });
      var promises  = doneTasks.map(function (t) {
        return fetch(BASE + "delete.php", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: t.id })
        });
      });
      Promise.all(promises).then(function () { loadTasks(); });
    });
});

// ── Render ────────────────────────────────────────────────
function render(tasks) {
  var list = document.getElementById('task-list');

  var visible = tasks;
  if (filter === 'active') visible = tasks.filter(function (t) { return t.done == 0; });
  if (filter === 'done')   visible = tasks.filter(function (t) { return t.done == 1; });

  var total = tasks.length;
  var done  = tasks.filter(function (t) { return t.done == 1; }).length;
  var left  = total - done;

  document.getElementById('total').textContent      = total;
  document.getElementById('done-count').textContent = done;
  document.getElementById('left-count').textContent = left;
  document.getElementById('footer-text').textContent =
    left === 0 && total > 0 ? 'All done!' : left + ' task' + (left !== 1 ? 's' : '') + ' left';

  if (visible.length === 0) {
    list.innerHTML = '<li class="empty-state">No tasks here</li>';
    return;
  }

  list.innerHTML = '';
  visible.forEach(function (task) {
    var li = document.createElement('li');
    li.className = 'task-item' + (task.done == 1 ? ' done' : '');

    var checkbox = document.createElement('div');
    checkbox.className = 'checkbox' + (task.done == 1 ? ' checked' : '');
    checkbox.addEventListener('click', function () { toggleTask(task.id); });

    var span = document.createElement('span');
    span.className   = 'task-text';
    span.textContent = task.title;
    span.addEventListener('click', function () { toggleTask(task.id); });

    var delBtn = document.createElement('button');
    delBtn.className = 'delete-btn';
    delBtn.innerHTML = '&times;';
    delBtn.addEventListener('click', function () { deleteTask(task.id); });

    li.appendChild(checkbox);
    li.appendChild(span);
    li.appendChild(delBtn);
    list.appendChild(li);
  });
}

// ── Start ─────────────────────────────────────────────────
loadTasks();
