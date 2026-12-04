/* ==========================================
   StudyBuddy - workload-data.js
   Works out how heavy a student's workload is.
   This file does NOT touch the screen (no HTML here).

   How the level is chosen (it is deliberately simple):
   - Every unfinished task that is overdue or due in the next 7 days
     is worth 1 point, and 2 points if its priority is High.
   - 9 points or more = Heavy.
   - 4 to 8 points, or any day with 3 or more deadlines = Moderate.
   - Otherwise = Light.
   ========================================== */

const WORKLOAD_DAYS = 7;
const BUSY_DAY_THRESHOLD = 3;
const MODERATE_POINTS = 4;
const HEAVY_POINTS = 9;

// Gives back the next 7 days (starting today) with the unfinished tasks due on each.
function getWeeklyWorkload() {
  const todayText = getTodayAsText();
  const activeTasks = getActiveTasks();
  const days = [];

  for (let offset = 0; offset < WORKLOAD_DAYS; offset++) {
    const dateText = addDaysToDateText(todayText, offset);
    const tasks = activeTasks.filter((task) => task.dueDate === dateText);

    days.push({
      dateText,
      tasks,
      count: tasks.length,
      isBusy: tasks.length >= BUSY_DAY_THRESHOLD,
    });
  }

  return days;
}

// Gives back one summary of the workload.
function getWorkloadSummary() {
  const todayText = getTodayAsText();
  const activeTasks = getActiveTasks();
  const weeklyWorkload = getWeeklyWorkload();
  const lastDayText = addDaysToDateText(todayText, WORKLOAD_DAYS - 1);

  const overdueTasks = activeTasks.filter(isTaskOverdue);
  const dueSoonTasks = activeTasks.filter((task) => task.dueDate >= todayText && task.dueDate <= lastDayText);
  const dueTodayTasks = activeTasks.filter((task) => task.dueDate === todayText);
  const busyDays = weeklyWorkload.filter((day) => day.isBusy);

  const points = [...overdueTasks, ...dueSoonTasks].reduce(
    (total, task) => total + (task.priority === "high" ? 2 : 1),
    0
  );

  let level = "light";
  if (points >= HEAVY_POINTS) {
    level = "heavy";
  } else if (points >= MODERATE_POINTS || busyDays.length > 0) {
    level = "moderate";
  }

  return {
    level,
    points,
    overdueTasks,
    dueSoonTasks,
    dueTodayTasks,
    busyDays,
    weeklyWorkload,
    subjectCounts: getPendingTasksBySubject(activeTasks),
  };
}

// Counts unfinished tasks for each subject, the biggest first.
function getPendingTasksBySubject(activeTasks) {
  const countsBySubject = new Map();

  activeTasks.forEach((task) => {
    countsBySubject.set(task.subjectId, (countsBySubject.get(task.subjectId) || 0) + 1);
  });

  return [...countsBySubject.entries()]
    .map(([subjectId, count]) => ({
      subjectId,
      name: getSubjectName(subjectId),
      color: getSubjectColor(subjectId),
      count,
    }))
    .sort((first, second) => second.count - first.count || first.name.localeCompare(second.name));
}
