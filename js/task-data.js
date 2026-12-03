/* ==========================================
   StudyBuddy - task-data.js
   Task rules shared by every page: adding, editing, deleting,
   completing, searching, filtering, counting, and dates.
   This file does NOT touch the screen (no HTML here).
   ========================================== */

// Every task looks like this:
// { id: 1764000000001, name: "Read chapter 4", subject: "Science",
//   dueDate: "2026-12-15", completed: false }

const MAX_TASK_NAME_LENGTH = 100;
const MAX_SUBJECT_LENGTH = 40;

/* ---------- Dates ---------- */

// Builds "2026-12-05" from a year, a month number (0 = January), and a day.
function makeDateText(year, monthIndex, day) {
  const month = String(monthIndex + 1).padStart(2, "0");
  const dayText = String(day).padStart(2, "0");

  return `${year}-${month}-${dayText}`;
}

// Gives back today's date as text, in the same format as task due dates.
function getTodayAsText() {
  const today = new Date();
  return makeDateText(today.getFullYear(), today.getMonth(), today.getDate());
}

// Turns "2026-12-05" into a real date. We build it from its parts because
// new Date("2026-12-05") uses UTC time and can show the wrong day.
function parseDateText(dateText) {
  const [year, month, day] = dateText.split("-").map(Number);
  return new Date(year, month - 1, day);
}

// Checks that a date like "2026-02-31" really exists.
function isRealDate(dateText) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateText)) {
    return false;
  }

  const date = parseDateText(dateText);
  return makeDateText(date.getFullYear(), date.getMonth(), date.getDate()) === dateText;
}

