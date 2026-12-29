# Cerro Mobile practice app: day-by-day plan

> **For AI assistants:** follow `AGENTS.md` first. The developer types all app and server code from code shown in chat. The AI writes only the test files. Do not hand tasks to subagents. Tick each `- [ ]` when done.

**Goal:** a driver's full day, end to end, on made-up data, ready to demo in the week of Jan 11, 2027.

**Architecture:** an Expo app talks over HTTP to a small Express server in `mock-server/`. All API calls live in `src/api/`. Every driver update goes through one function, `submitUpdate`, so the offline queue plugs in at one place later.

**Tech stack:** Expo SDK 57, JavaScript, Expo Router, NativeWind 4.2.7, Axios, TanStack Query, Zustand, React Hook Form, Zod, expo-sqlite, Express.

**Spec:** `docs/superpowers/specs/2026-12-26-cerro-mobile-practice-design.md`

## Calendar

One session is about 2 hours. Total: 16 sessions, about 32 hours.

| Day | Task | At the end you can show |
|---|---|---|
| Tue Dec 29 | 1. Set up app and server | "Hello" on the emulator, login works on the server |
| Wed Dec 30 | 2. Made-up data, saved to a file | Trips from the server, data survives a restart |
| Dec 31, Jan 1 | Rest | |
| Sat Jan 2 | 3. Vehicle check and trip actions (server) | Tests green |
| Sat Jan 2 | 4. Pickup and delivery (server) | **Fake server finished** |
| Sun Jan 3 | 5. Sign in and role | Sign in on the emulator |
| Sun Jan 3 | 6. Home and bottom bar | Home as in the prototype, locked |
| Mon Jan 4 | 7. Vehicle check. **Checkpoint** | The lock opens after the check |
| Tue Jan 5 | 8. Trips and manifest lists | Acknowledge a trip, see its PMs and DMs |
| Wed Jan 6 | 9. One manifest, with sliders | Slide to start an update |
| Thu Jan 7 | 10. Three-step update form | Pick up and deliver with proof |
| Fri Jan 8 | 11. History | **Goals 1 and 2 done** |
| Sat Jan 9 | 12. Offline queue logic | Tests green |
| Sat Jan 9 | 13. Queue in the app, Sync logs | **Goal 4 done** |
| Sun Jan 10 | 14. Extras, in order (two sessions) | As many as fit |
| Mon Jan 11 | 15. Rehearse, `IDEAS.md` | Demo ready |

**Checkpoint, Jan 4:** if Task 7 isn't done that day, you are behind. Task 14 holds everything that can be cut, with the first thing to cut built last, so cutting means stopping Task 14 early or skipping it. Its two sessions become catch-up time.

**This plan covers phase 1 only**, the Driver role for the January demo. Phases 2 to 6 (the rest of the Driver role, then Dispatcher, Warehouse, Customer and Management) are listed with their session counts in `ROADMAP.md`. Each phase gets its own detailed plan just before it starts, because it builds on what the one before it taught us. Anything Task 14 doesn't reach moves to phase 2.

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

1. The driver taps Submit twice: only one update is saved (Task 12).
2. The server saved the update but its answer got lost: the retry gets "Already inputted", not a second record (Tasks 4 and 12).
3. The app is closed while updates are waiting: they are still there when it opens (Tasks 12 and 13).
4. One update is rejected as invalid: the ones behind it are still sent (Task 12).
5. The server restarts in the middle of the demo: login and accepted pickups are still there (Task 2).

## Look

Taken from the prototype. Put these in `tailwind.config.js` once and use only the names.

| Name | Value | Name | Value |
|---|---|---|---|
| `brand` | `#31d7b4` | `ink` | `#333333` |
| `brand-50` | `#f1fdf9` | `muted` | `#6c727e` |
| `brand-100` | `#cdfbed` | `line` | `#e4e8ef` |
| `brand-700` | `#047862` | `page` | `#f7f9fb` |
| `brand-800` | `#0f5f4f` | `danger` | `#f14444` |

Font: Barlow. Teal header, white cards with rounded corners. Buttons are 48 high with dark text on `brand`. Write "Cerro" as text; don't copy the logos.

## Files

The structure with all five roles is in `docs/STRUCTURE.md`. Phase 1 needs these:

