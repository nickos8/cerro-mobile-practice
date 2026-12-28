# Progress

Last updated: 2026-12-28

## Where we are

**Phase: design and plan both drafted, waiting for the developer's review. No app code yet. Nothing installed or scaffolded yet.**

| Step | Status |
|---|---|
| 1. Study the Cerro web system (`cerro_docs` repo) | Done |
| 2. Read the Cerro Mobile prototype (PDF + design canvas) | Done |
| 3. Pick the stack (Expo, JavaScript) | Done |
| 4. Pick fake API approach | Done: B, Express server in `mock-server/` |
| 5. Write the design doc | Draft done: `docs/superpowers/specs/2026-12-26-cerro-mobile-practice-design.md` |
| 6. Reviewer check of the design | Done; 3 gaps fixed (request bodies invented, delivery = `POST /api/delivery-run`, trip/vehicle-check rules). Second read on Dec 28 fixed 3 more: server data survives a restart, start-trip call, HWB timeline call |
| 7. Developer answers 2 open questions | Done (see below) |
| 8. Developer approves the design doc | **Waiting** |
| 9. Day-by-day plan to the demo (superpowers `writing-plans`) | Draft done: `docs/superpowers/plans/2026-12-28-cerro-mobile-practice.md`; **waiting** for review together with the design |
| 10. Build | Not started |

## Answered questions (Dec 28)

1. **Tests:** yes, the AI writes the test files (fake server endpoints and offline queue only); the developer types all app code.
2. **Cut order:** the proposed order, with a checkpoint on Jan 4, 2027. See section 5 of the design doc.

## Next steps

1. Developer reads and approves the design doc and the plan together. Point out the AI's own calls in it: invented request bodies, automatic key release, critical defect puts the vehicle on hold, trip fields, offline queue in scope, server data saved to a file so it survives the restart in the demo, Warehouse stretch goal, reset-demo button.
2. Build from Task 1 of the plan, with code shown in chat. Tick the plan's checkboxes as you go.

The design and plan follow the developer's prototype (Driver role) since Dec 28. Section 7 of the design lists where the prototype is unclear and what we build instead.

The check of the real Cerro web is on hold, so request bodies and trip fields are still guesses. They are marked `GUESS` in the plan.

## Side tasks (not blocking)

- In `cerro_docs`: rewrite `07-mobile-map.md` and `09-shared-api.md` to match the newer mobile canvas. Changes to `README.md`, `99-questions.md` and the new `09-shared-api.md` are not committed yet.
