/* ==========================================
   StudyBuddy - subject-data.js
   Subjects and their colors. Each account has its own subjects.
   A subject looks like: { id: 1764000000001, name: "Mathematics", color: "#2563EB" }
   This file does NOT touch the screen (no HTML here).
   ========================================== */

const MAX_SUBJECT_NAME_LENGTH = 40;

// The colors a student can choose from. All of them are dark enough
// for white text to stay readable on top of them.
const SUBJECT_COLORS = [
  { name: "Blue", value: "#2563EB" },
  { name: "Purple", value: "#7C3AED" },
  { name: "Green", value: "#15803D" },
  { name: "Orange", value: "#C2410C" },
  { name: "Pink", value: "#BE185D" },
  { name: "Teal", value: "#0F766E" },
  { name: "Red", value: "#B91C1C" },
  { name: "Slate", value: "#475569" },
];

// Used when a task has no subject (for example, its subject was deleted).
const NO_SUBJECT_COLOR = "#475569";
const NO_SUBJECT_NAME = "No subject";

// Every new account starts with these subjects.
const STARTER_SUBJECTS = [
  { name: "Mathematics", color: "#2563EB" },
  { name: "Programming", color: "#7C3AED" },
  { name: "Science", color: "#15803D" },
  { name: "English", color: "#C2410C" },
  { name: "Other", color: "#BE185D" },
];

// Gives back the starter subjects with ids, ready to save for a new account.
function createStarterSubjects() {
  const subjects = [];

  STARTER_SUBJECTS.forEach((starter) => {
    subjects.push({ id: createUniqueId(subjects), name: starter.name, color: starter.color });
  });

  return subjects;
}

// Gives back the logged-in account's subjects, A to Z.
function getSubjects() {
  const savedSubjects = readAccountData("subjects", []);

  if (!Array.isArray(savedSubjects)) {
    return [];
  }

  return savedSubjects
    .filter(
      (subject) =>
        subject !== null &&
        typeof subject === "object" &&
        typeof subject.id === "number" &&
        typeof subject.name === "string" &&
        typeof subject.color === "string"
    )
    .sort((first, second) => first.name.localeCompare(second.name));
}

function saveSubjects(subjects) {
  return writeAccountData("subjects", subjects);
}

function getSubjectById(subjectId) {
  return getSubjects().find((subject) => subject.id === subjectId);
}

function getSubjectName(subjectId) {
  const subject = getSubjectById(subjectId);
  return subject === undefined ? NO_SUBJECT_NAME : subject.name;
}

function getSubjectColor(subjectId) {
  const subject = getSubjectById(subjectId);
  return subject === undefined ? NO_SUBJECT_COLOR : subject.color;
}

// Checks a subject name and color. Gives back an object of error messages.
// "ignoredId" lets a subject keep its own name when it is being edited.
function validateSubjectInput(input, ignoredId = null) {
  const errors = {};
  const name = input.name.trim();

  if (name === "") {
    errors.name = "Enter a subject name.";
  } else if (name.length > MAX_SUBJECT_NAME_LENGTH) {
    errors.name = `Subject name must be ${MAX_SUBJECT_NAME_LENGTH} characters or fewer.`;
  } else {
    const nameAlreadyUsed = getSubjects().some(
      (subject) => subject.id !== ignoredId && subject.name.toLowerCase() === name.toLowerCase()
    );

    if (nameAlreadyUsed) {
      errors.name = "You already have a subject with this name.";
    }
  }

  if (!SUBJECT_COLORS.some((color) => color.value === input.color)) {
    errors.color = "Choose a color.";
  }

  return errors;
}

// Adds a subject. Gives back the new subject, or null if saving failed.
function addSubject(input) {
  const subjects = getSubjects();
  const newSubject = { id: createUniqueId(subjects), name: input.name.trim(), color: input.color };

  subjects.push(newSubject);
  return saveSubjects(subjects) ? newSubject : null;
}

// Changes a subject's name and color. Gives back true if it worked.
function updateSubject(subjectId, input) {
  const subjects = getSubjects();
  const subjectToUpdate = subjects.find((subject) => subject.id === subjectId);

  if (subjectToUpdate === undefined) {
    return false;
  }

  subjectToUpdate.name = input.name.trim();
  subjectToUpdate.color = input.color;
  return saveSubjects(subjects);
}

// Deletes a subject. Its tasks are kept but show as "No subject".
function deleteSubject(subjectId) {
  const subjects = getSubjects();
  const remainingSubjects = subjects.filter((subject) => subject.id !== subjectId);

  if (remainingSubjects.length === subjects.length) {
    return false;
  }

  const tasks = getAllTasks().map((task) => (task.subjectId === subjectId ? { ...task, subjectId: null } : task));

  return saveSubjects(remainingSubjects) && saveTasks(tasks);
}

// Counts the active and completed tasks of one subject.
function countTasksForSubject(subjectId) {
  const subjectTasks = getAllTasks().filter((task) => task.subjectId === subjectId);
  const completed = subjectTasks.filter(isTaskCompleted).length;

  return { active: subjectTasks.length - completed, completed };
}