```
app/_layout.js                 providers; sends signed-out users to sign-in
app/index.js                   sends you to sign-in or to your role's home
app/sign-in.js                 form and "Sign in as" sheet
app/driver/_layout.js          lets only the Driver role in
app/driver/(tabs)/_layout.js          bottom bar: Home, Scan, Settings
app/driver/(tabs)/index.js            driver home
app/driver/(tabs)/settings.js
app/driver/vehicle-check.js
app/driver/trips.js                   list and trip sheet
app/driver/manifests/[tripId]/[type].js    list of PMs or DMs; type is "pickup" or "delivery"
app/driver/manifest/[type]/[id].js    one PM or DM, with the details sheet
app/driver/update/[type]/[id].js      the three-step form for one TN or HWB
app/history/[type]/[id].js
app/sync-logs.js
src/api/client.js              Axios, base URL, token
src/api/auth.js, trips.js, vehicleCheck.js, pickup.js, delivery.js, history.js
src/api/submitUpdate.js        the one door for every driver update
src/store/session.js           Zustand: token, user, role
src/offline/queue.js           queue rules, no React and no imports
src/offline/sqliteStorage.js   saves the queue on the phone
src/offline/index.js           joins queue, storage and API; retry timer
src/constants/statuses.js, reasons.js, blowbagets.js, roles.js
src/components/                Button, Header, Tabs, StatusBadge, ProgressCard, Sheet,
                               PhotoField, SignatureField, SlideToConfirm, CodeInput, StatTile, Timeline
src/utils/dates.js             "Today, 1:30 PM"
mock-server/server.js          starts on port 3000
mock-server/src/app.js, store.js, auth.js    auth.js checks the token
mock-server/src/routes/        auth, trips, vehicleChecks, pickup, delivery, history, mock
mock-server/seed/              seed.js joins users.js, vehicles.js, shipments.js, trips.js
mock-server/tests/             written by the AI
tests/offline/                 written by the AI
```

Pickup and delivery share their screens. `type` picks the wording, the reasons and the API call, so the flow is built once.

## The API in detail

The prototype shows which facts each screen collects, but not what the real API expects. So every field name here is still a **GUESS**, as are the paths marked "invented" in the spec. Every call except login needs `Authorization: Bearer <token>`; without a valid one the answer is `401`.

| Call | Body | Success (200) |
|---|---|---|
| `POST /api/login` | `{ email, password }` | `{ token, user }` |
| `GET /api/user` | | `user`: `{ id, name, email, roles: ['driver'] }` |
| `GET /api/mobile/trips` | | `{ vehicle, week, trips }` |
| `POST /api/mobile/vehicle-checks` | `{ plate, type: 'pre_trip', odometer_km, odometer_photo, items, tapped_at }` | `{ vehicle }` |
| `POST /api/mobile/trips/:id/acknowledge` | `{ tapped_at }` | `trip` |
| `POST /api/mobile/trips/:id/decline` | `{ tapped_at }` | `trip` |
| `POST /api/pickup-updater/accept` | `{ booking_trn_id, actual_datetime, released_by_type, released_by, photo, signature, remarks, tapped_at }` | `trn` |
| `POST /api/pickup-updater/failed` | `{ booking_trn_id, reason, remarks, photo, signature, signed_by, tapped_at }` | `trn` |
| `POST /api/delivery-run` | `{ delivery_manifest_id, results: [result], tapped_at }` | `{ hwbs }` |
| `GET /api/booking-trns/:id` | | `trn` with `history` |
| `GET /api/mobile/hwbs/:id` | | `hwb` with `history` |
| `POST /api/mock/reset` | | `{ ok: true }` |

Shapes:

