/* ==========================================
   StudyBuddy - tasks.js
   The My Tasks page: the list of active tasks, with search, subject
   and status filters, and the Complete, Edit, and Delete buttons.
   Completed tasks leave this list and move to Completed / History.
   The add/edit pop-up lives in task-form.js.
   ========================================== */

const searchInput = document.getElementById("search-input");
const subjectFilter = document.getElementById("subject-filter");
const statusFilter = document.getElementById("status-filter");
const clearButton = document.getElementById("clear-button");
const taskListElement = document.getElementById("task-list");
const resultsSummary = document.getElementById("results-summary");
const emptyState = document.getElementById("task-empty-state");
const emptyStateTitle = document.getElementById("empty-state-title");
const emptyStateText = document.getElementById("empty-state-text");

const TASK_ACTIONS = [
  { name: "complete", label: "Complete", accessibleVerb: "Mark as complete:", className: "button--primary" },
  { name: "edit", label: "Edit", accessibleVerb: "Edit", className: "button--secondary" },
  { name: "delete", label: "Delete", accessibleVerb: "Delete", className: "button--danger" },
];

// Rebuilds the subject filter menu so it always matches the student's subjects.
function updateSubjectFilter() {
  const previouslyChosen = subjectFilter.value;

  subjectFilter.replaceChildren();

  const allOption = document.createElement("option");
  allOption.value = "";
  allOption.textContent = "All subjects";
  subjectFilter.append(allOption);

  getSubjects().forEach((subject) => {
    const option = document.createElement("option");
    option.value = subject.id;
    option.textContent = subject.name;
    subjectFilter.append(option);
  });

  // Keep the chosen subject if it still exists; otherwise go back to "All subjects".
  subjectFilter.value = previouslyChosen;
  if (subjectFilter.value !== previouslyChosen) {
    subjectFilter.value = "";
  }
}

// Shows the active tasks that match the search and the filters.
function showTaskList() {
  const allTasks = getAllTasks();
  const activeTasks = getActiveTasks();
  const matchingTasks = filterTasks(activeTasks, {
    search: searchInput.value,
    subjectId: subjectFilter.value,
    status: statusFilter.value,
  });

  taskListElement.replaceChildren();
  matchingTasks.forEach((task) => {
    taskListElement.append(createTaskRow(task, TASK_ACTIONS, { showStatus: true }));
  });

  // Three different messages: no tasks at all, nothing left to do, or no match.
  if (allTasks.length === 0) {
    emptyStateTitle.textContent = "No tasks yet";
    emptyStateText.textContent = "Select Add Task to add your first school task.";
    emptyState.hidden = false;
    resultsSummary.textContent = "";
  } else if (activeTasks.length === 0) {
    emptyStateTitle.textContent = "You are all caught up";
    emptyStateText.textContent = "Every task is done. Your finished tasks are saved in Completed / History.";
    emptyState.hidden = false;
    resultsSummary.textContent = "";
  } else if (matchingTasks.length === 0) {
    emptyStateTitle.textContent = "No tasks match your search";
    emptyStateText.textContent = "Try a different search or filter, or select Clear to see all tasks.";
    emptyState.hidden = false;
    resultsSummary.textContent = `Showing 0 of ${activeTasks.length} active ${activeTasks.length === 1 ? "task" : "tasks"}`;
  } else {
    emptyState.hidden = true;
    resultsSummary.textContent = `Showing ${matchingTasks.length} of ${activeTasks.length} active ${activeTasks.length === 1 ? "task" : "tasks"}`;
  }
}

// Refreshes the subject menu AND the list (used after any change to the tasks).
function refreshTasksScreen() {
  updateSubjectFilter();
  showTaskList();
}

// One listener on the whole list handles every button inside it ("event delegation").
function handleTaskListClick(event) {
  const button = event.target.closest("button[data-action]");

  if (button === null) {
    return;
  }

  const taskId = Number(button.dataset.taskId);
  const task = getAllTasks().find((savedTask) => savedTask.id === taskId);

  if (task === undefined) {
    return;
  }

  if (button.dataset.action === "complete") {
    completeTask(taskId);
    refreshTasksScreen();
    announceChange();
  } else if (button.dataset.action === "edit") {
    openTaskForm({ task, onSaved: refreshTasksScreen });
  } else if (button.dataset.action === "delete") {
    if (window.confirm(`Delete "${task.title}"? This cannot be undone.`)) {
      deleteTask(taskId);
      refreshTasksScreen();
      announceChange();
    }
  }
}

// The button the student pressed disappears, so move the focus to the summary line.
function announceChange() {
  resultsSummary.tabIndex = -1;
  resultsSummary.focus();
}

function handleClearClick() {
  searchInput.value = "";
  subjectFilter.value = "";
  statusFilter.value = "all";
  showTaskList();
  searchInput.focus();
}

document.getElementById("add-task-button").addEventListener("click", () => {
  openTaskForm({ onSaved: refreshTasksScreen });
});
taskListElement.addEventListener("click", handleTaskListClick);
searchInput.addEventListener("input", showTaskList);
subjectFilter.addEventListener("change", showTaskList);
statusFilter.addEventListener("change", showTaskList);
clearButton.addEventListener("click", handleClearClick);

refreshTasksScreen();

// If the page comes back from the browser's Back button, show fresh data.
window.addEventListener("pageshow", (event) => {
  if (event.persisted) {
    refreshTasksScreen();
  }
});
