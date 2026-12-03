/* ==========================================
   StudyBuddy - tasks.js
   The My Tasks page: add, edit, delete, complete,
   search, filter, and clear.
   The task rules live in task-data.js; this file only
   connects them to the buttons and the screen.
   ========================================== */

// null means "adding a new task". A number means "editing the task with that id".
let editingTaskId = null;

/* ---------- Elements on the page ---------- */

const addTaskButton = document.getElementById("add-task-button");
const taskFormSection = document.getElementById("task-form-section");
const taskFormTitle = document.getElementById("task-form-title");
const taskForm = document.getElementById("task-form");
const saveTaskButton = document.getElementById("save-task-button");
const cancelTaskButton = document.getElementById("cancel-task-button");
const taskFormMessage = document.getElementById("task-form-message");

const taskNameInput = document.getElementById("task-name-input");
const taskSubjectInput = document.getElementById("task-subject-input");
const taskDueDateInput = document.getElementById("task-due-date-input");

const searchInput = document.getElementById("search-input");
const subjectFilter = document.getElementById("subject-filter");
const clearButton = document.getElementById("clear-button");

const taskListElement = document.getElementById("task-list");
const resultsSummary = document.getElementById("results-summary");
const emptyState = document.getElementById("task-empty-state");
const emptyStateTitle = document.getElementById("empty-state-title");
const emptyStateText = document.getElementById("empty-state-text");

// Each form field is paired with its error message and its name in the error object.
const formFields = [
  { key: "name", input: taskNameInput, errorElement: document.getElementById("task-name-error") },
  { key: "subject", input: taskSubjectInput, errorElement: document.getElementById("task-subject-error") },
  { key: "dueDate", input: taskDueDateInput, errorElement: document.getElementById("task-due-date-error") },
];

/* ---------- Subject filter and suggestions ---------- */

// Rebuilds the subject filter menu and the suggestions in the form
// so they always match the subjects of the saved tasks.
function updateSubjectOptions() {
  const subjects = getSubjects();
  const previouslyChosen = subjectFilter.value.toLowerCase();

  subjectFilter.replaceChildren();

  const allSubjectsOption = document.createElement("option");
  allSubjectsOption.value = "";
  allSubjectsOption.textContent = "All subjects";
  subjectFilter.append(allSubjectsOption);

  const suggestionList = document.getElementById("subject-suggestions");
  suggestionList.replaceChildren();

  subjects.forEach((subject) => {
    const filterOption = document.createElement("option");
    filterOption.value = subject;
    filterOption.textContent = subject;
    subjectFilter.append(filterOption);

    const suggestionOption = document.createElement("option");
    suggestionOption.value = subject;
    suggestionList.append(suggestionOption);
  });

  // Keep the chosen subject if it still exists; otherwise go back to "All subjects".
  const stillExists = subjects.find((subject) => subject.toLowerCase() === previouslyChosen);
  subjectFilter.value = stillExists === undefined ? "" : stillExists;
}

/* ---------- Showing the task list ---------- */

// Builds one button for a task row.
function createActionButton(label, accessibleName, action, taskId, extraClass) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `button button--small ${extraClass}`;
  button.textContent = label;
  button.setAttribute("aria-label", accessibleName);
  button.dataset.action = action;
  button.dataset.taskId = taskId;
  return button;
}

// Builds one row in the task list.
function createTaskRow(task) {
  const row = document.createElement("li");
  row.className = "card task-item";
  if (task.completed) {
    row.classList.add("task-item--completed");
  }

  const info = document.createElement("div");
  info.className = "task-item__info";

  const nameElement = document.createElement("p");
  nameElement.className = "task-item__name";
  nameElement.textContent = task.name;

  const detailsElement = document.createElement("p");
  detailsElement.className = "task-item__details";
  detailsElement.textContent = `${task.subject} · Due ${formatDueDate(task.dueDate)}`;

  info.append(nameElement, detailsElement, createStatusBadge(task));

  const actions = document.createElement("div");
  actions.className = "task-item__actions";

  const toggleLabel = task.completed ? "Mark not complete" : "Mark complete";
  const toggleName = task.completed
    ? `Mark ${task.name} as not complete`
    : `Mark ${task.name} as complete`;

  actions.append(
    createActionButton(toggleLabel, toggleName, "toggle", task.id, "button--primary"),
    createActionButton("Edit", `Edit ${task.name}`, "edit", task.id, "button--secondary"),
    createActionButton("Delete", `Delete ${task.name}`, "delete", task.id, "button--danger")
  );

  row.append(info, actions);
  return row;
}

