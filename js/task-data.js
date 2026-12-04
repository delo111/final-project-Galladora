/* ==========================================
   StudyBuddy - task-data.js
   Task rules shared by every page: adding, editing, deleting,
   completing, restoring, searching, filtering, and counting.
   This file does NOT touch the screen (no HTML here).

   Every task looks like this:
   { id: 1764000000001, title: "Read chapter 4", description: "Pages 20-35",
     subjectId: 1764000000002, dueDate: "2026-12-15",
     priority: "medium",            // "low", "medium", or "high"
     status: "todo",                // "todo", "in-progress", or "completed"
     completedAt: null }            // "2026-12-10" once it is completed
   ========================================== */

const MAX_TASK_TITLE_LENGTH = 100;
const MAX_TASK_DESCRIPTION_LENGTH = 500;

const TASK_STATUS_LABELS = {
  "todo": "To do",
  "in-progress": "In progress",
  "completed": "Completed",
};

const TASK_PRIORITY_LABELS = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

/* ---------- Reading tasks ---------- */

// Gives back the logged-in account's tasks. Broken entries are ignored.
function getAllTasks() {
  const savedTasks = readAccountData("tasks", []);

  if (!Array.isArray(savedTasks)) {
    return [];
  }

  const tasks = [];

  savedTasks.forEach((savedTask) => {
    if (savedTask === null || typeof savedTask !== "object") {
      return;
    }

    // Support task records saved by older versions of StudyBuddy.
    const rawTitle =
      savedTask.title ??
      savedTask.taskTitle ??
      savedTask.taskName ??
      savedTask.name;

    const title = typeof rawTitle === "string" && rawTitle.trim() !== ""
      ? rawTitle.trim()
      : "Untitled task";

    const rawDueDate =
      savedTask.dueDate ?? savedTask.due_date ?? savedTask.deadline;

    const dueDate =
      typeof rawDueDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(rawDueDate)
        ? rawDueDate
        : getTodayAsText();

    const numericId = Number(savedTask.id);
    const id = Number.isSafeInteger(numericId) && numericId > 0
      ? numericId
      : createUniqueId(tasks);

    const rawStatus = savedTask.status ?? savedTask.state ?? "todo";
    const statusAliases = {
      pending: "todo",
      "in progress": "in-progress",
      in_progress: "in-progress",
      done: "completed",
    };
    const normalizedStatus = statusAliases[rawStatus] || rawStatus;

    const rawSubjectId = Number(savedTask.subjectId);

    tasks.push({
      id,
      title,
      description:
        typeof savedTask.description === "string" ? savedTask.description : "",
      subjectId:
        Number.isSafeInteger(rawSubjectId) && rawSubjectId > 0
          ? rawSubjectId
          : null,
      dueDate,
      priority: Object.prototype.hasOwnProperty.call(
        TASK_PRIORITY_LABELS,
        savedTask.priority
      )
        ? savedTask.priority
        : "medium",
      status: Object.prototype.hasOwnProperty.call(
        TASK_STATUS_LABELS,
        normalizedStatus
      )
        ? normalizedStatus
        : "todo",
      completedAt:
        typeof savedTask.completedAt === "string" ? savedTask.completedAt : null,
    });
  });

  return tasks;
}

function saveTasks(tasks) {
  return writeAccountData("tasks", tasks);
}

function isTaskCompleted(task) {
  return task.status === "completed";
}

// True when a task is not finished and its due date has passed.
function isTaskOverdue(task) {
  return !isTaskCompleted(task) && task.dueDate < getTodayAsText();
}

// Gives back a new list sorted by due date (soonest first).
function sortTasksByDueDate(tasks) {
  return [...tasks].sort(
    (firstTask, secondTask) =>
      firstTask.dueDate.localeCompare(secondTask.dueDate) || firstTask.id - secondTask.id
  );
}

// Tasks that are not completed yet, soonest due date first.
function getActiveTasks() {
  return sortTasksByDueDate(getAllTasks().filter((task) => !isTaskCompleted(task)));
}

// Completed tasks, most recently completed first.
function getCompletedTasks() {
  return getAllTasks()
    .filter(isTaskCompleted)
    .sort(
      (firstTask, secondTask) =>
        (secondTask.completedAt || "").localeCompare(firstTask.completedAt || "") ||
        secondTask.id - firstTask.id
    );
}

// Active tasks that are overdue, oldest first.
function getOverdueTasks() {
  return getActiveTasks().filter(isTaskOverdue);
}

// Gives back the numbers shown on the dashboard.
function getTaskCounts() {
  const allTasks = getAllTasks();
  const completed = allTasks.filter(isTaskCompleted).length;

  return {
    total: allTasks.length,
    active: allTasks.length - completed,
    inProgress: allTasks.filter((task) => task.status === "in-progress").length,
    completed,
    overdue: allTasks.filter(isTaskOverdue).length,
  };
}

// The percentage of all tasks that are completed (0 when there are no tasks).
function getProgressPercentage() {
  const taskCounts = getTaskCounts();

  if (taskCounts.total === 0) {
    return 0;
  }

  return Math.round((taskCounts.completed / taskCounts.total) * 100);
}

// Active tasks due today or later, soonest first.
function getUpcomingTasks(limit = 5) {
  const todayText = getTodayAsText();
  return getActiveTasks()
    .filter((task) => task.dueDate >= todayText)
    .slice(0, limit);
}

