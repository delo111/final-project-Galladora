# AI Log
<!--
This file is your record of how you worked with AI (Gemini, ChatGPT, or Claude).
Using AI is allowed. Hiding it is not. This log shows your instructor that YOU
reviewed, understood, and made decisions about your code.

WHEN to add an entry:
- Every time you use AI to plan, write, explain, or debug a part of your app.
- Add the entry right after that step works, BEFORE you commit. Don't write it all at the end.

HOW to write an entry:
- Copy the template below and fill it in. Newest entry at the bottom.
- Write in your own words. Short is fine, but be specific.
- "What I changed or rejected" is the most important part. Even small changes count:
  renaming a class, fixing a bug the AI made, simplifying code, or saying no to a suggestion.
- If you used the AI's code exactly as given, write why it was okay and what you checked.

TEMPLATE (copy from here):

## Entry [#]: [Date]
- **User story:** [US# and short title]
- **What I asked:** [Your prompt, or a short summary of it]
- **What the AI suggested:** [1–2 sentences summarizing the AI's answer]
- **What I changed or rejected, and why:** [Your decisions in your own words]
- **How I tested it:** [Which acceptance criteria you checked, and whether each passed]
- **What I learned:** [One new thing you now understand]

EXAMPLE:

## Entry 3: Nov 20, 2026
- **User story:** US1: View today's menu
- **What I asked:** "Show me how to display my menu array as cards on app.html."
- **What the AI suggested:** A forEach loop that builds the cards with innerHTML.
- **What I changed or rejected, and why:** Renamed `.item-card` to `.menu-card` to match
  my CSS. The AI forgot the empty menu case, so I asked for a hint and added a
  "No dishes today yet" message myself.
- **How I tested it:** AC1.1 passed (cards show name, photo, price). AC1.3 passed
  after my fix (empty message shows).
- **What I learned:** forEach runs the same code once for every item in an array.

Minimum of 5 meaningful AI logs.
-->

## Entry 1: November 24, 2026

- **User story:** US1 – Add a school task with a subject and due date.
- **What I asked:** How to create a form for adding school tasks.
- **What the AI suggested:** Use input fields for task name, subject, and due date, with a save button.
- **What I changed or rejected, and why:** I kept the suggested form but made the design simple.
- **How I tested it:** I tested adding a task with complete information.
- **What I learned:** I learned how HTML forms work.

## Entry 2: November 25, 2026

- **User story:** US2 – Edit an existing task.
- **What I asked:** How to edit the details of an existing task.
- **What the AI suggested:** Add an edit button that allows users to update task information.
- **What I changed or rejected, and why:** I followed the suggestion because it makes updating tasks easier.
- **How I tested it:** I edited a task name, subject, and due date.
- **What I learned:** I learned how JavaScript can update existing information.

## Entry 3: November 26, 2026

- **User story:** US3 – Delete or mark a task as completed.
- **What I asked:** How to delete a task or mark it as done.
- **What the AI suggested:** Use delete and complete buttons for each task.
- **What I changed or rejected, and why:** I kept both buttons because they have different purposes.
- **How I tested it:** I tried deleting a task and marking another task as completed.
- **What I learned:** I learned how to handle task actions using JavaScript.

## Entry 4: November 27, 2026

- **User story:** US1 – Search for tasks by name.
- **What I asked:** How to make a search bar that finds tasks by name.
- **What the AI suggested:** Use JavaScript to compare the search text with task names.
- **What I changed or rejected, and why:** I used the suggested method because it is simple and easy to understand.
- **How I tested it:** I searched for different task names and checked the results.
- **What I learned:** I learned how to use JavaScript search and filtering methods.

## Entry 5: November 28, 2026

- **User story:** US2 – Filter tasks by subject.
- **What I asked:** How to filter tasks based on their class subject.
- **What the AI suggested:** Use a dropdown menu containing the available subjects.
- **What I changed or rejected, and why:** I kept the dropdown because it makes selecting subjects easier.
- **How I tested it:** I selected different subjects and checked the displayed tasks.
- **What I learned:** I learned how dropdown filters work in JavaScript.

## Entry 6: November 29, 2026

- **User story:** US3 – Clear search and reset the subject filter.
- **What I asked:** How to add a reset option to show all tasks again.
- **What the AI suggested:** Clear the search input and return the subject filter to its default value.
- **What I changed or rejected, and why:** I followed the suggestion to make it easier to return to the full task list.
- **How I tested it:** I searched for a task, selected a subject, and then reset both filters.
- **What I learned:** I learned how to reset input values using JavaScript.

## Entry 7: November 30, 2026

- **User story:** US1 – Automatically save tasks in the browser.
- **What I asked:** How to save tasks even after refreshing or reopening the website.
- **What the AI suggested:** Use browser LocalStorage to save and load task information.
- **What I changed or rejected, and why:** I used LocalStorage because my project does not need a backend or database.
- **How I tested it:** I added tasks, refreshed the page, and checked if they were still saved.
- **What I learned:** I learned how LocalStorage saves data in the browser.

## Entry 8: December 2, 2026

- **User story:** US2 – Switch between light mode and dark mode.
- **What I asked:** How to add a light and dark mode option to StudyBuddy.
- **What the AI suggested:** Use a theme toggle and CSS classes to change the screen colors.
- **What I changed or rejected, and why:** I kept the suggestion and used colors that are easy to read.
- **How I tested it:** I switched between light mode and dark mode and checked the appearance.
- **What I learned:** I learned how JavaScript and CSS work together to change themes.

## Entry 9: December 3, 2026

- **User story:** US3 – Make the app responsive on different screen sizes.
- **What I asked:** How to make StudyBuddy fit computer, tablet, and phone screens.
- **What the AI suggested:** Use CSS media queries and flexible layouts.
- **What I changed or rejected, and why:** I kept the suggested approach because it helps the pages adjust to different screen sizes.
- **How I tested it:** I checked the website using desktop and mobile screen sizes.
- **What I learned:** I learned how responsive design works using CSS.
