/* ==========================================
   StudyBuddy - task-form.js
   The add / edit task pop-up. Every page that adds or edits a task
   (Dashboard, My Tasks, Calendar) uses this same pop-up, so the form
   is written only once.
   Needs storage.js, date-utils.js, subject-data.js, and task-data.js.
   ========================================== */

const TASK_DIALOG_HTML = `
  <dialog class="dialog" id="task-dialog" aria-labelledby="task-dialog-title">
    <h2 class="dialog__title" id="task-dialog-title">Add task</h2>

    <form id="task-dialog-form" novalidate>
      <div class="form-grid">
        <div class="form-field">
          <label for="task-title-input">Title</label>
          <input class="form-input" id="task-title-input" type="text" maxlength="100" autocomplete="off">
          <p class="form-error" id="task-title-error" hidden></p>
        </div>

        <div class="form-field">
          <label for="task-description-input">Description (optional)</label>
          <textarea class="form-input" id="task-description-input" maxlength="500"></textarea>
          <p class="form-error" id="task-description-error" hidden></p>
        </div>

        <div class="form-grid form-grid--two">
          <div class="form-field">
            <label for="task-subject-select">Subject</label>
            <select class="form-input" id="task-subject-select"></select>
            <p class="form-error" id="task-subjectId-error" hidden></p>
          </div>

          <div class="form-field">
            <label for="task-due-date-input">Due date</label>
            <input class="form-input" id="task-due-date-input" type="date">
            <p class="form-error" id="task-dueDate-error" hidden></p>
          </div>
        </div>

        <div class="form-grid form-grid--two">
          <div class="form-field">
            <label for="task-priority-select">Priority</label>
            <select class="form-input" id="task-priority-select">
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <div class="form-field">
            <label for="task-status-select">Status</label>
            <select class="form-input" id="task-status-select">
              <option value="todo">To do</option>
              <option value="in-progress">In progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>
      </div>

      <p class="form-error" id="task-form-message" role="alert" hidden></p>

      <div class="form-actions">
        <button class="button button--danger" id="task-delete-button" type="button" hidden>Delete</button>
        <span class="dialog__spacer"></span>
        <button class="button button--secondary" id="task-cancel-button" type="button">Cancel</button>
        <button class="button button--primary" id="task-save-button" type="submit">Save task</button>
      </div>
    </form>
  </dialog>
`;

// What the pop-up is doing right now.
const taskFormState = { taskId: null, onSaved: null };

// Each form field is paired with its error message and its name in the error object.
function getTaskFormFields() {
  return [
    { key: "title", input: document.getElementById("task-title-input"), error: document.getElementById("task-title-error") },
    { key: "description", input: document.getElementById("task-description-input"), error: document.getElementById("task-description-error") },
    { key: "subjectId", input: document.getElementById("task-subject-select"), error: document.getElementById("task-subjectId-error") },
    { key: "dueDate", input: document.getElementById("task-due-date-input"), error: document.getElementById("task-dueDate-error") },
  ];
}

function clearTaskFormErrors() {
  getTaskFormFields().forEach((field) => {
    field.error.hidden = true;
    field.error.textContent = "";
    field.input.removeAttribute("aria-invalid");
    field.input.removeAttribute("aria-describedby");
  });

  const message = document.getElementById("task-form-message");
  message.hidden = true;
  message.textContent = "";
}

function showTaskFormErrors(errors) {
  clearTaskFormErrors();

  getTaskFormFields().forEach((field) => {
    if (errors[field.key] !== undefined) {
      field.error.textContent = errors[field.key];
      field.error.hidden = false;
      field.input.setAttribute("aria-invalid", "true");
      field.input.setAttribute("aria-describedby", field.error.id);
    }
  });
}

