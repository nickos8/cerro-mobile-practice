# Progress

Last updated: 2026-12-29

## Where we are

**Phase: building. Task 1 of the plan (set up the app and server) started on Dec 28.**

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
| 10. Build | Task 1 in progress |

## Answered questions (Dec 28)

1. **Tests:** yes, the AI writes the test files (fake server endpoints and offline queue only); the developer types all app code.
2. **Cut order:** the proposed order, with a checkpoint on Jan 4, 2027. See section 6 of the design doc.

## Next steps

See `ROADMAP.md` for the modules in build order. Tick each one there when it is done.

1. Build from Task 1 of the plan, with code shown in chat. Tick the plan's checkboxes as you go.

The design and plan follow the developer's prototype since Dec 28. **Scope: the full prototype, all five roles** (developer's decision, Dec 28), Driver first. Section 8 of the design lists where the prototype is unclear and what we build instead, including gaps between the roles (checked Dec 29).

The check of the real Cerro web is on hold, so request bodies and trip fields are still guesses. They are marked `GUESS` in the plan.

## Side tasks (not blocking)

- In `cerro_docs`: rewrite `07-mobile-map.md` and `09-shared-api.md` to match the newer mobile canvas. Changes to `README.md`, `99-questions.md` and the new `09-shared-api.md` are not committed yet.
