var form = document.getElementById("task-form");
var input = document.getElementById("task-input");
var list = document.getElementById("task-list");
var emptyMsg = document.getElementById("empty-msg");
var countEl = document.getElementById("count");
var filtersEl = document.getElementById("filters");
var clearBtn = document.getElementById("clear-done");

var tasks = load();
var currentFilter = "all";

// Load from localStorage; bad data never breaks the page
function load() {
  try {
    var data = JSON.parse(localStorage.getItem("tasks"));
    if (!Array.isArray(data)) return [];
    return data.map(function (t, i) {
      return { id: t.id || Date.now() + i, text: String(t.text), done: !!t.done };
    });
  } catch (e) {
    return [];
  }
}

function save() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function visibleTasks() {
  return tasks.filter(function (t) {
    if (currentFilter === "active") return !t.done;
    if (currentFilter === "done") return t.done;
    return true;
  });
}

// Rebuild the whole list from the tasks array
function render() {
  list.innerHTML = "";
  var shown = visibleTasks();
  emptyMsg.style.display = shown.length === 0 ? "block" : "none";

  shown.forEach(function (t) {
    var li = document.createElement("li");
    li.dataset.id = t.id;
    li.className = t.done ? "done" : "";

    var checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = t.done;
    checkbox.dataset.action = "toggle";
    checkbox.setAttribute("aria-label", "Mark complete");

    var label = document.createElement("span");
    label.textContent = t.text; // textContent is safe against injected HTML

    var del = document.createElement("button");
    del.textContent = "Delete";
    del.className = "delete";
    del.dataset.action = "delete";

    li.append(checkbox, label, del);
    list.append(li);
  });

  var left = tasks.filter(function (t) { return !t.done; }).length;
  countEl.textContent = left + " left";
}

// Add a task (works with the Add button and the Enter key)
form.addEventListener("submit", function (e) {
  e.preventDefault();
  var text = input.value.trim();
  if (!text) return;
  tasks.push({ id: Date.now(), text: text, done: false });
  input.value = "";
  save();
  render();
});

// Event delegation: one listener for complete and delete
list.addEventListener("click", function (e) {
  var action = e.target.dataset.action;
  if (!action) return;
  var id = Number(e.target.closest("li").dataset.id);
  if (action === "delete") {
    tasks = tasks.filter(function (t) { return t.id !== id; });
  }
  if (action === "toggle") {
    tasks.forEach(function (t) { if (t.id === id) t.done = !t.done; });
  }
  save();
  render();
});

// Filters: All, Active, Done
filtersEl.addEventListener("click", function (e) {
  var f = e.target.dataset.filter;
  if (!f) return;
  currentFilter = f;
  filtersEl.querySelectorAll("button").forEach(function (b) {
    b.classList.toggle("active", b.dataset.filter === f);
  });
  render();
});

// Clear completed
clearBtn.addEventListener("click", function () {
  tasks = tasks.filter(function (t) { return !t.done; });
  save();
  render();
});

render();