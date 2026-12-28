# Cerro Mobile practice app: day-by-day plan

> **For AI assistants:** follow `AGENTS.md` first. The developer types all app and server code from code shown in chat. The AI writes only the test files. Do not hand tasks to subagents. Tick each `- [ ]` when done.

**Goal:** a driver's full day, end to end, on made-up data, ready to demo in the week of Jan 11, 2027.

**Architecture:** an Expo app talks over HTTP to a small Express server in `mock-server/`. All API calls live in `src/api/`. Every driver update goes through one function, `submitUpdate`, so the offline queue plugs in at one place later.

**Tech stack:** Expo SDK 57, JavaScript, Expo Router, NativeWind 4.2.7, Axios, TanStack Query, Zustand, React Hook Form, Zod, expo-sqlite, Express.

**Spec:** `docs/superpowers/specs/2026-12-26-cerro-mobile-practice-design.md`

## Calendar

One session is about 2 hours. Total: 14 sessions, about 28 hours.

| Day | Task | At the end you can show |
|---|---|---|
| Tue Dec 29 | 1. Set up app and server | "Hello" on the emulator, login works on the server |
| Wed Dec 30 | 2. Made-up data, saved to a file | Trips from the server, data survives a restart |
| Dec 31, Jan 1 | Rest | |
| Sat Jan 2 | 3. Vehicle check and trip actions (server) | Tests green |
| Sat Jan 2 | 4. Pickup and delivery (server) | **Fake server finished** |
| Sun Jan 3 | 5. Sign in and role | Sign in on the emulator |
| Sun Jan 3 | 6. Home and vehicle check | The lock opens after the check |
| Mon Jan 4 | 7. Trips. **Checkpoint** | Acknowledge and start a trip |
| Tue Jan 5 | 8. Pickup manifest | Accept and fail a TN |
| Wed Jan 6 | 9a. Delivery form | Deliver with name, photo and signature |
| Thu Jan 7 | 9b. Failed delivery and timeline | **Goals 1 and 2 done** |
| Fri Jan 8 | 10. Offline queue logic | Tests green |
| Sat Jan 9 | 11. Queue in the app, basic Sync logs | **Goal 4 done** |
| Sun Jan 10 | 12. Extras, in order | As many as fit |
| Mon Jan 11 | 13. Rehearse, `IDEAS.md` | Demo ready |

**Checkpoint, Jan 4:** if Task 7 isn't done that day, you are behind. Task 12 holds everything on the cut list, with the first thing to cut built last, so cutting means stopping Task 12 early (or skipping it). Its session becomes catch-up time.

**Warehouse stretch goal:** only if Task 11 is done by Jan 8, so it is unlikely. It has no task here.

## Global constraints

- All data is invented. No real client, consignee, staff name, phone or address.
- The app calls only the fake server: `http://10.0.2.2:3000` from the emulator.
- Run Expo and the server in **Windows PowerShell**, not WSL.
- Node 22.13 or newer on the 22 line, or 24.3 or newer on the 24 line. Check with `node -v`.
- Every scan step also has a box to type the TN or HWB.
- Anything we invented because we haven't seen the real system gets a `// GUESS:` comment in code. Searching for `GUESS` then lists everything to fix when the real answer arrives.
- Commit at the end of every task.

## Review focus

Things likely to go wrong in real use that the spec doesn't spell out. Each has a test in the task named.

1. The driver taps Accept twice: only one update is saved (Task 10).
2. The server saved the update but its answer got lost: the retry gets "Already inputted", not a second record (Tasks 4 and 10).
3. The app is closed while updates are waiting: they are still there when it opens (Tasks 10 and 11).
4. One update is rejected as invalid: the ones behind it are still sent (Task 10).
5. The server restarts in the middle of the demo: login and accepted pickups are still there (Task 2).

## Files

