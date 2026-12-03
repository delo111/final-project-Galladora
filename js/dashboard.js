/* ==========================================
   StudyBuddy - dashboard.js
   Shows the task information on the dashboard
   page (app.html): summary cards, progress,
   upcoming deadlines, and recent tasks.
   ========================================== */

// Fills the three summary cards with the real task counts.
function showSummaryCards() {
  const taskCounts = getTaskCounts();

  const totalTasksElement = document.getElementById("total-tasks-value");
  const completedTasksElement = document.getElementById("completed-tasks-value");
  const remainingTasksElement = document.getElementById("remaining-tasks-value");

  totalTasksElement.textContent = taskCounts.total;
  completedTasksElement.textContent = taskCounts.completed;
  remainingTasksElement.textContent = taskCounts.remaining;
}

// Fills the progress bar, the percentage, and the caption with real data.
function showOverallProgress() {
  const taskCounts = getTaskCounts();
  const progressPercentage = getProgressPercentage();

  const percentageElement = document.getElementById("progress-percentage");
  const progressBarElement = document.getElementById("progress-bar");
  const progressFillElement = document.getElementById("progress-bar-fill");
  const captionElement = document.getElementById("progress-caption");

  percentageElement.textContent = `${progressPercentage}%`;
  progressFillElement.style.width = `${progressPercentage}%`;
  progressBarElement.setAttribute("aria-valuenow", progressPercentage);
  captionElement.textContent = `Tasks completed: ${taskCounts.completed} of ${taskCounts.total}`;
}

// Builds one list item for a task: its name, then its subject and due date.
function createTaskListItem(task) {
  const listItem = document.createElement("li");
  listItem.className = "task-list__item";

  const nameElement = document.createElement("p");
  nameElement.className = "task-list__name";
  nameElement.textContent = task.name;

  const detailsElement = document.createElement("p");
  detailsElement.className = "task-list__details";
  detailsElement.textContent = `${task.subject} · Due ${formatDueDate(task.dueDate)}`;

  listItem.append(nameElement, detailsElement);
  return listItem;
}

// Fills the "Upcoming deadlines" panel with the next unfinished tasks.
function showUpcomingDeadlines() {
  const upcomingTasks = getUpcomingTasks();
  const contentElement = document.getElementById("upcoming-deadlines-content");

  // Remove the placeholder text before adding anything new.
  contentElement.replaceChildren();

  if (upcomingTasks.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "empty-message";
    emptyMessage.textContent = "No upcoming deadlines yet.";
    contentElement.append(emptyMessage);
    return;
  }

  const taskList = document.createElement("ul");
  taskList.className = "task-list";

  upcomingTasks.forEach((task) => {
    taskList.append(createTaskListItem(task));
  });

  contentElement.append(taskList);
}

// Fills the "Recent tasks" panel with the newest unfinished tasks.
function showRecentTasks() {
  const recentTasks = getRecentTasks();
  const contentElement = document.getElementById("recent-tasks-content");

  // Remove the placeholder text before adding anything new.
  contentElement.replaceChildren();

  if (recentTasks.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "empty-message";
    emptyMessage.textContent = "No active tasks right now.";
    contentElement.append(emptyMessage);
    return;
  }

  const taskList = document.createElement("ul");
  taskList.className = "task-list";

  recentTasks.forEach((task) => {
    taskList.append(createTaskListItem(task));
  });

  contentElement.append(taskList);
}

// Runs as soon as the page loads.
showSummaryCards();
showOverallProgress();
showUpcomingDeadlines();
showRecentTasks();