- `vehicle`: `{ plate, model, last_odometer_km, status }`. `status` is `check_needed`, `released` or `on_hold`. "Today" is the laptop's local date.
- `week`: `{ pickups: { done, total }, deliveries: { done, total }, trips: { done, total } }`, fixed made-up numbers
- `items`: 10 of `{ name, result: 'ok' | 'defect', critical: boolean, note, photo }`
- `trip`: `{ id, trip_no, route_name, date, start_time, driver, helper, assigned_by, plate, status, pickup_manifests, delivery_manifests }`. Declined trips are left out of the list.
- `pickup_manifest`: `{ id, pm_no, area, trns }`
- `delivery_manifest`: `{ id, dm_no, area, hwbs }`
- `trn`: `{ id, trn_no, booking_no, shipper, consignee, contact, phone, address, packages, status, history }`
- `hwb`: `{ id, hwb_no, trn_no, shipper, consignee, contact, phone, address, packages, status, history }`
- `history`: `{ status, at, by, source: 'web' | 'mobile', remarks }`, oldest first. For mobile updates `at` is `tapped_at`.
- `result`: `{ hwb_id, result: 'delivered' | 'failed', received_by_type, received_by, photo, signature, signed_by, location, reason, remarks }`. Photos and signatures are base64 text. `location` is `{ lat, lng }` or `null`.
- The prototype has no field for the actual pickup time, so the app sends the time of the tap as `actual_datetime`.

Error answers are `{ message }`:

| Code | Meaning | What the queue does |
|---|---|---|
| 401 | Not signed in | Keep waiting |
| 403 | Not allowed yet (vehicle not released, trip not acknowledged) | Mark failed |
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

**Steps 1 to 5 in full, with every command and file:** `docs/SETUP.md`

**Produces:** `createApp({ dataFile }) -> Express app` (a named export of `mock-server/src/app.js`)

- [ ] **Step 1:** In the folder *above* the repo, run `npx create-expo-app@latest cerro-temp --template blank@sdk-57 --no-install`. Copy only `app.json`, `package.json`, `.gitignore` and `assets/` into the repo, then delete `cerro-temp`. Don't copy any other file, because an `AGENTS.md` or `CLAUDE.md` from the template would replace ours.
- [ ] **Step 2:** In `package.json` set `"name": "cerro-mobile-practice"` and `"main": "expo-router/entry"`. In `app.json` set the name and slug to match and add `"scheme": "cerropractice"`. Add `mock-server/data.json` to `.gitignore`.
- [ ] **Step 3:** Install, in this order. `react-dom` is needed even though we don't use the web: without it, the third command fails with a version conflict.

```powershell
npm install
npx expo install expo-router react-dom react-native-safe-area-context react-native-screens expo-linking expo-constants expo-status-bar expo-font expo-sqlite expo-secure-store expo-camera expo-location react-native-webview react-native-reanimated react-native-worklets
npm install nativewind@4.2.7 axios @tanstack/react-query zustand zod react-hook-form @hookform/resolvers react-native-signature-canvas @expo-google-fonts/barlow
npm install -D tailwindcss@^3.4.17 babel-preset-expo@~57.0.0
```

- [ ] **Step 4:** Add the NativeWind config files: `babel-preset-expo` with `jsxImportSource: 'nativewind'` plus `nativewind/babel`; `withNativeWind(getDefaultConfig(__dirname), { input: './global.css' })`; Tailwind `content` of `./app/**/*.js` and `./src/**/*.js`, with the colours from "Look".
- [ ] **Step 5:** Type `app/_layout.js` (imports `../global.css`, loads Barlow, shows a `Stack`) and an `app/index.js` with one teal "Hello". Run `npx expo start --android`. Expected: teal text on the emulator. If Expo Go reports a different SDK, install its SDK 57 build from expo.dev/go.
- [ ] **Step 6:** Create `mock-server/package.json` with `"type": "module"`, then run `npm install express` and `npm install -D supertest` inside `mock-server/`. Add this script to the root `package.json`: `"test": "node --test \"mock-server/tests/*.test.js\" \"tests/offline/*.test.js\""`.
- [ ] **Step 7 (AI):** Write `auth.test.js`:
  - correct login gives 200, a `token`, and `user.roles` equal to `['driver']`
  - wrong password gives 401 and `message` "Wrong email or password"
  - `GET /api/user` gives 401 without a token, and the user with one
- [ ] **Step 8:** Type the server. The demo account is `driver@example.com` / `demo1234`. Allow bodies up to `10mb`, because photos travel as text. Run `npm test`. Expected: all pass.
- [ ] **Step 9:** Commit: `set up app and fake server with login`.

If setup eats the whole session, move Steps 6 to 8 to Dec 30. Setup is the least predictable part of the plan.

### Task 2: Made-up data, saved to a file (2 h)

**Files:** `mock-server/seed/seed.js`, `mock-server/src/store.js`, routes `trips.js` (GET only), `history.js`, `mock.js`, `src/constants/statuses.js`. Test: `mock-server/tests/data.test.js`

