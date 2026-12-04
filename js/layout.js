/* ==========================================
   StudyBuddy - layout.js
   Used by every page inside the app (Dashboard, My Tasks, Calendar, ...).
   1. Sends visitors who are not logged in to the login page.
   2. Builds the sidebar, so it is written once and not in every HTML file.
   3. Handles the Menu button on phones and the Log out button.
   Needs storage.js, date-utils.js, and auth.js.
   ========================================== */

// Every page in the sidebar. "page" matches <body data-page="..."> in each HTML file.
const NAV_ITEMS = [
  { page: "dashboard", href: "app.html", icon: "🏠", label: "Dashboard" },
  { page: "tasks", href: "tasks.html", icon: "📝", label: "My Tasks" },
  { page: "calendar", href: "calendar.html", icon: "📅", label: "Calendar" },
  { page: "subjects", href: "subjects.html", icon: "🎨", label: "My Subjects" },
  { page: "history", href: "progress.html", icon: "✅", label: "Completed / History" },
  { page: "workload", href: "workload.html", icon: "📊", label: "Workload Tracker" },
  { page: "settings", href: "settings.html", icon: "⚙️", label: "Settings" },
  { page: "profile", href: "profile.html", icon: "👤", label: "Profile" },
];

// Builds the sidebar and puts it at the start of the page layout.
function buildSidebar(currentPage, account) {
  const sidebar = document.createElement("div");
  sidebar.className = "sidebar";

  const navItemsHtml = NAV_ITEMS.map((item) => {
    const currentAttribute = item.page === currentPage ? ' aria-current="page"' : "";
    return `<li><a class="nav-link" href="${item.href}"${currentAttribute}><span aria-hidden="true">${item.icon}</span> ${item.label}</a></li>`;
  }).join("");

  sidebar.innerHTML = `
    <div class="sidebar__bar">
      <a class="site-logo" href="app.html"><span aria-hidden="true">📚</span> StudyBuddy</a>
      <button class="sidebar__menu-button" id="sidebar-menu-button" type="button"
              aria-expanded="false" aria-controls="sidebar-menu">Menu</button>
    </div>

    <div class="sidebar__menu" id="sidebar-menu">
      <nav aria-label="Main navigation">
        <ul class="nav-list">${navItemsHtml}</ul>
      </nav>

      <div class="sidebar__footer">
        <p class="sidebar__user">Signed in as <strong id="sidebar-user-name"></strong></p>
        <button class="theme-toggle" id="theme-toggle" type="button">
          <span id="theme-toggle-icon" aria-hidden="true">🌙</span>
          <span id="theme-toggle-label">Dark mode</span>
        </button>
        <button class="sidebar__logout" id="logout-button" type="button">Log out</button>
      </div>
    </div>
  `;

  // The name is added as plain text, so it can never be treated as HTML.
  sidebar.querySelector("#sidebar-user-name").textContent = account.name;

  document.querySelector(".app-layout").prepend(sidebar);
  return sidebar;
}

// Opens and closes the menu on phones.
function setUpSidebarMenu(sidebar) {
  const menuButton = sidebar.querySelector("#sidebar-menu-button");

  menuButton.addEventListener("click", () => {
    const isOpen = sidebar.classList.toggle("sidebar--open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
  });
}

function setUpLogoutButton(sidebar) {
  sidebar.querySelector("#logout-button").addEventListener("click", () => {
    logoutAccount();
    window.location.href = "login.html";
  });
}

function setUpAppLayout() {
  const account = getCurrentAccount();

  // Not logged in: go to the login page. replace() keeps this page out of the Back button history.
  if (account === null) {
    window.location.replace("login.html");
    return;
  }

  const sidebar = buildSidebar(document.body.dataset.page, account);
  setUpSidebarMenu(sidebar);
  setUpLogoutButton(sidebar);
}

setUpAppLayout();