// Fills the subject menu with the student's own subjects.
function fillTaskSubjectOptions(selectedSubjectId) {
  const select = document.getElementById("task-subject-select");
  const subjects = getSubjects();

  select.replaceChildren();

  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = subjects.length === 0 ? "Add a subject first" : "Choose a subject";
  select.append(placeholder);

  subjects.forEach((subject) => {
    const option = document.createElement("option");
    option.value = subject.id;
    option.textContent = subject.name;
    select.append(option);
  });

  select.value = selectedSubjectId === null ? "" : String(selectedSubjectId);
}

// Runs when the student selects Save.
function handleTaskFormSubmit(event) {
  event.preventDefault();

  const input = {
    title: document.getElementById("task-title-input").value,
    description: document.getElementById("task-description-input").value,
    subjectId: document.getElementById("task-subject-select").value,
    dueDate: document.getElementById("task-due-date-input").value,
    priority: document.getElementById("task-priority-select").value,
    status: document.getElementById("task-status-select").value,
  };

  const errors = validateTaskInput(input);
  showTaskFormErrors(errors);

  const firstInvalidField = getTaskFormFields().find((field) => errors[field.key] !== undefined);
  if (firstInvalidField !== undefined) {
    firstInvalidField.input.focus();
    return;
  }

  const saved =
    taskFormState.taskId === null ? addTask(input) !== null : updateTask(taskFormState.taskId, input);

  if (!saved) {
    const message = document.getElementById("task-form-message");
    message.textContent = "We could not save this task. Check that your browser allows saving, then try again.";
    message.hidden = false;
    return;
  }

  closeTaskForm();

  if (taskFormState.onSaved !== null) {
    taskFormState.onSaved();
  }
}

function closeTaskForm() {
  const dialog = document.getElementById("task-dialog");

  if (dialog.open) {
    dialog.close();
  }
}

// Runs when the student selects Delete inside the pop-up.
function handleTaskDeleteClick() {
  const task = getAllTasks().find((savedTask) => savedTask.id === taskFormState.taskId);

  if (task === undefined) {
    return;
  }

  if (window.confirm(`Delete "${task.title}"? This cannot be undone.`)) {
    deleteTask(task.id);
    closeTaskForm();

    if (taskFormState.onSaved !== null) {
      taskFormState.onSaved();
    }
  }
}

// Adds the pop-up to the page the first time it is needed.
function ensureTaskDialog() {
  if (document.getElementById("task-dialog") !== null) {
    return;
  }

  document.body.insertAdjacentHTML("beforeend", TASK_DIALOG_HTML);

  document.getElementById("task-dialog-form").addEventListener("submit", handleTaskFormSubmit);
  document.getElementById("task-cancel-button").addEventListener("click", closeTaskForm);
  document.getElementById("task-delete-button").addEventListener("click", handleTaskDeleteClick);
}

// Opens the pop-up.
//   options.task      - a task to edit (leave out to add a new task)
//   options.dueDate   - the due date to start with, for example when a calendar date was clicked
//   options.onSaved   - a function to run after a task was saved or deleted
function openTaskForm(options = {}) {
  ensureTaskDialog();

  const task = options.task || null;
  taskFormState.taskId = task === null ? null : task.id;
  taskFormState.onSaved = options.onSaved || null;

  clearTaskFormErrors();
  fillTaskSubjectOptions(task === null ? null : task.subjectId);

  document.getElementById("task-dialog-title").textContent = task === null ? "Add task" : "Edit task";
  document.getElementById("task-save-button").textContent = task === null ? "Save task" : "Save changes";
  document.getElementById("task-delete-button").hidden = task === null;

  document.getElementById("task-title-input").value = task === null ? "" : task.title;
  document.getElementById("task-description-input").value = task === null ? "" : task.description;
  document.getElementById("task-due-date-input").value = task === null ? options.dueDate || "" : task.dueDate;
  document.getElementById("task-priority-select").value = task === null ? "medium" : task.priority;
  document.getElementById("task-status-select").value = task === null ? "todo" : task.status;

  document.getElementById("task-dialog").showModal();
  document.getElementById("task-title-input").focus();
}