// Groups tasks by due date: { "2026-12-05": [task, task], ... }
function getTasksByDate(includeCompleted = true) {
  const tasksByDate = {};
  const tasks = includeCompleted ? getAllTasks() : getAllTasks().filter((task) => !isTaskCompleted(task));

  sortTasksByDueDate(tasks).forEach((task) => {
    if (tasksByDate[task.dueDate] === undefined) {
      tasksByDate[task.dueDate] = [];
    }
    tasksByDate[task.dueDate].push(task);
  });

  return tasksByDate;
}

/* ---------- Search and filter ---------- */

// Keeps only tasks that match every choice:
//   search    - text that must be in the task title (ignores upper/lower case)
//   subjectId - a subject id as text, or "" for all subjects
//   status    - "all", "todo", "in-progress", or "overdue"
function filterTasks(tasks, choices) {
  const search = (choices.search || "").trim().toLowerCase();
  const subjectText = choices.subjectId || "";
  const status = choices.status || "all";

  return tasks.filter((task) => {
    const titleMatches = search === "" || task.title.toLowerCase().includes(search);
    const subjectMatches = subjectText === "" || String(task.subjectId) === subjectText;

    let statusMatches = true;
    if (status === "overdue") {
      statusMatches = isTaskOverdue(task);
    } else if (status !== "all") {
      statusMatches = task.status === status;
    }

    return titleMatches && subjectMatches && statusMatches;
  });
}

/* ---------- Checking form input ---------- */

// Checks what the student typed. Gives back an object of error messages;
// an empty object means everything is fine.
function validateTaskInput(input) {
  const errors = {};
  const title = input.title.trim();

  if (title === "") {
    errors.title = "Enter a task title.";
  } else if (title.length > MAX_TASK_TITLE_LENGTH) {
    errors.title = `Task title must be ${MAX_TASK_TITLE_LENGTH} characters or fewer.`;
  }

  if (input.description.trim().length > MAX_TASK_DESCRIPTION_LENGTH) {
    errors.description = `Description must be ${MAX_TASK_DESCRIPTION_LENGTH} characters or fewer.`;
  }

  if (input.subjectId === "" || getSubjectById(Number(input.subjectId)) === undefined) {
    errors.subjectId = "Choose a subject.";
  }

  if (input.dueDate === "") {
    errors.dueDate = "Choose a due date.";
  } else if (!isRealDate(input.dueDate)) {
    errors.dueDate = "Choose a valid due date.";
  }

  if (!(input.priority in TASK_PRIORITY_LABELS)) {
    errors.priority = "Choose a priority.";
  }

  if (!(input.status in TASK_STATUS_LABELS)) {
    errors.status = "Choose a status.";
  }

  return errors;
}

/* ---------- Changing tasks (each one saves automatically) ---------- */

// Gives back the completion date that matches a status:
// today when a task becomes completed, nothing when it is not completed.
function getCompletionDateFor(status, previousCompletedAt) {
  if (status !== "completed") {
    return null;
  }

  return previousCompletedAt || getTodayAsText();
}

// Adds a task. Gives back the new task, or null if saving failed.
function addTask(input) {
  const tasks = getAllTasks();
  const newTask = {
    id: createUniqueId(tasks),
    title: input.title.trim(),
    description: input.description.trim(),
    subjectId: Number(input.subjectId),
    dueDate: input.dueDate,
    priority: input.priority,
    status: input.status,
    completedAt: getCompletionDateFor(input.status, null),
  };

  tasks.push(newTask);
  return saveTasks(tasks) ? newTask : null;
}

// Changes a task. Gives back true if it worked.
function updateTask(taskId, input) {
  const tasks = getAllTasks();
  const taskToUpdate = tasks.find((task) => task.id === taskId);

  if (taskToUpdate === undefined) {
    return false;
  }

  taskToUpdate.title = input.title.trim();
  taskToUpdate.description = input.description.trim();
  taskToUpdate.subjectId = Number(input.subjectId);
  taskToUpdate.dueDate = input.dueDate;
  taskToUpdate.priority = input.priority;
  taskToUpdate.completedAt = getCompletionDateFor(input.status, taskToUpdate.completedAt);
  taskToUpdate.status = input.status;

  return saveTasks(tasks);
}

// Removes a task for good. Gives back true if it worked.
function deleteTask(taskId) {
  const tasks = getAllTasks();
  const remainingTasks = tasks.filter((task) => task.id !== taskId);

  if (remainingTasks.length === tasks.length) {
    return false;
  }

  return saveTasks(remainingTasks);
}

// Changes only the status of one task. Gives back true if it worked.
function setTaskStatus(taskId, newStatus) {
  const tasks = getAllTasks();
  const taskToChange = tasks.find((task) => task.id === taskId);

  if (taskToChange === undefined) {
    return false;
  }

  taskToChange.completedAt = getCompletionDateFor(newStatus, taskToChange.completedAt);
  taskToChange.status = newStatus;

  return saveTasks(tasks);
}

// Marks a task as done. It moves to the history with today's date.
function completeTask(taskId) {
  return setTaskStatus(taskId, "completed");
}

// Brings a completed task back to the active list (as "To do").
function restoreTask(taskId) {
  return setTaskStatus(taskId, "todo");
}
