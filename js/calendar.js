/* ==========================================
   StudyBuddy - calendar.js
   The Calendar page: a month grid, previous/next month,
   today highlighted, tasks on their due dates, and the
   tasks of the date the student selects.
   The tasks come from task-data.js (the same data as every page).
   ========================================== */

const calendarTitle = document.getElementById("calendar-title");
const calendarCaption = document.getElementById("calendar-caption");
const calendarBody = document.getElementById("calendar-body");
const selectedDateTitle = document.getElementById("selected-date-title");
const selectedDateContent = document.getElementById("selected-date-content");

const todayText = getTodayAsText();
const todayDate = new Date();

// The month being shown. monthIndex 0 = January, 11 = December.
let viewYear = todayDate.getFullYear();
let viewMonthIndex = todayDate.getMonth();

// The date whose tasks are listed below the calendar.
let selectedDateText = todayText;

/* ---------- Calendar maths ---------- */

// How many days a month has. Day 0 of the NEXT month is the last day of this one,
// which works for 28, 29, 30, and 31 day months (including leap years).
function getDaysInMonth(year, monthIndex) {
  return new Date(year, monthIndex + 1, 0).getDate();
}

// Which weekday the 1st falls on: 0 = Sunday ... 6 = Saturday.
function getFirstWeekday(year, monthIndex) {
  return new Date(year, monthIndex, 1).getDay();
}

/* ---------- Drawing the calendar ---------- */

// Builds the button for one day of the month.
function createDayButton(day, tasksByDate) {
  const dateText = makeDateText(viewYear, viewMonthIndex, day);
  const tasksOnDate = tasksByDate[dateText] || [];

  const button = document.createElement("button");
  button.type = "button";
  button.className = "calendar-day";
  button.dataset.date = dateText;

  if (dateText === todayText) {
    button.classList.add("calendar-day--today");
    button.setAttribute("aria-current", "date");
  }

  if (dateText === selectedDateText) {
    button.classList.add("calendar-day--selected");
  }
  button.setAttribute("aria-pressed", dateText === selectedDateText ? "true" : "false");

  // Screen readers read this instead of the pieces inside the button.
  const taskWord = tasksOnDate.length === 1 ? "task" : "tasks";
  const taskSummary = tasksOnDate.length === 0 ? "no tasks" : `${tasksOnDate.length} ${taskWord}`;
  button.setAttribute("aria-label", `${formatLongDate(dateText)}, ${taskSummary}`);

  const numberElement = document.createElement("span");
  numberElement.className = "calendar-day__number";
  numberElement.textContent = day;
  button.append(numberElement);

  if (tasksOnDate.length > 0) {
    // Phones show a count badge...
    const countElement = document.createElement("span");
    countElement.className = "calendar-day__count";
    countElement.setAttribute("aria-hidden", "true");
    countElement.textContent = tasksOnDate.length;
    button.append(countElement);

    // ...larger screens show up to two task names.
    tasksOnDate.slice(0, 2).forEach((task) => {
      const taskElement = document.createElement("span");
      taskElement.className = "calendar-day__task";
      taskElement.setAttribute("aria-hidden", "true");
      taskElement.textContent = task.name;

      if (task.completed) {
        taskElement.classList.add("calendar-day__task--completed");
      } else if (isTaskOverdue(task)) {
        taskElement.classList.add("calendar-day__task--overdue");
      }

      button.append(taskElement);
    });

    if (tasksOnDate.length > 2) {
      const moreElement = document.createElement("span");
      moreElement.className = "calendar-day__task";
      moreElement.setAttribute("aria-hidden", "true");
      moreElement.textContent = `+${tasksOnDate.length - 2} more`;
      button.append(moreElement);
    }
  }

  return button;
}

// Draws the whole month grid.
function renderCalendar() {
  const tasksByDate = getTasksByDate();
  const daysInMonth = getDaysInMonth(viewYear, viewMonthIndex);
  const firstWeekday = getFirstWeekday(viewYear, viewMonthIndex);
  const weekCount = Math.ceil((firstWeekday + daysInMonth) / 7);

  const monthName = new Date(viewYear, viewMonthIndex, 1).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
  calendarTitle.textContent = monthName;
  calendarCaption.textContent = `Calendar for ${monthName}`;

  calendarBody.replaceChildren();

  let dayNumber = 1;

  for (let weekIndex = 0; weekIndex < weekCount; weekIndex++) {
    const weekRow = document.createElement("tr");

    for (let weekdayIndex = 0; weekdayIndex < 7; weekdayIndex++) {
      const cell = document.createElement("td");
      const cellNumber = weekIndex * 7 + weekdayIndex;

      // Cells before the 1st and after the last day stay empty.
      if (cellNumber >= firstWeekday && dayNumber <= daysInMonth) {
        cell.append(createDayButton(dayNumber, tasksByDate));
        dayNumber += 1;
      }

      weekRow.append(cell);
    }

    calendarBody.append(weekRow);
  }
}

// Lists the tasks of the selected date under the calendar.
function showSelectedDate() {
  const tasksByDate = getTasksByDate();

  selectedDateTitle.textContent = `Tasks on ${formatLongDate(selectedDateText)}`;
  renderTaskList(
    selectedDateContent,
    tasksByDate[selectedDateText] || [],
    "No tasks are due on this date.",
    true
  );
}

/* ---------- Buttons ---------- */

// Moves to the previous (-1) or next (+1) month.
function changeMonth(offset) {
  // Date works out the year change for us: month 12 becomes January of next year.
  const newMonth = new Date(viewYear, viewMonthIndex + offset, 1);
  viewYear = newMonth.getFullYear();
  viewMonthIndex = newMonth.getMonth();

  // Select today if it is in this month, otherwise the 1st.
  const todayIsInThisMonth =
    viewYear === todayDate.getFullYear() && viewMonthIndex === todayDate.getMonth();
  selectedDateText = todayIsInThisMonth ? todayText : makeDateText(viewYear, viewMonthIndex, 1);

  renderCalendar();
  showSelectedDate();
}

// One listener on the whole table handles every day button ("event delegation").
function handleCalendarClick(event) {
  const dayButton = event.target.closest("button[data-date]");

  if (dayButton === null) {
    return;
  }

  selectedDateText = dayButton.dataset.date;
  renderCalendar();
  showSelectedDate();

  // The grid was redrawn, so put the keyboard focus back on the chosen day.
  calendarBody.querySelector(`button[data-date="${selectedDateText}"]`).focus();
}

function showCalendarPage() {
  renderCalendar();
  showSelectedDate();
  showUpcomingDeadlines();
}

document.getElementById("previous-month-button").addEventListener("click", () => changeMonth(-1));
document.getElementById("next-month-button").addEventListener("click", () => changeMonth(1));
calendarBody.addEventListener("click", handleCalendarClick);

showCalendarPage();

// If the page comes back from the browser's Back button, show fresh data.
window.addEventListener("pageshow", (event) => {
  if (event.persisted) {
    showCalendarPage();
  }
});
