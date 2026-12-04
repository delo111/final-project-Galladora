/* ==========================================
   StudyBuddy - public-pages.js
   The pages anyone can open: Homepage, Log in, and Sign up.
   Which one is running is decided by <body data-page="...">.
   Needs storage.js, date-utils.js, subject-data.js, and auth.js.
   ========================================== */

// Shows an error under each field that has one. fields: [{ key, input, error }]
function showFieldErrors(fields, errors) {
  fields.forEach((field) => {
    if (errors[field.key] !== undefined) {
      field.error.textContent = errors[field.key];
      field.error.hidden = false;
      field.input.setAttribute("aria-invalid", "true");
      field.input.setAttribute("aria-describedby", field.error.id);
    } else {
      field.error.hidden = true;
      field.error.textContent = "";
      field.input.removeAttribute("aria-invalid");
      field.input.removeAttribute("aria-describedby");
    }
  });

  const firstInvalidField = fields.find((field) => errors[field.key] !== undefined);
  if (firstInvalidField !== undefined) {
    firstInvalidField.input.focus();
  }
}

function showFormMessage(messageElement, text) {
  messageElement.textContent = text;
  messageElement.hidden = text === "";
}

/* ---------- Homepage ---------- */

// If someone is already logged in, the buttons lead to the dashboard instead.
function setUpHomePage() {
  const account = getCurrentAccount();

  if (account === null) {
    return;
  }

  document.querySelectorAll("[data-logged-out-only]").forEach((element) => {
    element.hidden = true;
  });
  document.querySelectorAll("[data-logged-in-only]").forEach((element) => {
    element.hidden = false;
  });
}

/* ---------- Log in ---------- */

function setUpLoginPage() {
  if (getCurrentAccount() !== null) {
    window.location.replace("app.html");
    return;
  }

  const form = document.getElementById("login-form");
  const messageElement = document.getElementById("login-message");
  const fields = [
    { key: "email", input: document.getElementById("login-email"), error: document.getElementById("login-email-error") },
    { key: "password", input: document.getElementById("login-password"), error: document.getElementById("login-password-error") },
  ];

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    showFormMessage(messageElement, "");

    const email = fields[0].input.value;
    const password = fields[1].input.value;
    const errors = {};

    if (email.trim() === "") {
      errors.email = "Enter your email address.";
    }
    if (password === "") {
      errors.password = "Enter your password.";
    }

    showFieldErrors(fields, errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    if (loginAccount(email, password) === null) {
      // One message for both cases, so it does not reveal which emails have accounts.
      showFormMessage(messageElement, "Incorrect email or password. Please try again.");
      return;
    }

    window.location.href = "app.html";
  });
}

/* ---------- Sign up ---------- */

function setUpSignupPage() {
  if (getCurrentAccount() !== null) {
    window.location.replace("app.html");
    return;
  }

  const form = document.getElementById("signup-form");
  const messageElement = document.getElementById("signup-message");
  const fields = [
    { key: "name", input: document.getElementById("signup-name"), error: document.getElementById("signup-name-error") },
    { key: "email", input: document.getElementById("signup-email"), error: document.getElementById("signup-email-error") },
    { key: "password", input: document.getElementById("signup-password"), error: document.getElementById("signup-password-error") },
    { key: "confirmPassword", input: document.getElementById("signup-confirm"), error: document.getElementById("signup-confirm-error") },
  ];

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    showFormMessage(messageElement, "");

    const result = registerAccount({
      name: fields[0].input.value,
      email: fields[1].input.value,
      password: fields[2].input.value,
      confirmPassword: fields[3].input.value,
    });

    if (result.errors !== undefined) {
      showFieldErrors(fields, result.errors);
      showFormMessage(messageElement, result.errors.form || "");
      return;
    }

    window.location.href = "app.html";
  });
}

const publicPageSetups = {
  home: setUpHomePage,
  login: setUpLoginPage,
  signup: setUpSignupPage,
};

publicPageSetups[document.body.dataset.page]();