// Turns "2026-12-05" into friendly text like "Dec 5, 2026".
function formatDueDate(dateText) {
  return parseDateText(dateText).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// Turns "2026-12-05" into long text like "Saturday, December 5, 2026".
function formatLongDate(dateText) {
  return parseDateText(dateText).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

/* ---------- Reading tasks ---------- */

// Gives back all saved tasks.
function getAllTasks() {
  return loadTasksFromStorage();
}

// True when a task is not finished and its due date has passed.
function isTaskOverdue(task) {
  return task.completed === false && task.dueDate < getTodayAsText();
}

// Gives back a new list sorted by due date (soonest first).
function sortTasksByDueDate(tasks) {
  return [...tasks].sort(
    (firstTask, secondTask) =>
      firstTask.dueDate.localeCompare(secondTask.dueDate) || firstTask.id - secondTask.id
  );
}

// Gives back how many tasks there are in total, completed, remaining, and overdue.
function getTaskCounts() {
  const allTasks = getAllTasks();
  const completedCount = allTasks.filter((task) => task.completed === true).length;
  const overdueCount = allTasks.filter(isTaskOverdue).length;

  return {
    total: allTasks.length,
    completed: completedCount,
    remaining: allTasks.length - completedCount,
    overdue: overdueCount,
  };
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

// Gives back unfinished tasks due today or later, soonest first.
function getUpcomingTasks(limit = 5) {
  const todayText = getTodayAsText();
  const upcomingTasks = getAllTasks().filter(
    (task) => task.completed === false && task.dueDate >= todayText
  );

  return sortTasksByDueDate(upcomingTasks).slice(0, limit);
}

// Gives back the newest unfinished tasks, newest first.
// A bigger id means the task was added later.
function getRecentTasks(limit = 5) {
  return getAllTasks()
    .filter((task) => task.completed === false)
    .sort((firstTask, secondTask) => secondTask.id - firstTask.id)
    .slice(0, limit);
}

// Gives back every completed task, soonest due date first.
function getCompletedTasks() {
  return sortTasksByDueDate(getAllTasks().filter((task) => task.completed === true));
}

// Gives back every unfinished task, soonest due date first.
function getRemainingTasks() {
  return sortTasksByDueDate(getAllTasks().filter((task) => task.completed === false));
}

// Groups tasks by due date: { "2026-12-05": [task, task], ... }
function getTasksByDate() {
  const tasksByDate = {};

  sortTasksByDueDate(getAllTasks()).forEach((task) => {
    if (tasksByDate[task.dueDate] === undefined) {
      tasksByDate[task.dueDate] = [];
    }
    tasksByDate[task.dueDate].push(task);
  });

  return tasksByDate;
}

/* ---------- Search and filter ---------- */

// Gives back each subject once (ignoring upper/lower case), A to Z.
function getSubjects() {
  const subjectsByLowerCase = new Map();

  getAllTasks().forEach((task) => {
    const key = task.subject.toLowerCase();
    if (!subjectsByLowerCase.has(key)) {
      subjectsByLowerCase.set(key, task.subject);
    }
  });

  return [...subjectsByLowerCase.values()].sort((first, second) => first.localeCompare(second));
}

// Keeps only tasks whose name contains the search text AND that match the subject.
// An empty search or an empty subject means "do not filter on that".
function filterTasks(tasks, searchText, subject) {
  const search = searchText.trim().toLowerCase();
  const wantedSubject = subject.trim().toLowerCase();

  return tasks.filter((task) => {
    const nameMatches = search === "" || task.name.toLowerCase().includes(search);
    const subjectMatches = wantedSubject === "" || task.subject.toLowerCase() === wantedSubject;
    return nameMatches && subjectMatches;
  });
}

/* ---------- Checking form input ---------- */

// Checks what the student typed. Gives back an object of error messages;
// an empty object means everything is fine.
function validateTaskInput(input) {
  const errors = {};
  const name = input.name.trim();
  const subject = input.subject.trim();

  if (name === "") {
    errors.name = "Enter a task name.";
  } else if (name.length > MAX_TASK_NAME_LENGTH) {
    errors.name = `Task name must be ${MAX_TASK_NAME_LENGTH} characters or fewer.`;
  }

  if (subject === "") {
    errors.subject = "Enter a subject, for example Math.";
  } else if (subject.length > MAX_SUBJECT_LENGTH) {
    errors.subject = `Subject must be ${MAX_SUBJECT_LENGTH} characters or fewer.`;
  }

  if (input.dueDate === "") {
    errors.dueDate = "Choose a due date.";
  } else if (!isRealDate(input.dueDate)) {
    errors.dueDate = "Choose a valid due date.";
  }

  return errors;
}

/* ---------- Changing tasks (each one saves automatically) ---------- */

// Makes an id from the current time. If that id is already used, it adds 1.
function createUniqueTaskId(tasks) {
  let newId = Date.now();

  while (tasks.some((task) => task.id === newId)) {
    newId += 1;
  }

  return newId;
}

// Adds a new, unfinished task. Gives back the task, or null if saving failed.
function addTask(input) {
  const tasks = getAllTasks();
  const newTask = {
    id: createUniqueTaskId(tasks),
    name: input.name.trim(),
    subject: input.subject.trim(),
    dueDate: input.dueDate,
    completed: false,
  };

  tasks.push(newTask);
  return saveTasksToStorage(tasks) ? newTask : null;
}

// Changes the name, subject, and due date of one task. Gives back true if it worked.
function updateTask(taskId, input) {
  const tasks = getAllTasks();
  const taskToUpdate = tasks.find((task) => task.id === taskId);

  if (taskToUpdate === undefined) {
    return false;
  }

  taskToUpdate.name = input.name.trim();
  taskToUpdate.subject = input.subject.trim();
  taskToUpdate.dueDate = input.dueDate;

  return saveTasksToStorage(tasks);
}

// Removes one task. Gives back true if it worked.
function deleteTask(taskId) {
  const tasks = getAllTasks();
  const remainingTasks = tasks.filter((task) => task.id !== taskId);

  if (remainingTasks.length === tasks.length) {
    return false;
  }

  return saveTasksToStorage(remainingTasks);
}

// Switches one task between completed and not completed. Gives back true if it worked.
function toggleTaskCompleted(taskId) {
  const tasks = getAllTasks();
  const taskToToggle = tasks.find((task) => task.id === taskId);

  if (taskToToggle === undefined) {
    return false;
  }

  taskToToggle.completed = !taskToToggle.completed;
  return saveTasksToStorage(tasks);
}
