/* ==========================================
   StudyBuddy - calendar.js
   The Calendar page with Month, Week, and Day views.
   - Tasks appear on their due dates, colored by subject.
   - Click a date to add a task. Click a task to view or edit it.
   - On phones, tapping a date opens that day instead (the month is small).
   The tasks and subjects come from the same saved data as every page.
   ========================================== */

const WEEKDAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MAX_ENTRIES_IN_MONTH_CELL = 2;

const calendarSettings = getSettings();
const phoneQuery = window.matchMedia("(max-width: 767px)");
const todayText = getTodayAsText();

// The view being shown, and a date inside the period being shown.
let viewMode = calendarSettings.calendarView;
let anchorDateText = todayText;

const calendarTitle = document.getElementById("calendar-title");
const calendarView = document.getElementById("calendar-view");

/* ---------- Small helpers ---------- */

function getCalendarTasksByDate() {
  return getTasksByDate(calendarSettings.showCompletedOnCalendar);
}

function refreshCalendar() {
  renderCalendarPage();
}

function openAddTask(dateText) {
  openTaskForm({ dueDate: dateText, onSaved: refreshCalendar });
}

function openEditTask(taskId) {
  const task = getAllTasks().find((savedTask) => savedTask.id === taskId);

  if (task !== undefined) {
    openTaskForm({ task, onSaved: refreshCalendar });
  }
}

function createElementWithText(tagName, className, text) {
  const element = document.createElement(tagName);
  element.className = className;
  element.textContent = text;
  return element;
}

// The Sunday that starts the week containing a date.
function getWeekStartText(dateText) {
  return addDaysToDateText(dateText, -parseDateText(dateText).getDay());
}

/* ---------- Task entries (the colored buttons) ---------- */

// Builds one colored entry. "large" is used in the Day view.
function createCalendarEntry(task, large = false) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "calendar-entry";
  button.dataset.action = "entry";
  button.dataset.taskId = task.id;
  button.style.setProperty("--subject-color", getSubjectColor(task.subjectId));

  if (large) {
    button.classList.add("calendar-entry--large");
  }
  if (isTaskCompleted(task)) {
    button.classList.add("calendar-entry--completed");
  } else if (isTaskOverdue(task)) {
    button.classList.add("calendar-entry--overdue");
  }

  const subjectName = getSubjectName(task.subjectId);
  const statusText = isTaskCompleted(task) ? ", completed" : isTaskOverdue(task) ? ", overdue" : "";
  button.setAttribute("aria-label", `${task.title}, ${subjectName}, due ${formatLongDate(task.dueDate)}${statusText}. Select to view or edit.`);

  const subjectLine = large
    ? `${subjectName} · ${TASK_PRIORITY_LABELS[task.priority]} priority · ${isTaskOverdue(task) ? "Overdue" : TASK_STATUS_LABELS[task.status]}`
    : subjectName;

  button.append(
    createElementWithText("span", "calendar-entry__title", task.title),
    createElementWithText("span", "calendar-entry__subject", subjectLine)
  );

  return button;
}

/* ---------- Month view ---------- */

// Builds the cell for one day of the month.
function createMonthCell(dateText, dayNumber, tasks) {
  const cellContent = document.createElement("div");
  cellContent.className = "calendar-cell";

  if (dateText === todayText) {
    cellContent.classList.add("calendar-cell--today");
  }

  const dateButton = createElementWithText("button", "calendar-cell__date", dayNumber);
  dateButton.type = "button";
  dateButton.dataset.action = "date";
  dateButton.dataset.date = dateText;
  dateButton.setAttribute(
    "aria-label",
    `${phoneQuery.matches ? "Open" : "Add a task on"} ${formatLongDate(dateText)}${dateText === todayText ? " (today)" : ""}`
  );
  cellContent.append(dateButton);

  // Phones: one dot for each task.
  const dots = document.createElement("div");
  dots.className = "calendar-dots";
  dots.setAttribute("aria-hidden", "true");
  tasks.slice(0, 6).forEach((task) => {
    const dot = document.createElement("span");
    dot.className = isTaskCompleted(task) ? "calendar-dot calendar-dot--completed" : "calendar-dot";
    dot.style.setProperty("--subject-color", getSubjectColor(task.subjectId));
    dots.append(dot);
  });
  cellContent.append(dots);

  // Larger screens: the first two tasks by name, then "+N more".
  const entries = document.createElement("div");
  entries.className = "calendar-entries";
  tasks.slice(0, MAX_ENTRIES_IN_MONTH_CELL).forEach((task) => entries.append(createCalendarEntry(task)));

  if (tasks.length > MAX_ENTRIES_IN_MONTH_CELL) {
    const moreButton = createElementWithText("button", "calendar-more", `+${tasks.length - MAX_ENTRIES_IN_MONTH_CELL} more`);
    moreButton.type = "button";
    moreButton.dataset.action = "more";
    moreButton.dataset.date = dateText;
    moreButton.setAttribute("aria-label", `Show all ${tasks.length} tasks on ${formatLongDate(dateText)}`);
    entries.append(moreButton);
  }

  cellContent.append(entries);
  return cellContent;
}