**Produces:**
- `buildSeed(today: 'YYYY-MM-DD') -> data`
- `createStore({ dataFile }) -> { data, save(), reset() }`. `reset()` keeps `data.tokens`.

**Seed data:** 6 bookings, 14 TNs and 8 HWBs. Clients are names like "Sample Trading"; consignees are names like "Demo Store".
- Trip 1, today, `for_acknowledgement`: two PMs, with 4 and 2 TNs (5 at "For pickup first attempt", 1 at "For pickup second attempt" with an earlier "Failed" in its history) and one DM with 3 HWBs at "Received at Destination".
- Trip 2, tomorrow, `for_acknowledgement`: one PM with 3 TNs, one DM with 2 HWBs. Trip 3, yesterday, `completed`, with one failed TN and one delivered HWB. Its results are already in the history.
- The rest are at in-between statuses, for the timeline.
- Every HWB has its full office history, from "Initiated" to its current status, with "HWB created" as a remark.

- [ ] **Step 1 (AI):** Write `data.test.js`:
  - trips returns 3 trips, and `vehicle.status` is `check_needed`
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
  - all 10 items OK gives `released`; the fake server plays the dispatcher and verifies at once
  - a non-critical defect gives `released`; a critical defect gives `on_hold`
  - fewer than 10 items, a missing `odometer_photo`, or an odometer below `last_odometer_km` gives 422
  - a second check on the same day gives 409
  - acknowledge or decline before the vehicle is released gives 403
  - acknowledge moves the trip to `ready`; a second time gives 409
  - decline removes the trip from the list; declining a `ready` trip gives 422
- [ ] **Step 2:** Run `npm test`, and see the new tests fail.
- [ ] **Step 3:** Type the routes. Each one calls `store.save()` before answering.
- [ ] **Step 4:** Run `npm test`. Expected: all pass.
- [ ] **Step 5:** Commit: `add vehicle check and trip actions`.

### Task 4: Pickup and delivery, server (2 h)

**Files:** routes `pickup.js`, `delivery.js`. Test: `mock-server/tests/updates.test.js`

- [ ] **Step 1 (AI):** Write `updates.test.js`:
  - accept sets "Accepted by courier", from a first or a second attempt
  - accept without `released_by_type`, `released_by`, `photo` or `signature` gives 422
  - fail sets "Failed"; a missing reason or remarks gives 422; a missing photo or signature is fine
  - the new history entry has `at` equal to `tapped_at` and `source` equal to `mobile`
  - a TN that already has a result gives 409, `message` "Already inputted", and history doesn't grow
  - an update on a trip that isn't acknowledged gives 403
  - the first result on a `ready` trip makes it `in_progress`
  - delivered adds "Delivery attempt" (GUESS) and then "Delivery Successful"; a missing `received_by_type`, `received_by`, `photo` or `signature` gives 422
  - failed delivery adds "Delivery attempt" and then "Failed Delivery"; a missing reason or remarks gives 422
  - two results in one call, one of them invalid: 422 and neither is saved
  - the trip becomes `completed` when every TN and HWB in it has a result
- [ ] **Step 2:** Run `npm test`, and see the new tests fail.
- [ ] **Step 3:** Type the routes. Check for an existing result first, then the trip, then the body.
- [ ] **Step 4:** Run `npm test`. Expected: all pass. The fake server is finished.
- [ ] **Step 5:** Commit: `add pickup and delivery updates`.

### Task 5: Sign in and pick a role (2 h)

**Files:** `src/api/client.js`, `src/api/auth.js`, `src/store/session.js`, `app/_layout.js`, `app/index.js`, `app/sign-in.js`, `src/components/Button.js`, `Sheet.js`

**Produces:**
- `api`: the Axios instance, `baseURL` `http://10.0.2.2:3000`, timeout 5 seconds, adds the token
- `useSession()`: `{ token, user, role, ready, signIn(email, password), pickRole(role), restore(), signOut() }`. The token and role are kept in `expo-secure-store`.
- `<Sheet open onClose title>`: the panel that slides up from the bottom, built on React Native's `Modal`

