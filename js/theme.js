/* ==========================================
   StudyBuddy - theme.js
   Switches between light mode and dark mode and
   remembers the choice.
   (Needs storage.js to be loaded first.)
   ========================================== */

// Switches the page to "light" or "dark" by setting an attribute on <html>.
// The CSS in style.css reacts to this attribute.
function applyTheme(themeName) {
  document.documentElement.setAttribute("data-theme", themeName);
}

// Updates the button's icon and text so it describes what clicking will do.
function updateToggleButton(themeName) {
  const iconElement = document.getElementById("theme-toggle-icon");
  const labelElement = document.getElementById("theme-toggle-label");

  if (iconElement === null || labelElement === null) {
    return;
  }

  if (themeName === "dark") {
    iconElement.textContent = "☀️";
    labelElement.textContent = "Light mode";
  } else {
    iconElement.textContent = "🌙";
    labelElement.textContent = "Dark mode";
  }
}

// Runs when the button is clicked: switch theme, save it, update the button.
function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute("data-theme");
  const newTheme = currentTheme === "dark" ? "light" : "dark";

  applyTheme(newTheme);
  saveThemeToStorage(newTheme);
  updateToggleButton(newTheme);
}

// Connects the button to toggleTheme (only if this page has the button).
function setUpThemeToggle() {
  const toggleButton = document.getElementById("theme-toggle");

  if (toggleButton === null) {
    return;
  }

  updateToggleButton(document.documentElement.getAttribute("data-theme"));
  toggleButton.addEventListener("click", toggleTheme);
}

// Apply the saved theme immediately, before the page is drawn (no flash of light mode).
applyTheme(loadThemeFromStorage());

// The button does not exist yet at this point, so wait until the page is loaded.
document.addEventListener("DOMContentLoaded", setUpThemeToggle);
