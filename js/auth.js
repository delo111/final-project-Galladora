/* ==========================================
   StudyBuddy - auth.js
   Accounts for the demonstration login system, plus each
   account's settings.

   IMPORTANT: this is NOT real security. Everything is saved in the
   browser's LocalStorage, which anyone using this browser can read.
   It only shows how accounts could work in a front-end-only project.
   A real app needs a server and proper password handling.
   ========================================== */

const MAX_NAME_LENGTH = 50;
const MIN_PASSWORD_LENGTH = 6;

// A small mixing function (cyrb53). It scrambles the password so it is not stored
// as plain text, but it is a demonstration only and is NOT secure hashing.
function scrambleText(text) {
  let hashPartOne = 0xdeadbeef;
  let hashPartTwo = 0x41c6ce57;

  for (let index = 0; index < text.length; index++) {
    const code = text.charCodeAt(index);
    hashPartOne = Math.imul(hashPartOne ^ code, 2654435761);
    hashPartTwo = Math.imul(hashPartTwo ^ code, 1597334677);
  }

  hashPartOne = Math.imul(hashPartOne ^ (hashPartOne >>> 16), 2246822507) ^ Math.imul(hashPartTwo ^ (hashPartTwo >>> 13), 3266489909);
  hashPartTwo = Math.imul(hashPartTwo ^ (hashPartTwo >>> 16), 2246822507) ^ Math.imul(hashPartOne ^ (hashPartOne >>> 13), 3266489909);

  return (4294967296 * (2097151 & hashPartTwo) + (hashPartOne >>> 0)).toString(16);
}

function scramblePassword(password, email) {
  return scrambleText(`studybuddy-demo:${email}:${password}`);
}

/* ---------- Accounts ---------- */

// Gives back all saved accounts (ignoring any broken entries).
function getAccounts() {
  const savedAccounts = readJson(ACCOUNTS_STORAGE_KEY, []);

  if (!Array.isArray(savedAccounts)) {
    return [];
  }

  return savedAccounts.filter(
    (account) =>
      account !== null &&
      typeof account === "object" &&
      typeof account.id === "number" &&
      typeof account.name === "string" &&
      typeof account.email === "string" &&
      typeof account.passwordScramble === "string"
  );
}

function findAccountByEmail(email) {
  const cleanEmail = email.trim().toLowerCase();
  return getAccounts().find((account) => account.email === cleanEmail);
}

// Gives back the logged-in account, or null if nobody is logged in.
function getCurrentAccount() {
  const accountId = getSessionAccountId();

  if (accountId === null) {
    return null;
  }

  const account = getAccounts().find((savedAccount) => savedAccount.id === accountId);

  if (account === undefined) {
    clearSession();
    return null;
  }

  return account;
}

// Checks the sign-up form. Gives back an object of error messages (empty = fine).
function validateSignup(input) {
  const errors = {};
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();

  if (name === "") {
    errors.name = "Enter your name.";
  } else if (name.length > MAX_NAME_LENGTH) {
    errors.name = `Your name must be ${MAX_NAME_LENGTH} characters or fewer.`;
  }

  if (email === "") {
    errors.email = "Enter your email address.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Enter a valid email address, like name@example.com.";
  } else if (findAccountByEmail(email) !== undefined) {
    errors.email = "An account with this email already exists. Try logging in instead.";
  }

  if (input.password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Your password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  }

  if (input.confirmPassword === "") {
    errors.confirmPassword = "Type your password again to confirm it.";
  } else if (input.confirmPassword !== input.password) {
    errors.confirmPassword = "The passwords do not match.";
  }

  return errors;
}

// Creates an account, gives it starter subjects and settings, and logs it in.
// Gives back { account } if it worked or { errors } if not.
function registerAccount(input) {
  const errors = validateSignup(input);

  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  const accounts = getAccounts();
  const email = input.email.trim().toLowerCase();
  const newAccount = {
    id: createUniqueId(accounts),
    name: input.name.trim(),
    email,
    passwordScramble: scramblePassword(input.password, email),
    createdAt: getTodayAsText(),
  };

  accounts.push(newAccount);

  if (!writeJson(ACCOUNTS_STORAGE_KEY, accounts)) {
    return { errors: { form: "We could not save your account. Check that your browser allows saving." } };
  }

  writeAccountData("subjects", createStarterSubjects(), newAccount.id);
  writeAccountData("tasks", [], newAccount.id);
  writeAccountData("settings", { ...DEFAULT_SETTINGS, theme: loadThemeFromStorage() }, newAccount.id);
  setSessionAccountId(newAccount.id);

  return { account: newAccount };
}

// Logs in. Gives back the account, or null if the email or password is wrong.
function loginAccount(email, password) {
  const cleanEmail = email.trim().toLowerCase();
  const account = findAccountByEmail(cleanEmail);

  if (account === undefined || account.passwordScramble !== scramblePassword(password, cleanEmail)) {
    return null;
  }

  setSessionAccountId(account.id);
  return account;
}

function logoutAccount() {
  clearSession();
}

// Changes the logged-in student's name. Gives back an error message, or "" if it worked.
function updateAccountName(newName) {
  const name = newName.trim();

  if (name === "") {
    return "Enter your name.";
  }

  if (name.length > MAX_NAME_LENGTH) {
    return `Your name must be ${MAX_NAME_LENGTH} characters or fewer.`;
  }

  const accounts = getAccounts();
  const account = accounts.find((savedAccount) => savedAccount.id === getSessionAccountId());

  if (account === undefined) {
    return "You are not logged in.";
  }

  account.name = name;
  return writeJson(ACCOUNTS_STORAGE_KEY, accounts) ? "" : "We could not save your name.";
}

/* ---------- Settings (saved separately for each account) ---------- */

const DEFAULT_SETTINGS = {
  theme: "light",
  calendarView: "month",
  showCompletedOnCalendar: true,
};

// Gives back the logged-in account's settings, filling in anything missing.
function getSettings() {
  const saved = readAccountData("settings", {});
  const savedSettings = saved !== null && typeof saved === "object" && !Array.isArray(saved) ? saved : {};

  return {
    theme: savedSettings.theme === "dark" ? "dark" : "light",
    calendarView: ["month", "week", "day"].includes(savedSettings.calendarView)
      ? savedSettings.calendarView
      : DEFAULT_SETTINGS.calendarView,
    showCompletedOnCalendar:
      typeof savedSettings.showCompletedOnCalendar === "boolean"
        ? savedSettings.showCompletedOnCalendar
        : DEFAULT_SETTINGS.showCompletedOnCalendar,
  };
}

// Saves some settings, for example saveSettings({ calendarView: "week" }).
function saveSettings(changes) {
  return writeAccountData("settings", { ...getSettings(), ...changes });
}