function renderMonthView() {
  const anchorDate = parseDateText(anchorDateText);
  const year = anchorDate.getFullYear();
  const monthIndex = anchorDate.getMonth();
  const tasksByDate = getCalendarTasksByDate();

  // Day 0 of the NEXT month is the last day of this one (works for 28, 29, 30, and 31 days).
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const firstWeekday = new Date(year, monthIndex, 1).getDay();
  const weekCount = Math.ceil((firstWeekday + daysInMonth) / 7);

  const table = document.createElement("table");
  table.className = "calendar-table";

  const caption = createElementWithText("caption", "visually-hidden", `Calendar for ${calendarTitle.textContent}`);
  const headRow = document.createElement("tr");
  WEEKDAY_NAMES.forEach((weekday) => {
    const header = createElementWithText("th", "", weekday);
    header.scope = "col";
    headRow.append(header);
  });

  const head = document.createElement("thead");
  head.append(headRow);

  const body = document.createElement("tbody");
  let dayNumber = 1;

  for (let weekIndex = 0; weekIndex < weekCount; weekIndex++) {
    const row = document.createElement("tr");

    for (let weekdayIndex = 0; weekdayIndex < 7; weekdayIndex++) {
      const cell = document.createElement("td");

      // Cells before the 1st and after the last day stay empty.
      if (weekIndex * 7 + weekdayIndex >= firstWeekday && dayNumber <= daysInMonth) {
        const dateText = makeDateText(year, monthIndex, dayNumber);
        cell.append(createMonthCell(dateText, dayNumber, tasksByDate[dateText] || []));
        dayNumber += 1;
      }

      row.append(cell);
    }

    body.append(row);
  }

  table.append(caption, head, body);
  calendarView.replaceChildren(table);
}

/* ---------- Week view ---------- */

function renderWeekView() {
  const weekStartText = getWeekStartText(anchorDateText);
  const tasksByDate = getCalendarTasksByDate();
  const grid = document.createElement("div");
  grid.className = "week-grid";

  for (let offset = 0; offset < 7; offset++) {
    const dateText = addDaysToDateText(weekStartText, offset);
    const tasks = tasksByDate[dateText] || [];

    const day = document.createElement("section");
    day.className = dateText === todayText ? "week-day week-day--today" : "week-day";
    day.setAttribute("aria-label", formatLongDate(dateText));

    const header = document.createElement("div");
    header.className = "week-day__header";
    header.append(createElementWithText("span", "", `${formatShortWeekday(dateText)}, ${formatDayMonth(dateText)}`));

    const addButton = createElementWithText("button", "add-day-button", "+");
    addButton.type = "button";
    addButton.dataset.action = "add";
    addButton.dataset.date = dateText;
    addButton.setAttribute("aria-label", `Add a task on ${formatLongDate(dateText)}`);
    header.append(addButton);

    const entries = document.createElement("div");
    entries.className = "week-day__entries";

    if (tasks.length === 0) {
      entries.append(createElementWithText("p", "week-day__empty", "No tasks"));
    }
    tasks.forEach((task) => entries.append(createCalendarEntry(task)));

    day.append(header, entries);
    grid.append(day);
  }

  calendarView.replaceChildren(grid);
}

/* ---------- Day view ---------- */

function renderDayView() {
  const tasks = getCalendarTasksByDate()[anchorDateText] || [];

  const header = document.createElement("div");
  header.className = "day-view__header";
  header.append(createElementWithText("h3", "day-view__title", `${tasks.length} ${tasks.length === 1 ? "task" : "tasks"} due`));

  const addButton = createElementWithText("button", "button button--primary button--small", "+ Add task on this date");
  addButton.type = "button";
  addButton.dataset.action = "add";
  addButton.dataset.date = anchorDateText;
  header.append(addButton);

  const container = document.createElement("div");
  container.append(header);

  if (tasks.length === 0) {
    container.append(createElementWithText("p", "empty-message", "No tasks are due on this date."));
  } else {
    const list = document.createElement("ul");
    list.className = "day-view__list";

    tasks.forEach((task) => {
      const item = document.createElement("li");
      item.append(createCalendarEntry(task, true));
      list.append(item);
    });

    container.append(list);
  }

  calendarView.replaceChildren(container);
}

