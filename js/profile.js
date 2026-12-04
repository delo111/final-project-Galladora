/* ==========================================
   StudyBuddy - profile.js
   The Profile page: the logged-in student's details, a few numbers
   about their work, and a form to change their name.
   ========================================== */

const profileNameInput = document.getElementById("profile-name-input");
const profileNameError = document.getElementById("profile-name-error");
const profileStatus = document.getElementById("profile-status");

function showProfile() {
  const account = getCurrentAccount();

  if (account === null) {
    return;
  }

  const taskCounts = getTaskCounts();

  document.getElementById("profile-avatar").textContent = account.name.trim().charAt(0).toUpperCase();
  document.getElementById("profile-name").textContent = account.name;
  document.getElementById("profile-email").textContent = account.email;
  document.getElementById("profile-joined").textContent = `Member since ${formatLongDate(account.createdAt)}`;

  document.getElementById("profile-stat-tasks").textContent = taskCounts.total;
  document.getElementById("profile-stat-completed").textContent = taskCounts.completed;
  document.getElementById("profile-stat-subjects").textContent = getSubjects().length;

  profileNameInput.value = account.name;
}

document.getElementById("profile-form").addEventListener("submit", (event) => {
  event.preventDefault();

  profileStatus.textContent = "";
  const errorText = updateAccountName(profileNameInput.value);

  if (errorText !== "") {
    profileNameError.textContent = errorText;
    profileNameError.hidden = false;
    profileNameInput.setAttribute("aria-invalid", "true");
    profileNameInput.setAttribute("aria-describedby", profileNameError.id);
    profileNameInput.focus();
    return;
  }

  profileNameError.hidden = true;
  profileNameInput.removeAttribute("aria-invalid");
  profileNameInput.removeAttribute("aria-describedby");

  showProfile();
  document.getElementById("sidebar-user-name").textContent = getCurrentAccount().name;
  profileStatus.textContent = "Name saved.";
});

// The same Log out as the sidebar, shown here for convenience.
document.getElementById("profile-logout-button").addEventListener("click", () => {
  logoutAccount();
  window.location.href = "login.html";
});

showProfile();
