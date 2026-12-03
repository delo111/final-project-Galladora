/* ==========================================
   StudyBuddy - task-ui.js
   Small pieces of screen code that more than one page uses:
   status badges, short task lists, summary cards, progress bar.
   Needs storage.js and task-data.js to be loaded first.
   ========================================== */

// Builds the "Completed", "Overdue", or "Pending" badge for a task.
function createStatusBadge(task) {
  const badge = document.createElement("span");
  badge.className = "status-badge";

  if (task.completed) {
    badge.classList.add("status-badge--completed");
    badge.textContent = "Completed";
  } else if (isTaskOverdue(task)) {
    badge.classList.add("status-badge--overdue");
    badge.textContent = "Overdue";
  } else {
    badge.textContent = "Pending";
  }

  return badge;
}

// Builds one list item for a task: its name, then its subject and due date.
function createTaskListItem(task, showStatus = false) {
  const listItem = document.createElement("li");
  listItem.className = "task-list__item";

  const nameElement = document.createElement("p");
  nameElement.className = "task-list__name";
  nameElement.textContent = task.name;

  const detailsElement = document.createElement("p");
  detailsElement.className = "task-list__details";
  detailsElement.textContent = `${task.subject} · Due ${formatDueDate(task.dueDate)}`;

  listItem.append(nameElement, detailsElement);

  if (showStatus) {
    listItem.append(createStatusBadge(task));
  }

  return listItem;
}

// Fills a container with a short task list, or with a friendly message if there are none.
function renderTaskList(containerElement, tasks, emptyMessage, showStatus = false) {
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
    taskList.append(createTaskListItem(task, showStatus));
  });

  containerElement.append(taskList);
}

// Fills the four summary cards (Dashboard and My Progress both use this).
function showTaskSummaryCards() {
  const taskCounts = getTaskCounts();

  document.getElementById("total-tasks-value").textContent = taskCounts.total;
  document.getElementById("completed-tasks-value").textContent = taskCounts.completed;
  document.getElementById("remaining-tasks-value").textContent = taskCounts.remaining;
  document.getElementById("overdue-tasks-value").textContent = taskCounts.overdue;
}

// Fills the progress bar, the percentage, and the caption (Dashboard and My Progress).
function showProgressBar() {
  const taskCounts = getTaskCounts();
  const progressPercentage = getProgressPercentage();

  document.getElementById("progress-percentage").textContent = `${progressPercentage}%`;
  document.getElementById("progress-bar-fill").style.width = `${progressPercentage}%`;
  document.getElementById("progress-bar").setAttribute("aria-valuenow", progressPercentage);
  document.getElementById("progress-caption").textContent =
    `Tasks completed: ${taskCounts.completed} of ${taskCounts.total}`;
}

// Fills the "Upcoming deadlines" panel (Dashboard and Calendar both use this).
function showUpcomingDeadlines() {
  renderTaskList(
    document.getElementById("upcoming-deadlines-content"),
    getUpcomingTasks(),
    "No upcoming deadlines yet."
  );
}
