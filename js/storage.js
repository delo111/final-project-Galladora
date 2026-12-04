/* ==========================================
   StudyBuddy - storage.js
   The ONLY file that talks to LocalStorage directly.
   Every account's data is saved under its own keys, so one
   student's tasks can never show up in another student's account.
   ========================================== */

// Keys shared by the whole app (not tied to one account).
const ACCOUNTS_STORAGE_KEY = "studybuddy-accounts";
const SESSION_STORAGE_KEY = "studybuddy-session";
const THEME_STORAGE_KEY = "studybuddy-theme";

// Reads and decodes saved data. If it is missing or broken, gives back the fallback.
function readJson(key, fallback) {
  try {
    const savedText = localStorage.getItem(key);
    return savedText === null ? fallback : JSON.parse(savedText);
  } catch (error) {
    return fallback;
  }
}

// Saves data. Gives back true if it worked, false if the browser blocked it.
function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    return false;
  }
}

// Makes an id from the current time. If it is already used in the list, it adds 1.
function createUniqueId(existingItems) {
  let newId = Date.now();

  while (existingItems.some((item) => item.id === newId)) {
    newId += 1;
  }

  return newId;
}

/* ---------- Who is logged in ---------- */

// Gives back the id of the logged-in account, or null when nobody is logged in.
function getSessionAccountId() {
  const savedId = readJson(SESSION_STORAGE_KEY, null);
  return typeof savedId === "number" ? savedId : null;
}

function setSessionAccountId(accountId) {
  return writeJson(SESSION_STORAGE_KEY, accountId);
}

function clearSession() {
  try {
    localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch (error) {
    // Nothing to do if the browser blocks storage.
  }
}

/* ---------- Data that belongs to one account ---------- */

// Builds the key for one account's data, for example "studybuddy-account-17-tasks".
function accountDataKey(accountId, dataName) {
  return `studybuddy-account-${accountId}-${dataName}`;
}

// Reads one account's data ("tasks", "subjects", or "settings").
// By default it uses the logged-in account.
function readAccountData(dataName, fallback, accountId = getSessionAccountId()) {
  if (accountId === null) {
    return fallback;
  }

  return readJson(accountDataKey(accountId, dataName), fallback);
}

function writeAccountData(dataName, value, accountId = getSessionAccountId()) {
  if (accountId === null) {
    return false;
  }

  return writeJson(accountDataKey(accountId, dataName), value);
}

/* ---------- Light and dark theme ---------- */

// Gives back "dark" or "light". A logged-in student gets their own saved choice;
// otherwise we use the last choice made on this browser.
function loadThemeFromStorage() {
  const settings = readAccountData("settings", {});

  if (settings !== null && typeof settings === "object" && (settings.theme === "dark" || settings.theme === "light")) {
    return settings.theme;
  }

  try {
    return localStorage.getItem(THEME_STORAGE_KEY) === "dark" ? "dark" : "light";
  } catch (error) {
    return "light";
  }
}

// Saves the chosen theme for this browser and, if logged in, for the account.
function saveThemeToStorage(themeName) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, themeName);
  } catch (error) {
    // If the browser blocks storage, the theme is simply not remembered.
  }

  const accountId = getSessionAccountId();

  if (accountId !== null) {
    const savedSettings = readAccountData("settings", {}, accountId);
    const settings = savedSettings !== null && typeof savedSettings === "object" && !Array.isArray(savedSettings)
      ? savedSettings
      : {};
    settings.theme = themeName;
    writeAccountData("settings", settings, accountId);
  }
}