```
app/_layout.js                 providers; sends signed-out users to sign-in
app/sign-in.js, app/role.js
app/index.js                   driver home
app/vehicle-check.js
app/trips/index.js, app/trips/[id].js
app/pickup/[id].js             one pickup manifest (PM)
app/delivery/[id].js           one delivery manifest (DM)
app/deliver/[hwbId].js         delivered / failed form
app/timeline/[type]/[id].js    type is "trn" or "hwb"
app/sync-logs.js, app/settings.js
src/api/client.js              Axios, base URL, token
src/api/auth.js, trips.js, pickup.js, delivery.js, timeline.js
src/api/submitUpdate.js        the one door for every driver update
src/store/session.js           Zustand: token, user, role
src/offline/queue.js           queue rules, no React and no imports
src/offline/sqliteStorage.js   saves the queue on the phone
src/offline/index.js           joins queue, storage and API; retry timer
src/constants/statuses.js, reasons.js, blowbagets.js
src/components/                Button, Card, StatusBadge, CodeInput, PhotoField
mock-server/server.js          starts on port 3000
mock-server/src/app.js, store.js
mock-server/src/routes/        auth, trips, vehicleChecks, pickup, delivery, timeline, mock
mock-server/seed/seed.js       made-up data
mock-server/tests/             written by the AI
tests/offline/                 written by the AI
```

## The API in detail

Everything here except the paths marked "web" in the spec is a **GUESS**. Every call except login needs `Authorization: Bearer <token>`; without a valid one the answer is `401`.

| Call | Body | Success (200) |
|---|---|---|
| `POST /api/login` | `{ email, password }` | `{ token, user }` |
| `GET /api/user` | | `user`: `{ id, name, email, roles: ['driver'] }` |
| `GET /api/mobile/trips` | | `{ vehicle: { plate, status }, trips }` |
| `POST /api/mobile/vehicle-checks` | `{ plate, type: 'pre_trip', odometer_km, odometer_photo, items, tapped_at }` | `{ vehicle }` |
| `POST /api/mobile/trips/:id/acknowledge` | `{ tapped_at }` | `trip` |
| `POST /api/mobile/trips/:id/start` | `{ tapped_at }` | `trip` |
| `POST /api/pickup-updater/accept` | `{ booking_trn_id, actual_datetime, remarks, tapped_at }` | `trn` |
| `POST /api/pickup-updater/failed` | `{ booking_trn_id, reason, remarks, tapped_at }` | `trn` |
| `POST /api/delivery-run` | `{ delivery_manifest_id, results: [result], tapped_at }` | `{ hwbs }` |
| `GET /api/booking-trns/:id` | | `trn` with `history` |
| `GET /api/mobile/hwbs/:id` | | `hwb` with `history` |
| `POST /api/mock/reset` | | `{ ok: true }` |

Shapes:

- `vehicle.status`: `check_needed`, `released` or `on_hold`. "Today" is the laptop's local date.
- `items`: 10 of `{ name, result: 'ok' | 'defect', critical: boolean, note }`
- `trip`: `{ id, trip_no, route_name, date, start_time, driver, helper, plate, status, stops, pickup_manifests, delivery_manifests }`
- `stops`: `{ seq, type: 'pickup' | 'delivery', place, manifest_id }`
- `pickup_manifest`: `{ id, pm_no, client, address, trns }`
- `delivery_manifest`: `{ id, dm_no, hwbs }`
- `trn`: `{ id, trn_no, booking_no, client, packages, status, history }`
- `hwb`: `{ id, hwb_no, consignee, address, packages, status, history }`
- `history`: `{ status, at, by, source: 'web' | 'mobile', remarks }`, oldest first. For mobile updates `at` is `tapped_at`.
- `result`: `{ hwb_id, result: 'delivered' | 'failed', received_by, photo, signature, location, reason, remarks }`. Photos and signatures are base64 text. `location` is `{ lat, lng }` or `null`.

Error answers are `{ message }`:

| Code | Meaning | What the queue does |
|---|---|---|
| 401 | Not signed in | Keep waiting |
| 403 | Not allowed yet (vehicle not released, trip not started) | Mark failed |
| 404 | Record not found | Mark failed |
| 409 | **Only** for "Already inputted" | Mark already inputted |
| 422 | Something is missing or wrong in the body | Mark failed |

