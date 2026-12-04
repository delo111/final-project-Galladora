/* ==========================================
   StudyBuddy - progress.js
   The Completed / History page: overall progress, every completed task
   (with the day it was completed), and a Restore button for tasks that
   were marked as done by mistake.
   ========================================== */

const completedListElement = document.getElementById("completed-list");
const completedEmptyState = document.getElementById("completed-empty-state");
const completedCountText = document.getElementById("completed-count-text");

const HISTORY_ACTIONS = [
  { name: "restore", label: "Restore", accessibleVerb: "Restore", className: "button--secondary" },
  { name: "delete", label: "Delete", accessibleVerb: "Delete permanently", className: "button--danger" },
];

function showHistoryPage() {
  const taskCounts = getTaskCounts();
  const completedTasks = getCompletedTasks();

  document.getElementById("total-tasks-value").textContent = taskCounts.total;
  document.getElementById("completed-tasks-value").textContent = taskCounts.completed;
  document.getElementById("remaining-tasks-value").textContent = taskCounts.active;
  document.getElementById("overdue-tasks-value").textContent = taskCounts.overdue;
  showProgressBar();

  completedListElement.replaceChildren();
  completedTasks.forEach((task) => {
    completedListElement.append(createTaskRow(task, HISTORY_ACTIONS, { showCompletedDate: true }));
  });

  completedEmptyState.hidden = completedTasks.length > 0;
  completedCountText.textContent =
    `${completedTasks.length} completed ${completedTasks.length === 1 ? "task" : "tasks"}`;

  renderTaskList(
    document.getElementById("still-to-do-content"),
    getActiveTasks().slice(0, 5),
    "Nothing left to do. Great work!",
    { showStatus: true }
  );
}

// One listener on the whole list handles the Restore and Delete buttons.
function handleCompletedListClick(event) {
  const button = event.target.closest("button[data-action]");

  if (button === null) {
    return;
  }

  const taskId = Number(button.dataset.taskId);
  const task = getAllTasks().find((savedTask) => savedTask.id === taskId);

  if (task === undefined) {
    return;
  }

  if (button.dataset.action === "restore") {
    restoreTask(taskId);
    showHistoryPage();
  } else if (button.dataset.action === "delete") {
    if (window.confirm(`Delete "${task.title}" permanently? This cannot be undone.`)) {
      deleteTask(taskId);
      showHistoryPage();
    }
  }

  // The button the student pressed disappears, so move the focus to the count line.
  completedCountText.tabIndex = -1;
  completedCountText.focus();
}

completedListElement.addEventListener("click", handleCompletedListClick);

showHistoryPage();

// If the page comes back from the browser's Back button, show fresh data.
window.addEventListener("pageshow", (event) => {
  if (event.persisted) {
    showHistoryPage();
  }
});
