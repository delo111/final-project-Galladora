/* ==========================================
   StudyBuddy - storage.js
   The ONLY file that reads and writes LocalStorage.
   Other files ask this file for data instead of
   touching LocalStorage themselves.
   ========================================== */

// The name (key) under which all tasks are saved in the browser.
const TASKS_STORAGE_KEY = "studybuddy-tasks";

// Checks that one saved task has every field we expect.
// Anything broken is ignored so it can never crash a page.
function isValidTask(task) {
  return (
    task !== null &&
    typeof task === "object" &&
    typeof task.id === "number" &&
    typeof task.name === "string" &&
    typeof task.subject === "string" &&
    typeof task.dueDate === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(task.dueDate) &&
    typeof task.completed === "boolean"
  );
}

// Returns the saved tasks as a list (array).
// If nothing is saved yet, or the saved data is broken, it returns an empty list.
function loadTasksFromStorage() {
  try {
    const savedText = localStorage.getItem(TASKS_STORAGE_KEY);

    if (savedText === null) {
      return [];
    }

    const savedTasks = JSON.parse(savedText);
    return Array.isArray(savedTasks) ? savedTasks.filter(isValidTask) : [];
  } catch (error) {
    return [];
  }
}

// Saves the whole list of tasks. Returns true if it worked, false if not
// (for example when the browser blocks storage).
function saveTasksToStorage(tasks) {
  try {
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
    return true;
  } catch (error) {
    return false;
  }
}

// The name (key) under which the chosen theme is saved.
const THEME_STORAGE_KEY = "studybuddy-theme";

// Returns "dark" or "light". If nothing is saved yet, it returns "light".
function loadThemeFromStorage() {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) === "dark" ? "dark" : "light";
  } catch (error) {
    return "light";
  }
}

// Saves the chosen theme ("dark" or "light").
function saveThemeToStorage(themeName) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, themeName);
  } catch (error) {
    // If the browser blocks storage, the theme simply will not be remembered.
  }
}
