/* ==========================================
   StudyBuddy - subjects.js
   The My Subjects page: add, rename, recolor, and delete subjects.
   The subject rules live in subject-data.js.
   ========================================== */

// null means "adding a new subject". A number means "editing the subject with that id".
let editingSubjectId = null;

const addSubjectButton = document.getElementById("add-subject-button");
const subjectFormSection = document.getElementById("subject-form-section");
const subjectFormTitle = document.getElementById("subject-form-title");
const subjectForm = document.getElementById("subject-form");
const subjectNameInput = document.getElementById("subject-name-input");
const subjectNameError = document.getElementById("subject-name-error");
const subjectColorError = document.getElementById("subject-color-error");
const subjectFormMessage = document.getElementById("subject-form-message");
const colorChoices = document.getElementById("color-choices");
const subjectGrid = document.getElementById("subject-grid");
const subjectEmptyState = document.getElementById("subject-empty-state");

// Builds the colored squares the student can pick from.
function buildColorChoices() {
  SUBJECT_COLORS.forEach((color) => {
    const label = document.createElement("label");
    label.className = "color-swatch";

    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "subject-color";
    radio.value = color.value;

    const box = document.createElement("span");
    box.className = "color-swatch__box";
    box.style.setProperty("--swatch-color", color.value);

    const name = document.createElement("span");
    name.className = "visually-hidden";
    name.textContent = color.name;

    label.append(radio, box, name);
    colorChoices.append(label);
  });
}

function getChosenColor() {
  const checked = colorChoices.querySelector("input:checked");
  return checked === null ? "" : checked.value;
}

function setChosenColor(colorValue) {
  colorChoices.querySelectorAll("input").forEach((radio) => {
    radio.checked = radio.value === colorValue;
  });
}

function clearSubjectFormErrors() {
  [subjectNameError, subjectColorError, subjectFormMessage].forEach((element) => {
    element.hidden = true;
    element.textContent = "";
  });
  subjectNameInput.removeAttribute("aria-invalid");
  subjectNameInput.removeAttribute("aria-describedby");
}

// Opens the form. With a subject it is an edit form; without one it is an add form.
function openSubjectForm(subject = null) {
  clearSubjectFormErrors();
  editingSubjectId = subject === null ? null : subject.id;

  subjectFormTitle.textContent = subject === null ? "Add subject" : "Edit subject";
  subjectNameInput.value = subject === null ? "" : subject.name;

  // A new subject starts with the first color that is not used yet.
  const usedColors = getSubjects().map((savedSubject) => savedSubject.color);
  const freeColor = SUBJECT_COLORS.find((color) => !usedColors.includes(color.value));
  setChosenColor(subject === null ? (freeColor || SUBJECT_COLORS[0]).value : subject.color);

  subjectFormSection.hidden = false;
  subjectNameInput.focus();
}

function closeSubjectForm() {
  subjectForm.reset();
  clearSubjectFormErrors();
  editingSubjectId = null;
  subjectFormSection.hidden = true;
}

function handleSubjectFormSubmit(event) {
  event.preventDefault();

  const input = { name: subjectNameInput.value, color: getChosenColor() };
  const errors = validateSubjectInput(input, editingSubjectId);

  clearSubjectFormErrors();

  if (errors.name !== undefined) {
    subjectNameError.textContent = errors.name;
    subjectNameError.hidden = false;
    subjectNameInput.setAttribute("aria-invalid", "true");
    subjectNameInput.setAttribute("aria-describedby", subjectNameError.id);
    subjectNameInput.focus();
  }

  if (errors.color !== undefined) {
    subjectColorError.textContent = errors.color;
    subjectColorError.hidden = false;
  }

  if (Object.keys(errors).length > 0) {
    return;
  }

  const saved = editingSubjectId === null ? addSubject(input) !== null : updateSubject(editingSubjectId, input);

  if (!saved) {
    subjectFormMessage.textContent = "We could not save this subject. Check that your browser allows saving.";
    subjectFormMessage.hidden = false;
    return;
  }

  closeSubjectForm();
  showSubjects();
  addSubjectButton.focus();
}

// Builds one card for a subject.
function createSubjectCard(subject) {
  const counts = countTasksForSubject(subject.id);

  const card = document.createElement("li");
  card.className = "card subject-card";
  card.style.setProperty("--subject-color", subject.color);

  const info = document.createElement("div");

  const nameElement = document.createElement("p");
  nameElement.className = "subject-card__name";
  nameElement.textContent = subject.name;

  const countsElement = document.createElement("p");
  countsElement.className = "subject-card__counts";
  countsElement.textContent =
    `${counts.active} active ${counts.active === 1 ? "task" : "tasks"} · ${counts.completed} completed`;

  info.append(nameElement, countsElement);

  const actions = document.createElement("div");
  actions.className = "subject-card__actions";

  [
    { action: "edit", label: "Edit", className: "button--secondary" },
    { action: "delete", label: "Delete", className: "button--danger" },
  ].forEach((buttonInfo) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `button button--small ${buttonInfo.className}`;
    button.textContent = buttonInfo.label;
    button.setAttribute("aria-label", `${buttonInfo.label} subject ${subject.name}`);
    button.dataset.action = buttonInfo.action;
    button.dataset.subjectId = subject.id;
    actions.append(button);
  });

  card.append(info, actions);
  return card;
}

function showSubjects() {
  const subjects = getSubjects();

  subjectGrid.replaceChildren();
  subjects.forEach((subject) => subjectGrid.append(createSubjectCard(subject)));
  subjectEmptyState.hidden = subjects.length > 0;
}

// One listener on the whole grid handles the Edit and Delete buttons.
function handleSubjectGridClick(event) {
  const button = event.target.closest("button[data-action]");

  if (button === null) {
    return;
  }

  const subject = getSubjectById(Number(button.dataset.subjectId));

  if (subject === undefined) {
    return;
  }

  if (button.dataset.action === "edit") {
    openSubjectForm(subject);
  } else if (button.dataset.action === "delete") {
    const counts = countTasksForSubject(subject.id);
    const taskCount = counts.active + counts.completed;
    const warning = taskCount === 0
      ? ""
      : ` Its ${taskCount} ${taskCount === 1 ? "task" : "tasks"} will be kept and shown as "No subject".`;

    if (window.confirm(`Delete the subject "${subject.name}"?${warning}`)) {
      deleteSubject(subject.id);

      if (editingSubjectId === subject.id) {
        closeSubjectForm();
      }

      showSubjects();
    }
  }
}

buildColorChoices();
addSubjectButton.addEventListener("click", () => openSubjectForm());
document.getElementById("cancel-subject-button").addEventListener("click", () => {
  closeSubjectForm();
  addSubjectButton.focus();
});
subjectForm.addEventListener("submit", handleSubjectFormSubmit);
subjectGrid.addEventListener("click", handleSubjectGridClick);

showSubjects();

// If the page comes back from the browser's Back button, show fresh data.
window.addEventListener("pageshow", (event) => {
  if (event.persisted) {
    showSubjects();
  }
});
