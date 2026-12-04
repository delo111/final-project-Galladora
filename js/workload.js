/* ==========================================
   StudyBuddy - workload.js
   The Student Workload Tracker page: is the next week light, moderate,
   or heavy? Which days are busy? Which subjects have the most to do?
   The calculations live in workload-data.js.
   ========================================== */

const WORKLOAD_MESSAGES = {
  light: "Your next week looks light. This is a good time to get ahead on bigger tasks.",
  moderate: "Your next week is moderately busy. Plan a little each day so nothing piles up.",
  heavy: "Your next week is heavy. Start with the overdue and high priority tasks, and spread the rest across your days.",
};

const WORKLOAD_LABELS = { light: "Light", moderate: "Moderate", heavy: "Heavy" };

function showWorkloadLevel(summary) {
  const card = document.getElementById("workload-level-card");

  card.className = `card card--spaced workload-level--${summary.level}`;
  document.getElementById("workload-level-text").textContent = `${WORKLOAD_LABELS[summary.level]} workload`;
  document.getElementById("workload-message").textContent = WORKLOAD_MESSAGES[summary.level];

  document.getElementById("stat-due-today").textContent = summary.dueTodayTasks.length;
  document.getElementById("stat-due-week").textContent = summary.dueSoonTasks.length;
  document.getElementById("stat-overdue").textContent = summary.overdueTasks.length;
  document.getElementById("stat-busy-days").textContent = summary.busyDays.length;
}

// Draws one bar for each of the next 7 days.
function showWeeklyChart(summary) {
  const chart = document.getElementById("week-chart");
  const highestCount = Math.max(...summary.weeklyWorkload.map((day) => day.count), 1);

  chart.replaceChildren();

  summary.weeklyWorkload.forEach((day) => {
    const item = document.createElement("li");
    item.className = "week-chart__day";
    item.setAttribute(
      "aria-label",
      `${formatLongDate(day.dateText)}: ${day.count} ${day.count === 1 ? "task" : "tasks"} due${day.isBusy ? ", busy day" : ""}`
    );

    const count = document.createElement("span");
    count.className = "week-chart__count";
    count.textContent = day.count;

    const barArea = document.createElement("div");
    barArea.className = "week-chart__bar-area";
    barArea.setAttribute("aria-hidden", "true");

    const bar = document.createElement("div");
    bar.className = day.isBusy ? "week-chart__bar week-chart__bar--busy" : "week-chart__bar";
    bar.style.height = `${day.count === 0 ? 4 : Math.round((day.count / highestCount) * 100)}%`;
    barArea.append(bar);

    const weekday = document.createElement("span");
    weekday.className = "week-chart__weekday";
    weekday.textContent = formatShortWeekday(day.dateText);

    const date = document.createElement("span");
    date.className = "week-chart__date";
    date.textContent = formatDayMonth(day.dateText);

    const busy = document.createElement("span");
    busy.className = "week-chart__busy";
    busy.textContent = day.isBusy ? "Busy" : "";

    item.append(count, barArea, weekday, date, busy);
    chart.append(item);
  });
}

// Draws a bar for each subject with unfinished tasks.
function showSubjectBars(summary) {
  const list = document.getElementById("subject-bars");
  const emptyMessage = document.getElementById("subject-bars-empty");
  const highestCount = Math.max(...summary.subjectCounts.map((subject) => subject.count), 1);

  list.replaceChildren();
  emptyMessage.hidden = summary.subjectCounts.length > 0;

  summary.subjectCounts.forEach((subject) => {
    const item = document.createElement("li");
    item.style.setProperty("--subject-color", subject.color);

    const top = document.createElement("div");
    top.className = "subject-bar__top";

    const name = document.createElement("span");
    name.textContent = subject.name;

    const count = document.createElement("span");
    count.textContent = `${subject.count} pending`;

    top.append(name, count);

    const track = document.createElement("div");
    track.className = "subject-bar__track";
    track.setAttribute("aria-hidden", "true");

    const fill = document.createElement("div");
    fill.className = "subject-bar__fill";
    fill.style.width = `${Math.round((subject.count / highestCount) * 100)}%`;
    track.append(fill);

    item.append(top, track);
    list.append(item);
  });
}

function showWorkloadPage() {
  const summary = getWorkloadSummary();

  showWorkloadLevel(summary);
  showWeeklyChart(summary);
  showSubjectBars(summary);

  renderTaskList(
    document.getElementById("overdue-content"),
    summary.overdueTasks,
    "Nothing is overdue. Great job staying on track!"
  );
}

showWorkloadPage();

// If the page comes back from the browser's Back button, show fresh data.
window.addEventListener("pageshow", (event) => {
  if (event.persisted) {
    showWorkloadPage();
  }
});