## How each task runs

1. For server and queue tasks, the AI writes the test file and you run it. It should fail, because the code isn't there yet.
2. The AI shows the code in chat, one file at a time, and explains it. You type it.
3. You run the tests, or follow the emulator check.
4. You commit.

---

### Task 1: Set up the app and server (2 h)

**Files:** Expo files, `babel.config.js`, `metro.config.js`, `tailwind.config.js`, `global.css`, `app/_layout.js`, `app/index.js`, `mock-server/package.json`, `mock-server/server.js`, `mock-server/src/app.js`, `mock-server/src/routes/auth.js`. Test: `mock-server/tests/auth.test.js`

**Produces:** `createApp({ dataFile }) -> Express app` (a named export of `mock-server/src/app.js`)

- [ ] **Step 1:** In the folder *above* the repo, run `npx create-expo-app@latest cerro-temp --template blank@sdk-57 --no-install`. Copy only `app.json`, `package.json`, `.gitignore` and `assets/` into the repo, then delete `cerro-temp`. Don't copy any other file, because an `AGENTS.md` or `CLAUDE.md` from the template would replace ours.
- [ ] **Step 2:** In `package.json` set `"name": "cerro-mobile-practice"` and `"main": "expo-router/entry"`. In `app.json` set the name and slug to match and add `"scheme": "cerropractice"`. Add `mock-server/data.json` to `.gitignore`.
- [ ] **Step 3:** Install, in this order. `react-dom` is needed even though we don't use the web: without it, the third command fails with a version conflict.

```powershell
npm install
npx expo install expo-router react-dom react-native-safe-area-context react-native-screens expo-linking expo-constants expo-status-bar expo-sqlite expo-secure-store expo-camera expo-location react-native-webview react-native-reanimated react-native-worklets
npm install nativewind@4.2.7 axios @tanstack/react-query zustand zod react-hook-form @hookform/resolvers react-native-signature-canvas
npm install -D tailwindcss@^3.4.17 babel-preset-expo@~57.0.0
```

- [ ] **Step 4:** Add the NativeWind config files: `babel-preset-expo` with `jsxImportSource: 'nativewind'` plus `nativewind/babel`; `withNativeWind(getDefaultConfig(__dirname), { input: './global.css' })`; Tailwind `content` of `./app/**/*.js` and `./src/**/*.js`, with a `brand` teal colour.
- [ ] **Step 5:** Type `app/_layout.js` (imports `../global.css`, shows a `Stack`) and an `app/index.js` with one teal "Hello". Run `npx expo start --android`. Expected: teal text on the emulator. If Expo Go reports a different SDK, install its SDK 57 build from expo.dev/go.
- [ ] **Step 6:** Create `mock-server/package.json` with `"type": "module"`, then run `npm install express` and `npm install -D supertest` inside `mock-server/`. Add this script to the root `package.json`: `"test": "node --test \"mock-server/tests/*.test.js\" \"tests/offline/*.test.js\""`.
- [ ] **Step 7 (AI):** Write `auth.test.js`:
  - correct login gives 200, a `token`, and `user.roles` equal to `['driver']`
  - wrong password gives 401 and `message` "Wrong email or password"
  - `GET /api/user` gives 401 without a token, and the user with one
- [ ] **Step 8:** Type the server. The demo account is `driver@example.com` / `demo1234`. Allow bodies up to `10mb`, because photos travel as text. Run `npm test`. Expected: all pass.
- [ ] **Step 9:** Commit: `set up app and fake server with login`.

If setup eats the whole session, move Steps 6 to 8 to Dec 30. Setup is the least predictable part of the plan.

### Task 2: Made-up data, saved to a file (2 h)

**Files:** `mock-server/seed/seed.js`, `mock-server/src/store.js`, routes `trips.js` (GET only), `timeline.js`, `mock.js`, `src/constants/statuses.js`. Test: `mock-server/tests/data.test.js`