- [ ] **Step 1:** Type the API client and the session store. A `401` from any call except login signs the user out.
- [ ] **Step 2:** Type the sign-in form with React Hook Form and Zod: the email must look like an email, the password can't be empty.
- [ ] **Step 3:** Type the "Sign in as" sheet with the five roles. Driver works; the others say "Coming soon". Change `app/index.js` from "Hello" to a redirect: sign-in when signed out, `/driver` when signed in.
- [ ] **Step 4:** Check on the emulator: a wrong password shows the server's message; with the server stopped, the message is "Can't reach the server"; after signing in, closing and reopening the app keeps you signed in.
- [ ] **Step 5:** Commit: `add sign in and role`.

### Task 6: Home and bottom bar (2 h)

**Files:** `src/api/trips.js`, `app/driver/(tabs)/_layout.js`, `app/driver/(tabs)/index.js`, `app/driver/(tabs)/settings.js`

**Produces:** `useTrips()`: TanStack Query result with `data: { vehicle, week, trips }`, query key `['trips']`

- [ ] **Step 1:** Type `useTrips` and the bottom bar. Scan shows "Coming soon" until Task 14. Settings has only Sign out, with the prototype's "Sign out?" question.
- [ ] **Step 2:** Type the home screen: greeting, this week's three numbers with bars, the three tiles, and the card for the trip in progress. Report incident says "Coming soon".
- [ ] **Step 3:** Add the lock: until `vehicle.status` is `released`, My trips, Report incident, Scan and the trip card are grey and can't be tapped, and "Do your vehicle check first" shows. `on_hold` shows "Vehicle on hold. Wait for a replacement vehicle."
- [ ] **Step 4:** Check on the emulator: signed in, everything but Vehicle check and Settings is locked.
- [ ] **Step 5:** Commit: `add home`.

### Task 7: Vehicle check, and checkpoint (2 h)

**Files:** `src/api/submitUpdate.js`, `src/api/vehicleCheck.js`, `src/constants/blowbagets.js`, `src/components/PhotoField.js`, `app/driver/vehicle-check.js`

**Produces:**
- `submitUpdate({ kind, key, path, body }) -> Promise<{ state, note }>`. `state` is `sent`, `waiting`, `already_inputted` or `failed`. For now it posts straight to the server, with `tapped_at` added to the body, and never returns `waiting`. Task 13 changes only the inside.
- `kind` is one of `vehicle_check`, `acknowledge`, `decline`, `pickup_accept`, `pickup_failed`, `delivery`
- `key` names the record: `vehicle:<date>`, `trip:<id>`, `trn:<id>`, `hwb:<id>`
- `<PhotoField value onChange label />`: opens the camera, gives base64 text, taken at quality `0.3` to keep it small, with "Retake"

- [ ] **Step 1:** Type `submitUpdate` and `PhotoField`. If camera permission is refused, show a message with a button to ask again, not a blank screen.
- [ ] **Step 2:** Type the odometer sheet. It opens first; "Continue to checklist" stays off until there is a reading and a photo.
- [ ] **Step 3:** Type the checklist: OK or Defect on each item, a count such as "3/10", and "Mark rest OK", which leaves answered items alone. Defect opens a note, a photo and the "Critical defect" switch.
- [ ] **Step 4:** Submit stays off until all 10 are answered. With a critical defect it turns red and says "Submit and flag vehicle". Then show the result screen: "Sent for verification" or "Vehicle flagged · on hold".
- [ ] **Step 5:** Check on the emulator: all OK unlocks home. After a reset (`curl.exe -X POST http://localhost:3000/api/mock/reset -H "Authorization: Bearer <token>"`), a critical defect keeps it locked.
- [ ] **Step 6:** Commit: `add vehicle check`.
- [ ] **Step 7: Checkpoint.** Compare with the calendar, decide whether Task 14 stays, and write the decision in `PROGRESS.md`.

### Task 8: Trips and manifest lists (2 h)

**Files:** `app/driver/trips.js`, `app/driver/manifests/[tripId]/[type].js`, `src/components/Header.js`, `Tabs.js`, `StatusBadge.js`, `ProgressCard.js`

**Produces:**
- `<Tabs options value onChange />`, with counts such as "Pending · 4"
- `<ProgressCard title subtitle badge done total unit onPress />`, used for trips, PMs and DMs