// Shows the tasks that match the search and the subject filter.
function showTaskList() {
  const allTasks = getAllTasks();
  const matchingTasks = sortTasksByDueDate(
    filterTasks(allTasks, searchInput.value, subjectFilter.value)
  );

  taskListElement.replaceChildren();
  matchingTasks.forEach((task) => {
    taskListElement.append(createTaskRow(task));
  });

  // Two different empty states: no tasks at all, or no tasks that match.
  if (allTasks.length === 0) {
    emptyStateTitle.textContent = "No tasks yet";
    emptyStateText.textContent = "Select Add Task to add your first school task.";
    emptyState.hidden = false;
    resultsSummary.textContent = "";
  } else if (matchingTasks.length === 0) {
    emptyStateTitle.textContent = "No tasks match your search";
    emptyStateText.textContent = "Try a different search or subject, or select Clear to see all tasks.";
    emptyState.hidden = false;
    resultsSummary.textContent = `Showing 0 of ${allTasks.length} ${allTasks.length === 1 ? "task" : "tasks"}`;
  } else {
    emptyState.hidden = true;
    resultsSummary.textContent = `Showing ${matchingTasks.length} of ${allTasks.length} ${allTasks.length === 1 ? "task" : "tasks"}`;
  }
}

// Refreshes the subject menu AND the list (used after any change to the tasks).
function refreshTasksScreen() {
  updateSubjectOptions();
  showTaskList();
}

/* ---------- The add / edit form ---------- */

function clearFormErrors() {
  formFields.forEach((field) => {
    field.errorElement.hidden = true;
    field.errorElement.textContent = "";
    field.input.removeAttribute("aria-invalid");
  });
  taskFormMessage.hidden = true;
  taskFormMessage.textContent = "";
}

// Shows an error under each field that has one.
function showFormErrors(errors) {
  clearFormErrors();

  formFields.forEach((field) => {
    if (errors[field.key] !== undefined) {
      field.errorElement.textContent = errors[field.key];
      field.errorElement.hidden = false;
      field.input.setAttribute("aria-invalid", "true");
    }
  });
}

// Opens the form. With a task it is an edit form; without one it is an add form.
function openTaskForm(task = null) {
  clearFormErrors();
  editingTaskId = task === null ? null : task.id;

  taskFormTitle.textContent = task === null ? "Add task" : "Edit task";
  saveTaskButton.textContent = task === null ? "Save task" : "Save changes";

  taskNameInput.value = task === null ? "" : task.name;
  taskSubjectInput.value = task === null ? "" : task.subject;
  taskDueDateInput.value = task === null ? "" : task.dueDate;

  taskFormSection.hidden = false;
  taskNameInput.focus();
}

function closeTaskForm() {
  taskForm.reset();
  clearFormErrors();
  editingTaskId = null;
  taskFormSection.hidden = true;
}

// Runs when the student selects Save.
function handleFormSubmit(event) {
  event.preventDefault();

  const formValues = {
    name: taskNameInput.value,
    subject: taskSubjectInput.value,
    dueDate: taskDueDateInput.value,
  };

  const errors = validateTaskInput(formValues);
  showFormErrors(errors);

  const firstInvalidField = formFields.find((field) => errors[field.key] !== undefined);
  if (firstInvalidField !== undefined) {
    firstInvalidField.input.focus();
    return;
  }

  const saved =
    editingTaskId === null ? addTask(formValues) !== null : updateTask(editingTaskId, formValues);

  if (!saved) {
    taskFormMessage.textContent =
      "We could not save this task. Check that your browser allows saving, then try again.";
    taskFormMessage.hidden = false;
    return;
  }

  closeTaskForm();
  refreshTasksScreen();
  addTaskButton.focus();
}

/* ---------- Buttons inside the task list ---------- */

// One listener on the whole list handles every button inside it ("event delegation").
// Each button says what it does (data-action) and which task it belongs to (data-task-id).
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

  if (button.dataset.action === "toggle") {
    toggleTaskCompleted(taskId);
    refreshTasksScreen();
  } else if (button.dataset.action === "edit") {
    openTaskForm(task);
  } else if (button.dataset.action === "delete") {
    if (window.confirm(`Delete "${task.name}"? This cannot be undone.`)) {
      deleteTask(taskId);

      // If the deleted task was open in the form, close the form.
      if (editingTaskId === taskId) {
        closeTaskForm();
      }

      refreshTasksScreen();
    }
  }
}

/* ---------- Search, filter, and clear ---------- */

function handleClearClick() {
  searchInput.value = "";
  subjectFilter.value = "";
  showTaskList();
  searchInput.focus();
}

/* ---------- Connect everything ---------- */

addTaskButton.addEventListener("click", () => openTaskForm());
cancelTaskButton.addEventListener("click", () => {
  closeTaskForm();
  addTaskButton.focus();
});
taskForm.addEventListener("submit", handleFormSubmit);
taskListElement.addEventListener("click", handleTaskListClick);
searchInput.addEventListener("input", showTaskList);
subjectFilter.addEventListener("change", showTaskList);
clearButton.addEventListener("click", handleClearClick);

refreshTasksScreen();

// If the page comes back from the browser's Back button, show fresh data.
window.addEventListener("pageshow", (event) => {
  if (event.persisted) {
    refreshTasksScreen();
  }
});