**Produces:**
- `buildSeed(today: 'YYYY-MM-DD') -> data`
- `createStore({ dataFile }) -> { data, save(), reset() }`. `reset()` keeps `data.tokens`.

**Seed data:** 5 bookings, 12 TNs and 6 HWBs. Clients are names like "Sample Trading"; consignees are names like "Demo Store".
- Trip 1, today, `for_acknowledgement`: one PM with 4 TNs (3 at "For pickup first attempt", 1 at "For pickup second attempt" with an earlier "Failed" in its history) and one DM with 3 HWBs at "Received at Destination".
- Trip 2, tomorrow, `for_acknowledgement`: one PM with 3 TNs, one DM with 2 HWBs.
- The rest are at in-between statuses, for the timeline.
- Every HWB has its full office history, from "Initiated" to its current status, with "HWB created" as a remark.

- [ ] **Step 1 (AI):** Write `data.test.js`:
  - trips returns 2 trips, and `vehicle.status` is `check_needed`
  - every status in the seed is one of the 14 names in the spec
  - an HWB's history starts with "Initiated" and its last entry equals its current status
  - an unknown TN gives 404
  - **restart:** a second `createApp` on the same `dataFile` accepts the first one's token
  - a damaged `data.json` loads the seed instead of crashing
  - reset puts the seed back and the token still works
- [ ] **Step 2:** Run `npm test`. Expected: the new tests fail.
- [ ] **Step 3:** Type the seed, store and routes. `save()` writes a temporary file and then renames it, so stopping the server halfway can't damage the data.
- [ ] **Step 4:** Run `npm test`. Expected: all pass.
- [ ] **Step 5:** Commit: `add made-up data and timelines`.

The dates in the data are built from today's date, so **reset the demo data on the morning of the demo**.

### Task 3: Vehicle check and trip actions, server (2 h)

**Files:** routes `vehicleChecks.js`, `trips.js`. Test: `mock-server/tests/trips.test.js`

- [ ] **Step 1 (AI):** Write `trips.test.js`:
  - all 10 items OK gives `released`
  - a non-critical defect gives `released`; a critical defect gives `on_hold`
  - fewer than 10 items, or an odometer that isn't a number above 0, gives 422
  - a second check on the same day gives 409
  - acknowledge or start before the vehicle is released gives 403
  - acknowledge moves the trip to `ready`; a second time gives 409
  - start before acknowledge gives 422
  - start moves the trip to `in_progress` and its HWBs to "Delivery attempt" (GUESS); a second time gives 409
- [ ] **Step 2:** Run `npm test`, and see the new tests fail.
- [ ] **Step 3:** Type the routes. Each one calls `store.save()` before answering.
- [ ] **Step 4:** Run `npm test`. Expected: all pass.
- [ ] **Step 5:** Commit: `add vehicle check and trip actions`.

### Task 4: Pickup and delivery, server (2 h)

**Files:** routes `pickup.js`, `delivery.js`. Test: `mock-server/tests/updates.test.js`

- [ ] **Step 1 (AI):** Write `updates.test.js`:
  - accept sets "Accepted by courier", from a first or a second attempt
  - fail sets "Failed"; a missing reason gives 422
  - the new history entry has `at` equal to `tapped_at` and `source` equal to `mobile`
  - accepting or failing a TN that already has a result gives 409, `message` "Already inputted", and history doesn't grow
  - `actual_datetime` later than `tapped_at` gives 422
  - any update on a trip that isn't `in_progress` gives 403, unless the record already has a result (then 409)
  - delivered sets "Delivery Successful"; a missing `received_by`, `photo` or `signature` gives 422
  - failed delivery sets "Failed Delivery"; a missing reason gives 422, a missing photo is fine
  - two results in one call, one of them invalid: 422 and neither is saved
  - the trip becomes `completed` when every TN and HWB in it has a result
