# Progress

Last updated: 2026-12-29

## Where we are

**Phase: building. Task 1 of the plan (set up the app and server) started on Dec 28.**

## Pick up here

**Next: get "Hello Cerro" on the emulator, with `docs/SETUP.md`.** The steps were given to the developer on Dec 28, and no result has come back yet. No app or server code has been pushed. First check that the folder is `/mnt/c/dev/cerro-mobile-practice` (`C:\dev\cerro-mobile-practice` on Windows). Claude Code and git run in WSL; npm, npx, node and Expo run only in Windows PowerShell (step 0 of that file). Then check which files already exist on the laptop and continue from the first step that isn't done.

After that, in this order:

1. **Fake server with login:** Steps 6 to 9 of Task 1 in the plan. The AI writes `mock-server/tests/auth.test.js`, then shows the server code in chat for the developer to type.
2. **Task 2 onward**, one task per session. The calendar is at the top of the plan. Checkpoint: Task 7 should be done on Jan 4.

At the end of each session: tick the plan's checkboxes, tick finished modules in `ROADMAP.md`, update this section, and commit.

**Branch:** `claude/project-thread-m5yvr5` (pull request 1, not merged). `main` has only the first draft of the docs, so stay on this branch until the pull request is merged.

**Who does what**

| | Who |
|---|---|
| App and server code | The developer types it. The AI shows it in chat, one file at a time, and explains it |
| Test files (fake server, offline queue) | The AI writes them |
| Docs | The AI writes them |
| Emulator checks | The developer |

**How the developer likes to work:** short answers and little planning talk. Follow the prototype, choose a sensible default and say so. Ask only when truly stuck.

## Which file has what

| File | What's in it |
|---|---|
| `docs/SETUP.md` | Setup commands and first code |
| `docs/superpowers/plans/2026-12-28-cerro-mobile-practice.md` | Day-by-day plan to the demo, API fields, tests |
| `docs/superpowers/specs/2026-12-26-cerro-mobile-practice-design.md` | The design. Section 8 has what we build where the prototype is unclear or incomplete |
| `ROADMAP.md` | All 31 modules for the five roles |
| `docs/STRUCTURE.md` | Every folder and file |
| `docs/prototype/` | The prototype to follow, as PDF and HTML |

## Done so far

| Step | Status |
|---|---|
| 1. Study the Cerro web system (`cerro_docs` repo) | Done |
| 2. Read the Cerro Mobile prototype (PDF + design canvas) | Done |
| 3. Pick the stack (Expo, JavaScript) | Done |
| 4. Pick fake API approach | Done: B, Express server in `mock-server/` |
| 5. Write the design doc | Draft done: `docs/superpowers/specs/2026-12-26-cerro-mobile-practice-design.md` |
| 6. Reviewer check of the design | Done; 3 gaps fixed (request bodies invented, delivery = `POST /api/delivery-run`, trip/vehicle-check rules). Second read on Dec 28 fixed 3 more: server data survives a restart, start-trip call, HWB timeline call |
| 7. Developer answers 2 open questions | Done (see below) |
| 8. Developer approves the design doc | Developer asked to stop planning and follow the prototype (Dec 28) |
| 9. Day-by-day plan to the demo (superpowers `writing-plans`) | Draft done: `docs/superpowers/plans/2026-12-28-cerro-mobile-practice.md` |
| 10. Build | Task 1 started, "Hello Cerro" not confirmed yet |

## Answered questions (Dec 28)

1. **Tests:** yes, the AI writes the test files (fake server endpoints and offline queue only); the developer types all app code.
2. **Cut order:** the proposed order, with a checkpoint on Jan 4, 2027. See section 6 of the design doc.

## Notes

The design and plan follow the developer's prototype since Dec 28. **Scope: the full prototype, all five roles** (developer's decision, Dec 28), Driver first. Section 8 of the design lists where the prototype is unclear and what we build instead, including gaps between the roles (checked Dec 29).

The check of the real Cerro web is on hold, so request bodies and trip fields are still guesses. They are marked `GUESS` in the plan.

## Side tasks (not blocking)

- In `cerro_docs`: rewrite `07-mobile-map.md` and `09-shared-api.md` to match the newer mobile canvas. Changes to `README.md`, `99-questions.md` and the new `09-shared-api.md` are not committed yet.
