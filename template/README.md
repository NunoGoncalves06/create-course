# Sebenta

A study platform with step-by-step lessons, diagrams and quizzes. *Sebenta* is what Portuguese students call their shared lecture notes.

**Open:** `npm start` (installs what is missing and opens the browser). Needs Node 22.12 or later.

**Courses:** each folder in `courses/` is a course, made only of JSON files. To create or change courses, ask Claude with the `create-course` skill. `npm run validate` says what is wrong with a course.

**Language:** the interface is in English or Portuguese. It follows the browser, and you can change it in the top bar. Courses stay in the language they were written in.

**Screen:** made for computers, from 960 px wide. A phone shows the same page, scaled down.

**Progress:** saved in this browser, with no account. In *Courses* you can export it to a file and import it on another device. Importing merges both: the best score of each quiz is kept.

**Interactions:** continuous directional flow animations and communication pulses on diagram links; Pause/Space and Repeat/R keyboard shortcuts; respects `prefers-reduced-motion`.

**Publish to Vercel:** put this folder in a repository and import it at vercel.com/new, or run `npx vercel` in here. Vercel recognises Vite by itself: there is nothing to configure. The site is public to anyone with the address.

**Test:** `npm test` builds the app and walks through everything in a real Chrome. `npm run screenshots` saves an image of every step to `screenshots/`.