- [ ] **Step 2:** Run `npm test`, and see the new tests fail.
- [ ] **Step 3:** Type the routes. Check for an existing result first, then the trip, then the body.
- [ ] **Step 4:** Run `npm test`. Expected: all pass. The fake server is finished.
- [ ] **Step 5:** Commit: `add pickup and delivery updates`.

### Task 5: Sign in and pick a role (2 h)

**Files:** `src/api/client.js`, `src/api/auth.js`, `src/store/session.js`, `app/_layout.js`, `app/sign-in.js`, `app/role.js`, `src/components/Button.js`

**Produces:**
- `api`: the Axios instance, `baseURL` `http://10.0.2.2:3000`, timeout 5 seconds, adds the token
- `useSession()`: `{ token, user, role, ready, signIn(email, password), pickRole(role), restore(), signOut() }`. The token is kept in `expo-secure-store`.

- [ ] **Step 1:** Type the API client and the session store. A `401` from any call except login signs the user out.
- [ ] **Step 2:** Type the sign-in form with React Hook Form and Zod: the email must look like an email, the password can't be empty.
- [ ] **Step 3:** Type the role screen. Driver works; Warehouse, Dispatcher, Customer and Management say "Coming soon".
- [ ] **Step 4:** Check on the emulator: a wrong password shows the server's message; with the server stopped, the message is "Can't reach the server"; after signing in, closing and reopening the app keeps you signed in.
- [ ] **Step 5:** Commit: `add sign in and role`.

### Task 6: Home and vehicle check (2 h)

**Files:** `src/api/trips.js`, `src/api/submitUpdate.js`, `src/constants/blowbagets.js`, `src/components/Card.js`, `app/index.js`, `app/vehicle-check.js`

**Produces:**
- `useTrips()`: TanStack Query result with `data: { vehicle, trips }`, query key `['trips']`
- `submitUpdate({ kind, key, path, body }) -> Promise<{ state, note }>`. `state` is `sent`, `waiting`, `already_inputted` or `failed`. For now it posts straight to the server, with `tapped_at` added to the body, and never returns `waiting`. Task 11 changes only the inside.
- `kind` is one of `vehicle_check`, `acknowledge`, `start`, `pickup_accept`, `pickup_failed`, `delivery`
- `key` names the record: `vehicle:<date>`, `ack:<tripId>`, `start:<tripId>`, `trn:<id>`, `hwb:<id>`

- [ ] **Step 1:** Type `useTrips` and `submitUpdate`.
- [ ] **Step 2:** Type the home screen: plate and vehicle status, a "Vehicle check" button, and "My trips", which stays locked unless the status is `released`. `on_hold` shows "Vehicle on hold: critical defect. Contact your dispatcher."
- [ ] **Step 3:** Type the check: odometer number, then the 10 items, each OK or Defect. Defect opens a note and a "Critical" switch. Items start unanswered, and Submit stays off until all 10 are answered.
- [ ] **Step 4:** Check on the emulator: all OK unlocks My trips; after a reset (`curl.exe -X POST http://localhost:3000/api/mock/reset -H "Authorization: Bearer <token>"`), a critical defect keeps it locked.
- [ ] **Step 5:** Commit: `add home and vehicle check`.

### Task 7: Trips, and checkpoint (2 h)

**Files:** `app/trips/index.js`, `app/trips/[id].js`, `src/components/StatusBadge.js`

- [ ] **Step 1:** Type the trip list: trip number, route, date, start time, status badge. Pull down to refresh.
- [ ] **Step 2:** Type the trip screen: details, stops in order, and its PMs and DMs with a count such as "2 of 4 done". It shows one button: Acknowledge, then Start, then none.
- [ ] **Step 3:** Check on the emulator: acknowledge and start trip 1; the badge changes each time.
- [ ] **Step 4:** Commit: `add trips`.
- [ ] **Step 5: Checkpoint.** Compare with the calendar, decide whether Task 12 stays, and write the decision in `PROGRESS.md`.

### Task 8: Pickup manifest (2 h)

**Files:** `app/pickup/[id].js`, `src/api/pickup.js`, `src/constants/reasons.js`, `src/components/CodeInput.js`

