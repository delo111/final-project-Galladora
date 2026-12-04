/* ==========================================
   StudyBuddy - dashboard.js
   Shows the task information on the dashboard page (app.html).
   The shared pieces live in task-ui.js.
   ========================================== */

// Fills the "Recent tasks" panel with the newest unfinished tasks.
function showRecentTasks() {
  renderTaskList(
    document.getElementById("recent-tasks-content"),
    getRecentTasks(),
    "No active tasks right now."
  );
}

// Fills the whole dashboard with the latest saved data.
function showDashboard() {
  showTaskSummaryCards();
  showProgressBar();
  showUpcomingDeadlines();
  showRecentTasks();
}

showDashboard();

// If the page comes back from the browser's Back button, show fresh data.
window.addEventListener("pageshow", (event) => {
  if (event.persisted) {
    showDashboard();
  }
});