- [ ] **Step 1:** Type the shared components.
- [ ] **Step 2:** Type My trips: the two tabs, and a badge of Acknowledge, Ready, In progress, Done, or "1 failed" for a finished trip with failures. Pull down to refresh.
- [ ] **Step 3:** Type the trip sheet. A new trip shows Acknowledge and Can't take. The others show Pickup and Delivery, each with its number of manifests.
- [ ] **Step 4:** Type the manifest list, one screen for both types.
- [ ] **Step 5:** Check on the emulator: acknowledge trip 1 and open its PM list; "Can't take" on trip 2 makes it disappear.
- [ ] **Step 6:** Commit: `add trips and manifest lists`.

### Task 9: One manifest, with sliders (2 h)

**Files:** `app/driver/manifest/[type]/[id].js`, `src/components/SlideToConfirm.js`, `src/components/CodeInput.js`

**Produces:**
- `<SlideToConfirm label tone onConfirm />`: `tone` is `success` or `danger`. It fires past 85% of the way; before that it slides back. Built with React Native's `PanResponder`, so there is nothing new to install.
- `<CodeInput onCode={(text) => void} />`: a text box, trimmed and upper-cased. Task 14 adds the camera.

- [ ] **Step 1:** Type the list: number, name, contact, phone, pieces. Finished rows go to Completed with "Picked up", "Delivered" or "Failed", and can't be opened for an update.
- [ ] **Step 2:** Type the details sheet: shipper, consignee, contact, phone, address, and a "See history" link.
- [ ] **Step 3:** Type the slider, and put two in the sheet. Each opens `app/driver/update/[type]/[id]` with `result` set to `ok` or `fail`. For screen readers, a double tap does the same as sliding.
- [ ] **Step 4:** Add the box to type a TN or HWB. A match opens its details sheet. One that isn't on this manifest shows "Not on this manifest".
- [ ] **Step 5:** Check on the emulator: slide halfway and let go, and it returns; slide fully, and the form opens.
- [ ] **Step 6:** Commit: `add manifest screen`.

### Task 10: Three-step update form (2 h)

**Files:** `app/driver/update/[type]/[id].js`, `src/components/SignatureField.js`, `src/api/pickup.js`, `src/api/delivery.js`, `src/constants/reasons.js`

**Produces:**
- `acceptPickup({ trnId, releasedByType, releasedBy, photo, signature, remarks })`
- `failPickup({ trnId, reason, remarks, photo, signature, signedBy })`
- `recordDelivery({ dmId, result })`: one HWB per call. All three call `submitUpdate`.
- `<SignatureField value onChange />`, with "Clear"

Choices, from the prototype:

| | Pickup | Delivery |
|---|---|---|
| Who | Released by Shipper, Released by Authorized Representative | Received by Consignee, Received by Authorized Representative |
| Failure reasons | Shipper not available, Cargo not ready, Wrong address, Refused by shipper | Consignee not available, Refused by consignee, Incomplete address, Rescheduled by consignee |

- [ ] **Step 1:** Type the frame: three steps with a bar, Back and Next, teal for success and red for failure.
- [ ] **Step 2:** Type step 1 (who and name, or reason and remarks), step 2 (photo) and step 3 (signature and printed name). Next and Submit stay off until that step has what the server needs. Turn off page scrolling while the finger is on the signature box.
- [ ] **Step 3:** Leaving a half-filled form, also with Android's back button, asks "Discard changes?".
- [ ] **Step 4:** After Submit, a success shows a short "Pickup successful" or "Delivery successful" screen, and a failure goes back to the list. Refresh trips after each update.
- [ ] **Step 5:** Check on the emulator: one success and one failure for a pickup, and the same for a delivery. The counts on the manifest and trip change.
- [ ] **Step 6:** Commit: `add update form with proof`.

This is the fullest session. If it runs over, finish Step 3 on Jan 8.

### Task 11: History (2 h)

**Files:** `app/history/[type]/[id].js`, `src/api/history.js`

- [ ] **Step 1:** Type the timeline in the style of the prototype's customer tracking screen: newest at the top; each entry shows status, time, who, and a "Web" or "Mobile" tag.
- [ ] **Step 2:** Make finished rows on a manifest open their history when tapped.
- [ ] **Step 3:** Check on the emulator: finish every TN and HWB in trip 1 and see it move to Completed. Open an HWB and see the office steps and your own.
- [ ] **Step 4:** Commit: `add history`. Goals 1 and 2 are done. Use what is left of the session to catch up.

