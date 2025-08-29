const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
let tasks = [];
let currentWeek = 0;
let deleteTaskIndex = null;
let contextTaskIdx = null;
let updateTaskIndex = null;

// Load tasks and week from localStorage
window.onload = function() {
  const saved = localStorage.getItem('todo-tasks');
  const savedWeek = localStorage.getItem('todo-currentWeek');
  if (saved) tasks = JSON.parse(saved);
  if (savedWeek) currentWeek = parseInt(savedWeek, 10);
  renderTasks();
  updateWeekLabel();

  // Modal buttons
  document.getElementById('modalYes').onclick = function() {
    if (deleteTaskIndex !== null) {
      tasks.splice(deleteTaskIndex, 1);
      saveTasks();
      renderTasks();
    }
    hideDeleteModal();
  };
  document.getElementById('modalNo').onclick = hideDeleteModal;
};

function saveTasks() {
  localStorage.setItem('todo-tasks', JSON.stringify(tasks));
}
function saveWeek() {
  localStorage.setItem('todo-currentWeek', currentWeek);
}

function addTask() {
  const input = document.getElementById('taskInput');
  const taskName = input.value.trim();
  if (!taskName) return;
  const newTask = {
    name: taskName,
    weeks: {} // key: week index, value: array of 7 statuses
  };
  tasks.push(newTask);
  saveTasks();
  renderTasks();
  input.value = '';
}

function showDeleteModal(taskName, idx) {
  deleteTaskIndex = idx;
  document.getElementById('modalMessage').textContent = `Are you sure you want to delete "${taskName}"?`;
  document.getElementById('confirmModal').style.display = 'flex';
}

function hideDeleteModal() {
  document.getElementById('confirmModal').style.display = 'none';
  deleteTaskIndex = null;
}

// Update task modal functions
function showUpdateModal(idx) {
  updateTaskIndex = idx;
  const input = document.getElementById('updateTaskInput');
  input.value = tasks[idx].name;
  document.getElementById('updateModal').style.display = 'flex';
  setTimeout(() => input.focus(), 100);
}

function hideUpdateModal() {
  document.getElementById('updateModal').style.display = 'none';
  updateTaskIndex = null;
}

// Context menu logic
document.addEventListener('DOMContentLoaded', function() {
  const menu = document.getElementById('contextMenu');
  document.body.addEventListener('click', () => menu.style.display = 'none');
  window.addEventListener('scroll', () => menu.style.display = 'none');
});

// Attach context menu to each task row in renderTasks
function renderTasks() {
  const tbody = document.querySelector('#todoTable tbody');
  tbody.innerHTML = '';
  tasks.forEach((task, rowIdx) => {
    const tr = document.createElement('tr');
    // Task name cell
    const tdName = document.createElement('td');
    tdName.textContent = task.name;
    tdName.className = "task-name";
    tr.appendChild(tdName);

    // Right-click context menu
    tr.oncontextmenu = function(e) {
      e.preventDefault();
      contextTaskIdx = rowIdx;
      showContextMenu(e.pageX, e.pageY);
    };

    // Day cells
    if (!task.weeks) task.weeks = {};
    if (!task.weeks[currentWeek]) task.weeks[currentWeek] = Array(7).fill("");
    for (let day = 0; day < 7; day++) {
      const td = document.createElement('td');
      td.textContent = task.weeks[currentWeek][day];
      td.style.cursor = 'pointer';

      td.onclick = function(e) {
        const current = task.weeks[currentWeek][day];
        if (current === '') {
          task.weeks[currentWeek][day] = '✔️';
        } else if (current === '✔️') {
          task.weeks[currentWeek][day] = '❌';
        } else {
          task.weeks[currentWeek][day] = '';
        }
        saveTasks();
        renderTasks();
      };
      tr.appendChild(td);
    }

    tbody.appendChild(tr);
  });
  updateWeekLabel();
}

// Show context menu at mouse position
function showContextMenu(x, y) {
  const menu = document.getElementById('contextMenu');
  menu.style.display = 'block';
  menu.style.left = x + 'px';
  menu.style.top = y + 'px';
}

// Context menu actions
document.getElementById('ctxUpdate').onclick = function() {
  const idx = contextTaskIdx;
  if (idx === null) return;
  showUpdateModal(idx);
  document.getElementById('contextMenu').style.display = 'none';
};

document.getElementById('ctxDelete').onclick = function() {
  const idx = contextTaskIdx;
  if (idx === null) return;
  showDeleteModal(tasks[idx].name, idx);
  document.getElementById('contextMenu').style.display = 'none';
};

function showDetailsModal(task) {
  let complete = 0, failed = 0;
  for (const week of Object.values(task.weeks || {})) {
    for (const status of week) {
      if (status === '✔️') complete++;
      if (status === '❌') failed++;
    }
  }
  document.getElementById('detailsMessage').innerHTML =
    `<strong>${task.name}</strong><br><br>
     <span style="color:green;">✔️ Total Complete: ${complete}</span><br>
     <span style="color:#e74c3c;">❌ Total Failed: ${failed}</span>`;
  document.getElementById('detailsModal').style.display = 'flex';
}

function hideDetailsModal() {
  document.getElementById('detailsModal').style.display = 'none';
}

document.getElementById('detailsClose').onclick = hideDetailsModal;

// Update context menu Details action:
document.getElementById('ctxDetails').onclick = function() {
  const idx = contextTaskIdx;
  if (idx === null) return;
  showDetailsModal(tasks[idx]);
  document.getElementById('contextMenu').style.display = 'none';
};

document.getElementById('updateYes').onclick = function() {
  const input = document.getElementById('updateTaskInput');
  const newName = input.value.trim();
  if (newName && updateTaskIndex !== null) {
    tasks[updateTaskIndex].name = newName;
    saveTasks();
    renderTasks();
  }
  hideUpdateModal();
};

document.getElementById('updateNo').onclick = hideUpdateModal;

function nextWeek() {
  currentWeek++;
  saveWeek();
  renderTasks();
}
function prevWeek() {
  if (currentWeek > 0) currentWeek--;
  saveWeek();
  renderTasks();
}
function updateWeekLabel() {
  const label = document.getElementById('weekLabel');
  if (label) label.textContent = `Week #${currentWeek + 1}`;
}
