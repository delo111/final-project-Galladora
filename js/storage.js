/* ==========================================
   StudyBuddy - storage.js
   The ONLY file that reads and writes LocalStorage.
   Other files ask this file for data instead of
   touching LocalStorage themselves.
   ========================================== */

// The name (key) under which all tasks are saved in the browser.
const TASKS_STORAGE_KEY = "studybuddy-tasks";

// Returns the saved tasks as a list (array).
// If nothing is saved yet, or the saved data is broken, it returns an empty list.
function loadTasksFromStorage() {
  const savedText = localStorage.getItem(TASKS_STORAGE_KEY);

  if (savedText === null) {
    return [];
  }

  try {
    const savedTasks = JSON.parse(savedText);
    return Array.isArray(savedTasks) ? savedTasks : [];
  } catch (error) {
    return [];
  }
}

// The name (key) under which the chosen theme is saved.
const THEME_STORAGE_KEY = "studybuddy-theme";

// Returns "dark" or "light". If nothing is saved yet, it returns "light".
function loadThemeFromStorage() {
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
  return savedTheme === "dark" ? "dark" : "light";
}

// Saves the chosen theme ("dark" or "light").
function saveThemeToStorage(themeName) {
  localStorage.setItem(THEME_STORAGE_KEY, themeName);
}