**Produces:**
- `acceptPickup({ trnId, actualDatetime, remarks })` and `failPickup({ trnId, reason, remarks })`; both call `submitUpdate`
- `<CodeInput onCode={(text) => void} />`: a text box, trimmed and upper-cased. Task 12 adds the camera inside it.
- `PICKUP_REASONS` (GUESS): Client not ready, Closed, Wrong address, No cargo, Vehicle problem
- `DELIVERY_REASONS` (GUESS): Consignee not around, Refused, Wrong address, Closed, Damaged cargo

- [ ] **Step 1:** Type the TN list. Typing a TN opens that TN; one that isn't on this PM shows "Not on this manifest".
- [ ] **Step 2:** Type the Accept form (actual time, starting at now; remarks) and the Fail form (reason, remarks).
- [ ] **Step 3:** Refresh trips after each update. TNs with a result lose their buttons.
- [ ] **Step 4:** Check on the emulator: accept two, fail one, and see "3 of 4 done" on the trip.
- [ ] **Step 5:** Commit: `add pickup manifest`.

### Task 9a: Delivery form (2 h)

**Files:** `app/delivery/[id].js`, `app/deliver/[hwbId].js`, `src/api/delivery.js`, `src/components/PhotoField.js`

**Produces:**
- `recordDelivery({ dmId, result }) -> submitUpdate(...)`: one HWB per call
- `<PhotoField value onChange />`: opens the camera, gives base64 text, taken at quality `0.3` to keep it small

- [ ] **Step 1:** Type the HWB list, with `CodeInput` as in Task 8.
- [ ] **Step 2:** Type the Delivered form: received by, photo, signature. Submit stays off until all three are filled. Turn off page scrolling while the finger is on the signature box.
- [ ] **Step 3:** Check on the emulator: deliver one HWB. Then refuse camera permission and see a message with a button to ask again, not a blank screen.
- [ ] **Step 4:** Commit: `add delivery with photo and signature`.

### Task 9b: Failed delivery and timeline (2 h)

**Files:** `app/deliver/[hwbId].js`, `app/timeline/[type]/[id].js`, `src/api/timeline.js`

- [ ] **Step 1:** Add the Failed form: reason (required), remarks, photo (optional).
- [ ] **Step 2:** Type the timeline: newest at the top; each entry shows status, time, who, and a "Web" or "Mobile" tag. Open it by tapping a TN or HWB in any list.
- [ ] **Step 3:** Check on the emulator: finish every TN and HWB in trip 1 and see it become `completed`. Open an HWB and see the office steps and your own.
- [ ] **Step 4:** Commit: `add failed delivery and timeline`. Goals 1 and 2 are done.

### Task 10: Offline queue logic (2 h)

**Files:** `src/offline/queue.js`. Test: `tests/offline/queue.test.js`

**Produces:** `createQueue({ storage, send, now, makeId, onChange })` with:
- `add({ kind, key, path, body }) -> Promise<item>`
- `flush() -> Promise<void>`
- `list() -> Promise<item[]>`, oldest first
- `clear() -> Promise<void>`

`item` is `{ id, kind, key, path, body, tapped_at, state, note, sent_at }`. `storage` has async `insert(item)`, `update(id, changes)`, `all()` and `clear()`. `send({ path, body })` throws an error with `.status` when the server answered, and without it when the server couldn't be reached.

The file has no imports, so the tests run in plain Node with a pretend storage and server.

- [ ] **Step 1 (AI):** Write `queue.test.js`:
  - `add` saves the item as `waiting`, with `tapped_at` from `now()`, also inside `body`
  - a successful flush marks it `sent`; `tapped_at` doesn't change
  - server unreachable: the item stays `waiting`, and the flush stops there, so the order is kept
  - 401 and 500 also stay `waiting`
  - 409 becomes `already_inputted` with the note "Already inputted", and is never sent again
  - 422 becomes `failed` with the server's message, and the next item is still sent
  - two `add` calls with the same `key`, even at the same moment, while the first is waiting: one item
  - two `flush` calls at the same moment: each item is sent once
  - an item added during a flush is sent too
  - a new queue on the same storage still has the waiting items
