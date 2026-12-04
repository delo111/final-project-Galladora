/* ==========================================
   StudyBuddy - dashboard.js
   The Dashboard (app.html): a quick overview of the student's work.
   The shared pieces live in task-ui.js and task-form.js.
   ========================================== */

// "Welcome back, Maya!"
function showWelcome() {
  const account = getCurrentAccount();
  const name = account === null ? "there" : account.name;

  document.getElementById("welcome-title").textContent = `Welcome back, ${name}!`;
}

function showSummaryCards() {
  const taskCounts = getTaskCounts();

  document.getElementById("active-tasks-value").textContent = taskCounts.active;
  document.getElementById("in-progress-tasks-value").textContent = taskCounts.inProgress;
  document.getElementById("completed-tasks-value").textContent = taskCounts.completed;
  document.getElementById("overdue-tasks-value").textContent = taskCounts.overdue;
}

// Fills the whole dashboard with the latest saved data.
function showDashboard() {
  showWelcome();
  showSummaryCards();
  showProgressBar();

  renderTaskList(
    document.getElementById("upcoming-deadlines-content"),
    getUpcomingTasks(),
    "No upcoming deadlines. Use Quick add task to plan your next one.",
    { showStatus: true }
  );

  renderTaskList(
    document.getElementById("overdue-tasks-content"),
    getOverdueTasks().slice(0, 5),
    "Nothing is overdue. Great job staying on track!"
  );
}

// Quick Add opens the same pop-up as My Tasks; the dashboard refreshes after saving.
document.getElementById("quick-add-button").addEventListener("click", () => {
  openTaskForm({ onSaved: showDashboard });
});

showDashboard();

// If the page comes back from the browser's Back button, show fresh data.
window.addEventListener("pageshow", (event) => {
  if (event.persisted) {
    showDashboard();
  }
});
