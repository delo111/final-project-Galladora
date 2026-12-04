/* ==========================================
   StudyBuddy - task-ui.js
   Pieces of screen code that more than one page uses:
   subject chips, badges, task lists, task rows, progress bar.
   Needs storage.js, date-utils.js, subject-data.js, and
   task-data.js to be loaded first.
   ========================================== */

// A colored pill with the subject's name.
function createSubjectChip(subjectId) {
  const chip = document.createElement("span");
  chip.className = "subject-chip";
  chip.style.setProperty("--subject-color", getSubjectColor(subjectId));
  chip.textContent = getSubjectName(subjectId);
  return chip;
}

function createBadge(text, extraClass) {
  const badge = document.createElement("span");
  badge.className = `badge ${extraClass}`;
  badge.textContent = text;
  return badge;
}

// Returns a safe title, including for tasks saved by an older app version.
function getDisplayTaskTitle(task) {
  const title =
    task.title ?? task.taskTitle ?? task.taskName ?? task.name;

  return typeof title === "string" && title.trim() !== ""
    ? title.trim()
    : "Untitled task";
}

// "Completed", "Overdue", "In progress", or "To do".
function createStatusBadge(task) {
  if (isTaskCompleted(task)) {
    return createBadge("Completed", "badge--completed");
  }

  if (isTaskOverdue(task)) {
    return createBadge("Overdue", "badge--overdue");
  }

  return createBadge(TASK_STATUS_LABELS[task.status], `badge--${task.status}`);
}

// "High priority", "Medium priority", or "Low priority".
function createPriorityBadge(priority) {
  return createBadge(`${TASK_PRIORITY_LABELS[priority]} priority`, `badge--${priority}`);
}

// The row of small details under a task title.
// options.showStatus: also show the status badge.
// options.showCompletedDate: show the completion date as well as the due date.
function createTaskMeta(task, options = {}) {
  const meta = document.createElement("div");
  meta.className = "task-meta";

  const dueText = document.createElement("span");
  dueText.textContent = `Due ${formatDueDate(task.dueDate)}`;

  meta.append(createSubjectChip(task.subjectId), dueText);

  if (options.showCompletedDate && task.completedAt) {
    const completedText = document.createElement("span");
    completedText.textContent = `Completed ${formatDueDate(task.completedAt)}`;
    meta.append(completedText);
  }

  meta.append(createPriorityBadge(task.priority));

  if (options.showStatus) {
    meta.append(createStatusBadge(task));
  }

  return meta;
}

// One item in a short task list: the title, then the details.
function createTaskListItem(task, options = {}) {
  const listItem = document.createElement("li");
  listItem.className = "task-list__item";

  const nameElement = document.createElement("p");
  nameElement.className = "task-list__name";
  nameElement.textContent = getDisplayTaskTitle(task);

  listItem.append(nameElement, createTaskMeta(task, options));
  return listItem;
}

// Fills a container with a short task list, or with a friendly message if there are none.
function renderTaskList(containerElement, tasks, emptyMessage, options = {}) {
  containerElement.replaceChildren();

  if (tasks.length === 0) {
    const emptyElement = document.createElement("p");
    emptyElement.className = "empty-message";
    emptyElement.textContent = emptyMessage;
    containerElement.append(emptyElement);
    return;
  }

  const taskList = document.createElement("ul");
  taskList.className = "task-list";

  tasks.forEach((task) => {
    taskList.append(createTaskListItem(task, options));
  });

  containerElement.append(taskList);
}

// Builds one button for a task row. Each button says what it does (data-action)
// and which task it belongs to (data-task-id), so one listener can handle them all.
function createTaskActionButton(action, task) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `button button--small ${action.className}`;
  button.textContent = action.label;
  button.setAttribute("aria-label", `${action.accessibleVerb} ${getDisplayTaskTitle(task)}`);
  button.dataset.action = action.name;
  button.dataset.taskId = task.id;
  return button;
}

// A full task row with buttons (used on My Tasks and Completed / History).
// actions: [{ name, label, accessibleVerb, className }]
function createTaskRow(task, actions, options = {}) {
  const row = document.createElement("li");
  row.className = "card task-item";

  const info = document.createElement("div");
  info.className = "task-item__info";

  const titleElement = document.createElement("p");
  titleElement.className = "task-item__title";
  titleElement.textContent = getDisplayTaskTitle(task);
  info.append(titleElement);

  if (task.description !== "") {
    const descriptionElement = document.createElement("p");
    descriptionElement.className = "task-item__description";
    descriptionElement.textContent = task.description;
    info.append(descriptionElement);
  }

  info.append(createTaskMeta(task, options));

  const actionsElement = document.createElement("div");
  actionsElement.className = "task-item__actions";
  actions.forEach((action) => actionsElement.append(createTaskActionButton(action, task)));

  row.append(info, actionsElement);
  return row;
}

// Fills the progress bar, the percentage, and the caption (Dashboard and History).
function showProgressBar() {
  const taskCounts = getTaskCounts();
  const progressPercentage = getProgressPercentage();

  document.getElementById("progress-percentage").textContent = `${progressPercentage}%`;
  document.getElementById("progress-bar-fill").style.width = `${progressPercentage}%`;
  document.getElementById("progress-bar").setAttribute("aria-valuenow", progressPercentage);
  document.getElementById("progress-caption").textContent =
    `Tasks completed: ${taskCounts.completed} of ${taskCounts.total}`;
}