- [ ] **Step 2:** Run `npm test`, and see the new tests fail.
- [ ] **Step 3:** Type `queue.js`. Read it slowly: this is the part your senior is most likely to ask about.
- [ ] **Step 4:** Run `npm test`. Expected: all pass.
- [ ] **Step 5:** Commit: `add offline queue`.

### Task 11: Queue in the app, Sync logs, Settings (2 h)

**Files:** `src/offline/sqliteStorage.js`, `src/offline/index.js`, `src/api/submitUpdate.js`, `app/sync-logs.js`, `app/settings.js`, `app/_layout.js`

**Produces:**
- `createSqliteStorage() -> storage`
- `queue`: the app's one queue
- `useQueue()`: the current list of items, updated through `onChange`

- [ ] **Step 1:** Type the storage: one table, with `body` saved as JSON text.
- [ ] **Step 2:** Change the inside of `submitUpdate`: `add`, then `flush`, then return the item's state. Flush every 5 seconds while something is waiting, and when the app comes to the front. Refresh trips whenever an item leaves `waiting`.
- [ ] **Step 3:** In the lists, a TN or HWB with a waiting item shows "Waiting to send" and no buttons.
- [ ] **Step 4:** Type Sync logs: one line per update with its record, tapped time and state.
- [ ] **Step 5:** Type Settings: Sign out, and Reset demo data, which asks first, then resets the server and clears the queue. If the server can't be reached, it clears nothing and says so.
- [ ] **Step 6:** Check on the emulator: stop the server, deliver an HWB, and see it waiting. Close and reopen the app: still waiting in Sync logs. Start the server: sent within about 5 seconds, and the timeline shows the time you tapped.
- [ ] **Step 7:** Commit: `send updates through the offline queue`. Goal 4 is done.

After reopening the app with the server stopped, the trip list can't load; only waiting updates are kept. That is within the spec, but don't do it in the demo.

### Task 12: Extras, in this order (2 h)

Stop when time runs out. This is the cut list backwards.

- [ ] **1. Sync logs detail:** tap a line to see the note, sent time and what was sent (without the photo text).
- [ ] **2. Barcode scanning:** a camera button inside `CodeInput`. One scan gives one result, even while the code stays in view. The text box stays.
- [ ] **3. Odometer photo:** `PhotoField` in the vehicle check. The server already accepts `odometer_photo`, and it stays optional.
- [ ] **4. Location on delivery:** ask for it on Submit, wait up to 5 seconds, and send `null` if refused or too slow. It must never block a delivery.
- [ ] Commit after each one.

### Task 13: Rehearse and write IDEAS.md (2 h)

**Files:** `IDEAS.md`, `README.md`

- [ ] **Step 1:** Write `IDEAS.md` in your own words: the five ideas in section 9 of the spec, the roles left out, and anything you noticed while building.
- [ ] **Step 2:** Write a short `README.md`: what this is, how to start the server and the app, and where to look in the code.
- [ ] **Step 3:** Run `npm test` once more. Expected: all pass.
- [ ] **Step 4:** Do the whole demo script (section 8 of the spec) twice, with a timer, starting from Reset demo data.
- [ ] **Step 5:** Record the second run as a backup in case the emulator misbehaves on the day.
- [ ] **Step 6:** Commit: `add ideas and readme`.

## Questions this plan can't answer yet

These wait for a look at the real Cerro web. None of them blocks the build.

| Guess | Where to change it |
|---|---|
| Body fields for pickup and delivery | `src/api/pickup.js`, `src/api/delivery.js`, the matching server routes and tests |
| Failure reasons | `src/constants/reasons.js` |
| Trip and vehicle check fields | `mock-server/seed/seed.js`, `src/api/trips.js`, `app/vehicle-check.js` |
| When "Delivery attempt" is set | `mock-server/src/routes/trips.js` |
