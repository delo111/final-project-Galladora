/* ==========================================
   StudyBuddy - date-utils.js
   Small helpers for working with dates written as "2026-12-05".
   ========================================== */

// Builds "2026-12-05" from a year, a month number (0 = January), and a day.
function makeDateText(year, monthIndex, day) {
  const month = String(monthIndex + 1).padStart(2, "0");
  const dayText = String(day).padStart(2, "0");

  return `${year}-${month}-${dayText}`;
}

// Turns a real Date into "2026-12-05".
function dateToText(date) {
  return makeDateText(date.getFullYear(), date.getMonth(), date.getDate());
}

// Gives back today's date as text.
function getTodayAsText() {
  return dateToText(new Date());
}

// Turns "2026-12-05" into a real Date. We build it from its parts because
// new Date("2026-12-05") uses UTC time and can show the wrong day.
function parseDateText(dateText) {
  const [year, month, day] = dateText.split("-").map(Number);
  return new Date(year, month - 1, day);
}

// Checks that a date like "2026-02-31" really exists.
function isRealDate(dateText) {
  if (typeof dateText !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dateText)) {
    return false;
  }

  return dateToText(parseDateText(dateText)) === dateText;
}

// Adds (or subtracts) days: addDaysToDateText("2026-12-31", 1) gives "2027-01-01".
function addDaysToDateText(dateText, numberOfDays) {
  const date = parseDateText(dateText);
  date.setDate(date.getDate() + numberOfDays);
  return dateToText(date);
}

// "Dec 5, 2026"
function formatDueDate(dateText) {
  return parseDateText(dateText).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// "Saturday, December 5, 2026"
function formatLongDate(dateText) {
  return parseDateText(dateText).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

// "Dec 5"
function formatDayMonth(dateText) {
  return parseDateText(dateText).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

// "Sat"
function formatShortWeekday(dateText) {
  return parseDateText(dateText).toLocaleDateString("en-US", { weekday: "short" });
}