/* ---------- Title, buttons, and legend ---------- */

function getTitleText() {
  if (viewMode === "month") {
    return parseDateText(anchorDateText).toLocaleDateString("en-US", { month: "long", year: "numeric" });
  }

  if (viewMode === "week") {
    const weekStartText = getWeekStartText(anchorDateText);
    const weekEndText = addDaysToDateText(weekStartText, 6);
    return `${formatDayMonth(weekStartText)} – ${formatDayMonth(weekEndText)}, ${weekEndText.slice(0, 4)}`;
  }

  return formatLongDate(anchorDateText);
}

function updateViewButtons() {
  document.querySelectorAll("button[data-view]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.view === viewMode));
  });
}

// The color legend: one entry for each of the student's subjects.
function renderLegend() {
  const legend = document.getElementById("calendar-legend");
  const subjects = getSubjects();

  legend.replaceChildren();

  if (subjects.length === 0) {
    legend.append(createElementWithText("li", "calendar-legend__item", "No subjects yet. Add some in My Subjects."));
    return;
  }

  subjects.forEach((subject) => {
    const item = document.createElement("li");
    item.className = "calendar-legend__item";

    const dot = document.createElement("span");
    dot.className = "calendar-legend__dot";
    dot.style.setProperty("--subject-color", subject.color);
    dot.setAttribute("aria-hidden", "true");

    item.append(dot, document.createTextNode(subject.name));
    legend.append(item);
  });
}

// Fills the "Upcoming deadlines" panel under the calendar.
function showUpcomingDeadlines() {
  renderTaskList(
    document.getElementById("upcoming-deadlines-content"),
    getUpcomingTasks(),
    "No upcoming deadlines. Click a date above to add a task.",
    { showStatus: true }
  );
}

function renderCalendarPage() {
  calendarTitle.textContent = getTitleText();
  updateViewButtons();

  if (viewMode === "month") {
    renderMonthView();
  } else if (viewMode === "week") {
    renderWeekView();
  } else {
    renderDayView();
  }

  renderLegend();
  showUpcomingDeadlines();
}

/* ---------- Buttons ---------- */

// Moves backwards (-1) or forwards (+1) by one month, week, or day.
function moveCalendar(direction) {
  if (viewMode === "month") {
    // Date works out the year change for us: month 12 becomes January of next year.
    const anchorDate = parseDateText(anchorDateText);
    anchorDateText = dateToText(new Date(anchorDate.getFullYear(), anchorDate.getMonth() + direction, 1));
  } else {
    anchorDateText = addDaysToDateText(anchorDateText, direction * (viewMode === "week" ? 7 : 1));
  }

  renderCalendarPage();
}

// Shows a day in the Day view (used by "+N more" and by tapping a date on phones).
function showDay(dateText) {
  viewMode = "day";
  anchorDateText = dateText;
  renderCalendarPage();
  calendarTitle.tabIndex = -1;
  calendarTitle.focus();
}

// One listener on the whole calendar handles every button inside it.
function handleCalendarClick(event) {
  const button = event.target.closest("button[data-action]");

  if (button === null) {
    return;
  }

  const action = button.dataset.action;

  if (action === "date") {
    if (phoneQuery.matches) {
      showDay(button.dataset.date);
    } else {
      openAddTask(button.dataset.date);
    }
  } else if (action === "add") {
    openAddTask(button.dataset.date);
  } else if (action === "more") {
    showDay(button.dataset.date);
  } else if (action === "entry") {
    openEditTask(Number(button.dataset.taskId));
  }
}

document.getElementById("previous-button").addEventListener("click", () => moveCalendar(-1));
document.getElementById("next-button").addEventListener("click", () => moveCalendar(1));
document.getElementById("today-button").addEventListener("click", () => {
  anchorDateText = todayText;
  renderCalendarPage();
});

document.querySelectorAll("button[data-view]").forEach((button) => {
  button.addEventListener("click", () => {
    viewMode = button.dataset.view;
    renderCalendarPage();
  });
});

document.getElementById("add-task-button").addEventListener("click", () => {
  openAddTask(viewMode === "day" ? anchorDateText : todayText);
});

calendarView.addEventListener("click", handleCalendarClick);

// The date buttons change their meaning on phones, so draw again if the screen size crosses that line.
phoneQuery.addEventListener("change", renderCalendarPage);

renderCalendarPage();

// If the page comes back from the browser's Back button, show fresh data.
window.addEventListener("pageshow", (event) => {
  if (event.persisted) {
    renderCalendarPage();
  }
});
