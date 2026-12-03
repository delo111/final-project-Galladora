/* ==========================================
   StudyBuddy - task-data.js
   Task rules shared by every page: counting tasks,
   finding upcoming deadlines, finding recent tasks.
   This file does NOT touch the screen (no HTML here).
   ========================================== */

// Every task looks like this:
// { id: 1764000000001, name: "Read chapter 4", subject: "Science",
//   dueDate: "2026-12-15", completed: false }

// Gives back all saved tasks.
function getAllTasks() {
  return loadTasksFromStorage();
}

// Gives back how many tasks there are in total, completed, and remaining.
function getTaskCounts() {
  const allTasks = getAllTasks();
  const completedTasks = allTasks.filter((task) => task.completed === true);

  return {
    total: allTasks.length,
    completed: completedTasks.length,
    remaining: allTasks.length - completedTasks.length,
  };
}

// Gives back today's date as text in the same format as task due dates: "2026-12-03".
function getTodayAsText() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// Gives back unfinished tasks due today or later, soonest first.
// "limit" is the most tasks to return (5 unless we say otherwise).
function getUpcomingTasks(limit = 5) {
  const todayText = getTodayAsText();

  return getAllTasks()
    .filter((task) => task.completed === false && task.dueDate >= todayText)
    .sort((firstTask, secondTask) => firstTask.dueDate.localeCompare(secondTask.dueDate))
    .slice(0, limit);
}

// Gives back the newest unfinished tasks, newest first.
// A bigger id means the task was added later.
function getRecentTasks(limit = 5) {
  return getAllTasks()
    .filter((task) => task.completed === false)
    .sort((firstTask, secondTask) => secondTask.id - firstTask.id)
    .slice(0, limit);
}

// Gives back the percentage of tasks completed, as a whole number from 0 to 100.
// With no tasks at all it gives back 0 (this avoids dividing by zero).
function getProgressPercentage() {
  const taskCounts = getTaskCounts();

  if (taskCounts.total === 0) {
    return 0;
  }

  return Math.round((taskCounts.completed / taskCounts.total) * 100);
}

// Turns a due date like "2026-12-05" into friendly text like "Dec 5, 2026".
function formatDueDate(dueDateText) {
  const [year, month, day] = dueDateText.split("-").map(Number);
  const dueDate = new Date(year, month - 1, day);

  return dueDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}