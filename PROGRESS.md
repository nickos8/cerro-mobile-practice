# Progress

Last updated: 2026-12-28

## Where we are

**Phase: design (brainstorming), about 90% done. No app code yet. Nothing installed or scaffolded yet.**

| Step | Status |
|---|---|
| 1. Study the Cerro web system (`cerro_docs` repo) | Done |
| 2. Read the Cerro Mobile prototype (PDF + design canvas) | Done |
| 3. Pick the stack (Expo, JavaScript) | Done |
| 4. Pick fake API approach | Done: B, Express server in `mock-server/` |
| 5. Write the design doc | Draft done: `docs/superpowers/specs/2026-12-26-cerro-mobile-practice-design.md` |
| 6. Reviewer check of the design | Done; 3 gaps fixed (request bodies invented, delivery = `POST /api/delivery-run`, trip/vehicle-check rules). Second read on Dec 28 fixed 3 more: server data survives a restart, start-trip call, HWB timeline call |
| 7. Developer answers 2 open questions | **Waiting** (see below) |
| 8. Developer approves the design doc | Not started |
| 9. Day-by-day plan to the demo (superpowers `writing-plans`) | Not started |
| 10. Build | Not started |

## Open questions for the developer (ask these first)

1. **Tests:** may the AI write the test files itself (tests only: fake server endpoints and the offline queue, run with `npm test`), while the developer still types all app code? Yes or no.
2. **Cut order** if time runs short. Proposed, cut first to last:
   1. Location on proof of delivery
   2. Odometer photo
   3. Barcode scanning (keep the "type the TN/HWB" box)
   4. Sync logs detail

   Never cut: signature, status timeline, offline queue. Checkpoint around **Jan 4, 2027**.

## Next steps

1. Get answers to the 2 questions above; add them to the design doc.
2. Developer reads and approves the design doc. Point out the AI's own calls in it: invented request bodies, automatic key release, critical defect puts the vehicle on hold, trip fields, offline queue in scope, server data saved to a file so it survives the restart in the demo, Warehouse stretch goal, reset-demo button.
3. Write the plan (steps of about 2 hours each) into `docs/superpowers/plans/`.
4. Build, step by step, with code shown in chat.

## Side tasks (not blocking)

- In `cerro_docs`: rewrite `07-mobile-map.md` and `09-shared-api.md` to match the newer mobile canvas. Changes to `README.md`, `99-questions.md` and the new `09-shared-api.md` are not committed yet.