### Task 12: Offline queue logic (2 h)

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

### Task 13: Queue in the app, Sync logs, Settings (2 h)

**Files:** `src/offline/sqliteStorage.js`, `src/offline/index.js`, `src/api/submitUpdate.js`, `app/sync-logs.js`, `app/driver/(tabs)/settings.js`, `app/_layout.js`

**Produces:**
- `createSqliteStorage() -> storage`
- `queue`: the app's one queue
- `useQueue()`: the current list of items, updated through `onChange`

- [ ] **Step 1:** Type the storage: one table, with `body` saved as JSON text.
- [ ] **Step 2:** Change the inside of `submitUpdate`: `add`, then `flush`, then return the item's state. Flush every 5 seconds while something is waiting, and when the app comes to the front. Refresh trips whenever an item leaves `waiting`.
- [ ] **Step 3:** In the lists, a TN or HWB with a waiting item shows "Waiting to send" and no buttons.
- [ ] **Step 4:** Type Sync logs: the counts of waiting, sent today and failed, a "Sync now" button, and one line per update with its record, tapped time and state. On home, show the "You're offline" banner while something is waiting and the server can't be reached.
- [ ] **Step 5:** Add to Settings: a link to Sync logs, and Reset demo data, which asks first, then resets the server and clears the queue. If the server can't be reached, it clears nothing and says so.
- [ ] **Step 6:** Check on the emulator: stop the server, deliver an HWB, and see it waiting. Close and reopen the app: still waiting in Sync logs. Start the server: sent within about 5 seconds, and the timeline shows the time you tapped.
- [ ] **Step 7:** Commit: `send updates through the offline queue`. Goal 4 is done.

After reopening the app with the server stopped, the trip list can't load; only waiting updates are kept. That is within the spec, but don't do it in the demo.

### Task 14: Extras, in this order (4 h)

Stop when time runs out. Items 1 to 3 are your cut list backwards. Items 4 to 6 are new from the prototype and are cut before those.

- [ ] **1. Sync logs detail:** tap a line to see the note, sent time and what was sent (without the photo text).
- [ ] **2. Barcode scanning:** a camera button inside `CodeInput`, and the Scan button in the bottom bar. A scan opens the details sheet of the matching TN or HWB. One scan gives one result, even while the code stays in view. The text box stays.
- [ ] **3. Location on delivery:** ask for it on Submit, wait up to 5 seconds, and send `null` if refused or too slow. It must never block a delivery.
- [ ] **4. Report incident:** type, what happened, up to 3 photos. Needs one new server route, `POST /api/mobile/incidents`, sent through `submitUpdate`.
- [ ] **5. Notifications:** a bell on home with a list worked out from the trips and vehicle status. No new server route.
- [ ] **6. Offline download screen, return check, dark mode:** only if everything above is done.
- [ ] Commit after each one.

### Task 15: Rehearse and write IDEAS.md (2 h)

**Files:** `IDEAS.md`, `README.md`

- [ ] **Step 1:** Write `IDEAS.md` in your own words: the five ideas in section 10 of the spec, and anything you noticed while building.
- [ ] **Step 2:** Write a short `README.md`: what this is, how to start the server and the app, and where to look in the code.
- [ ] **Step 3:** Run `npm test` once more. Expected: all pass.
- [ ] **Step 4:** Do the whole demo script (section 9 of the spec) twice, with a timer, starting from Reset demo data.
- [ ] **Step 5:** Record the second run as a backup in case the emulator misbehaves on the day.
- [ ] **Step 6:** Commit: `add ideas and readme`.

## Questions this plan can't answer yet

These wait for a look at the real Cerro web. None of them blocks the build.

| Guess | Where to change it |
|---|---|
| Body fields for pickup and delivery | `src/api/pickup.js`, `src/api/delivery.js`, the matching server routes and tests |
| Failure reasons (from the prototype, not checked against the web) | `src/constants/reasons.js` |
| Trip and vehicle check fields | `mock-server/seed/seed.js`, `src/api/trips.js`, `src/api/vehicleCheck.js` |
| When "Delivery attempt" is set | `mock-server/src/routes/delivery.js` |
