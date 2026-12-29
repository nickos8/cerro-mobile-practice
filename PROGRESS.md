# Progress

Last updated: 2026-12-29

## Where we are

**Phase: the whole Driver role is built.** Modules 1 to 10 and 12 to 15 of the roadmap are done. Only module 11 (rehearsal, `IDEAS.md`, `README.md`) is left before the demo.

## Pick up here

**The Driver role works from start to end (Dec 29).** Checked on the emulator: sign-in, sign-up and forgot password; preparing offline data; vehicle check before and after the trip; trips; pickup and delivery, both success and failure; QR labels; signed HWB with share and print; history; offline updates and Sync logs; incident report; notifications; dark mode; reset. `npm test`: 68 pass. `expo-doctor`: 21 of 21.

Not checked: scanning a real barcode with the camera (typing the code works), a successful password change in the app (its error messages were checked), and anything on a real phone.

- **Data:** the developer decided on Dec 29 to reuse all data in `docs/prototype`, the cleaned copy, including its accounts.
- Accounts, all with password `demo1234`: `alex.sample@example.com` (driver, dispatcher, warehouse), `chris@example.com` (customer), `morgan@example.com` (management)
- The role sheet opens only roles the account has. Others say "Not your role".
- Differences from the prototype: dates inside trip, manifest and TN numbers follow today's date, and the second pickup manifest's area is Lapuz, to match its addresses.
- At the developer's request, the AI typed this code. The developer should read through it before the demo, starting with `src/offline/queue.js`.
- On the morning of the demo, use Settings, Reset demo data. The dates are built from that day.
- Photos are black on the emulator. Expo's camera does that on purpose there; a real phone takes real photos.
- The emulator's time zone is set to Asia/Manila.
- A real phone can't reach the fake server yet, because the server only listens on this laptop.
- Different from the plan: signatures are drawn with `react-native-svg`, not `react-native-signature-canvas`. Added: `lucide-react-native`, `qrcode-generator`, `expo-print`, `expo-sharing`, `expo-file-system`, `expo-audio`, `expo-asset`, `react-native-gesture-handler` and `expo-haptics`.
- Motion (Dec 29): the slider runs on Reanimated, stays at the end when confirmed and vibrates; the shared `Button` shrinks 3% when pressed. Judge how smooth it feels on a real phone, not on the emulator.
- Worst-case data (Dec 29): open `http://localhost:3000/mock` on the laptop to switch the trip screens to long, missing, empty or 1,000-row data. It never changes the real demo data. Nine problems it showed are fixed. Left for later: only draw the rows on screen when a manifest is very long, and ask how long names and addresses can be.

To run it, use two Windows PowerShell windows in the project folder:

1. `node mock-server/server.js`
2. `npx expo start --android`

**Where things run:** the AI may run inside WSL, working in `/mnt/c/dev/cerro-mobile-practice`. Git runs from WSL. Node, npm, Expo and the emulator always run on Windows, never with the Linux versions.

Next, in this order:

1. The developer reads the code and tries the app.
2. **Task 15:** `IDEAS.md` in the developer's own words, `README.md`, and two rehearsals.
3. **Phase 3, Dispatcher**, after the demo.

At the end of each session: tick the plan's checkboxes, tick finished modules in `ROADMAP.md`, update this section, and commit.

**Branch:** `claude/project-thread-m5yvr5` (pull request 1, not merged). `main` has only the first draft of the docs, so stay on this branch until the pull request is merged.

**Who does what**

| | Who |
|---|---|
| App and server code | The AI typed the Driver role, at the developer's request (Dec 29) |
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
| 10. Build | Driver role done (Tasks 1 to 14, plus phase 2). Task 15 is next |

## Answered questions (Dec 28)

1. **Tests:** yes, the AI writes the test files (fake server endpoints and offline queue only); the developer types all app code. Changed on Dec 29: the AI typed the Driver role.
2. **Cut order:** the proposed order, with a checkpoint on Jan 4, 2027. See section 6 of the design doc.

## Notes

The design and plan follow the developer's prototype since Dec 28. **Scope: the full prototype, all five roles** (developer's decision, Dec 28), Driver first. Section 8 of the design lists where the prototype is unclear and what we build instead, including gaps between the roles (checked Dec 29).

The check of the real Cerro web is on hold, so request bodies and trip fields are still guesses. They are marked `GUESS` in the plan.

## Side tasks (not blocking)

- In `cerro_docs`: rewrite `07-mobile-map.md` and `09-shared-api.md` to match the newer mobile canvas. Changes to `README.md`, `99-questions.md` and the new `09-shared-api.md` are not committed yet.
