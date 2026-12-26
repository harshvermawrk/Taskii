const STORAGE_KEY = "taski.tasks.v1";
const taskForm = document.querySelector("#task-form");
const taskInput = document.querySelector("#task-input");
const taskList = document.querySelector("#task-list");
const emptyState = document.querySelector("#empty-state");
const emptyTitle = document.querySelector("#empty-title");
const emptyCopy = document.querySelector("#empty-copy");
const taskCount = document.querySelector("#task-count");
const progressCount = document.querySelector("#progress-count");
const progressBar = document.querySelector(".progress-track");
const progressFill = document.querySelector(".progress-fill");
const formMessage = document.querySelector("#form-message");
const filterButtons = document.querySelectorAll(".filter-button");

let tasks = loadTasks();
let activeFilter = "all";

document.querySelector("#today-date").textContent = new Intl.DateTimeFormat("en", {
  weekday: "long",
  month: "long",
  day: "numeric",
}).format(new Date()).toUpperCase();

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = taskInput.value.trim();

  if (!title) {
    formMessage.textContent = "Enter a task before adding it.";
    taskInput.focus();
    return;
  }

  tasks.unshift({
    id: createTaskId(),
    title,
    completed: false,
  });
  taskInput.value = "";
  formMessage.textContent = "";
  persistAndRender();
  taskInput.focus();
});

taskInput.addEventListener("input", () => {
  if (formMessage.textContent) {
    formMessage.textContent = "";
  }
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach((filterButton) => {
      const isActive = filterButton === button;
      filterButton.classList.toggle("is-active", isActive);
      filterButton.setAttribute("aria-pressed", String(isActive));
    });
    renderTasks();
  });
});

taskList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) {
    return;
  }

  const taskItem = button.closest("[data-task-id]");
  const task = tasks.find((item) => item.id === taskItem.dataset.taskId);
  if (!task) {
    return;
  }

  if (button.dataset.action === "toggle") {
    task.completed = !task.completed;
  } else if (button.dataset.action === "delete") {
    tasks = tasks.filter((item) => item.id !== task.id);
  }

  persistAndRender();
});

function loadTasks() {
  const storedTasks = localStorage.getItem(STORAGE_KEY);
  if (!storedTasks) {
    return [];
  }

  const parsedTasks = JSON.parse(storedTasks);
  if (!Array.isArray(parsedTasks)) {
    throw new Error("Saved Taski data is not a task list.");
  }

  return parsedTasks.filter((task) =>
    task
    && typeof task.id === "string"
    && typeof task.title === "string"
    && typeof task.completed === "boolean"
  );
}

function createTaskId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function persistAndRender() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  renderTasks();
}

function renderTasks() {
  const completedCount = tasks.filter((task) => task.completed).length;
  const activeTasks = tasks.filter((task) => !task.completed);
  const visibleTasks = tasks.filter((task) => {
    if (activeFilter === "active") {
      return !task.completed;
    }
    if (activeFilter === "completed") {
      return task.completed;
    }
    return true;
  });
  const progress = tasks.length === 0 ? 0 : Math.round((completedCount / tasks.length) * 100);

  taskCount.textContent = String(tasks.length);
  progressCount.textContent = `${completedCount} of ${tasks.length} done`;
  progressBar.setAttribute("aria-valuenow", String(progress));
  progressFill.style.width = `${progress}%`;
  taskList.replaceChildren(...visibleTasks.map(createTaskElement));

  const isEmpty = visibleTasks.length === 0;
  taskList.hidden = isEmpty;
  emptyState.classList.toggle("is-visible", isEmpty);

  if (tasks.length === 0) {
    emptyTitle.textContent = "A fresh start.";
    emptyCopy.textContent = "Add your first task and make today count.";
  } else if (activeFilter === "active" && activeTasks.length === 0) {
    emptyTitle.textContent = "All caught up.";
    emptyCopy.textContent = "You’ve completed every task on your list.";
  } else if (activeFilter === "completed") {
    emptyTitle.textContent = "Nothing completed yet.";
    emptyCopy.textContent = "Completed tasks will show up here.";
  }
}

function createTaskElement(task) {
  const item = document.createElement("li");
  item.className = `task-item${task.completed ? " is-completed" : ""}`;
  item.dataset.taskId = task.id;

  const toggleButton = document.createElement("button");
  toggleButton.className = "task-toggle";
  toggleButton.type = "button";
  toggleButton.dataset.action = "toggle";
  toggleButton.setAttribute("aria-label", `${task.completed ? "Mark as active" : "Complete"}: ${task.title}`);
  toggleButton.setAttribute("aria-pressed", String(task.completed));
  toggleButton.innerHTML = task.completed
    ? '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m3.5 8.2 2.8 2.7 6.2-6.1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    : "";

  const taskText = document.createElement("span");
  taskText.className = "task-text";
  taskText.textContent = task.title;

  const deleteButton = document.createElement("button");
  deleteButton.className = "delete-button";
  deleteButton.type = "button";
  deleteButton.dataset.action = "delete";
  deleteButton.setAttribute("aria-label", `Delete: ${task.title}`);
  deleteButton.innerHTML = '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4.5 6h11M8 6V4.5h4V6m2.5 0-.6 9.2H6.1L5.5 6m2.8 2.2v4.7m3.4-4.7v4.7" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  item.append(toggleButton, taskText, deleteButton);
  return item;
}

renderTasks();
