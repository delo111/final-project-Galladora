/* ==========================================
   StudyBuddy - settings.js
   The Settings page. Each choice is saved as soon as it changes,
   and the settings belong to the logged-in account only.
   ========================================== */

const themeRadios = document.querySelectorAll('input[name="theme"]');
const calendarViewSelect = document.getElementById("calendar-view-select");
const showCompletedCheckbox = document.getElementById("show-completed-checkbox");
const settingsStatus = document.getElementById("settings-status");

// Shows the saved settings in the form.
function showSettings() {
  const settings = getSettings();

  themeRadios.forEach((radio) => {
    radio.checked = radio.value === loadThemeFromStorage();
  });
  calendarViewSelect.value = settings.calendarView;
  showCompletedCheckbox.checked = settings.showCompletedOnCalendar;
}

function showSavedMessage() {
  settingsStatus.textContent = "Settings saved.";
}

themeRadios.forEach((radio) => {
  radio.addEventListener("change", () => {
    if (radio.checked) {
      applyTheme(radio.value);
      saveThemeToStorage(radio.value);
      updateToggleButton(radio.value);
      showSavedMessage();
    }
  });
});

calendarViewSelect.addEventListener("change", () => {
  saveSettings({ calendarView: calendarViewSelect.value });
  showSavedMessage();
});

showCompletedCheckbox.addEventListener("change", () => {
  saveSettings({ showCompletedOnCalendar: showCompletedCheckbox.checked });
  showSavedMessage();
});

showSettings();
