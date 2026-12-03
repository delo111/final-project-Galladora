/* ==========================================
   StudyBuddy - progress.js
   The My Progress page: counts, percentage, progress bar,
   and the completed and remaining task lists.
   The shared pieces live in task-ui.js.
   ========================================== */

// Fills the two lists: completed tasks and remaining tasks.
function showProgressLists() {
  const hasNoTasks = getTaskCounts().total === 0;

  renderTaskList(
    document.getElementById("completed-tasks-content"),
    getCompletedTasks(),
    hasNoTasks ? "You have no tasks yet. Add some in My Tasks." : "No completed tasks yet."
  );

  renderTaskList(
    document.getElementById("remaining-tasks-content"),
    getRemainingTasks(),
    hasNoTasks ? "You have no tasks yet. Add some in My Tasks." : "Nothing left to do. Great work!",
    true
  );
}

// Fills the whole page with the latest saved data.
function showProgressPage() {
  showTaskSummaryCards();
  showProgressBar();
  showProgressLists();
}

showProgressPage();

// If the page comes back from the browser's Back button, show fresh data.
window.addEventListener("pageshow", (event) => {
  if (event.persisted) {
    showProgressPage();
  }
});
