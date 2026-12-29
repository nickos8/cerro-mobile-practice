# Cerro Mobile practice app: design

Date: 2026-12-26
Status: draft, waiting for approval

## 1. Intent and why

Cerro Mobile is the team's next project. The developer's senior asked them to build their own version first, for two reasons:

1. **Learn the flow of Cerro**: how a shipment moves from booking to proof of delivery, which records exist, and which status each step sets.
2. **Bring ideas** to the real project.

This is practice, not the real app. Its code will not be reused in the company's codebase. Success is a demo to the senior in the **second week of January 2027 (about Jan 11 to 15)**, on an Android emulator on the developer's laptop, with the code open next to it so the developer can walk through both.

The developer has about two months of experience at the company. They know React basics. They chose JavaScript over TypeScript.

## 2. Goals

1. A driver can go through one full day's work, end to end, on made-up data:
   sign in, pick role, vehicle check, see trips, open a pickup manifest, record each TN as picked up (with photo and signature) or failed, open a delivery manifest, record delivery with proof (photo and signature), or a failed delivery with a reason.
2. Each TN and HWB shows its **status timeline**, including the office steps done on the web (booking, HWB creation, transfer), so the senior sees the whole Cerro flow, not only the driver's part.
3. The app talks to a fake API over real HTTP, using the **same endpoint paths as the Cerro web app** where they exist. Request bodies are **invented**, built from the field names known in `cerro_docs/05-data-model.md`, because what the web sends has never been seen. All API calls live in `src/api/`, so switching to the real API later means changing the base URL **plus** adjusting the bodies in that one folder. *(Claude's call.)*
4. **Offline demo**: when the fake server is stopped, the driver's updates are saved on the phone and sent when it is back, with a simple Sync logs screen.
5. An `IDEAS.md` file with the developer's suggestions for the real project, at least the five listed in section 10.

## 3. Scope and order (developer's decision, Dec 28)

**The full prototype gets built: all five roles.** The Driver role comes first and is what the January demo shows *(order proposed by Claude)*. The other roles follow after the demo.

| Phase | What | When |
|---|---|---|
| 1 | Driver: goals 1 to 5 above | by Jan 11, 2027 |
| 2 | The rest of the Driver role: report incident, notifications, return check, offline download screens, signed HWB as a PDF with sharing, QR labels, sign-up, forgot and change password, dark mode | after the demo |
| 3 | Dispatcher: home, assign trip, live tracking, vehicle inspections, incidents | after phase 2 |
| 4 | Warehouse: home, cargo acceptance, scan and validate, loading and unloading, inter-origin transfer, exceptions | after phase 3 |
| 5 | Customer: home, track shipment, shipments, alerts, proof of delivery, requests | after phase 4 |
| 6 | Management: dashboard, approvals, billing and collection, alerts | after phase 5 |

This order follows the shipment: the Dispatcher gives the Driver trips and verifies the vehicle check, the Warehouse receives what the Driver picked up, the Customer watches it, and Management sees the totals. From phase 3 on, a real Dispatcher screen replaces the automatic key release.

## 4. Non-goals

- Real GPS tracking. The Dispatcher's live tracking screen uses made-up positions from the fake server.
- Real printing, email or Viber sending. The app makes the PDF or label and opens the phone's share or print screen.
- Full offline sync: downloading only changes, conflict handling beyond a single "already inputted" rule.
- Creating bookings or HWBs. These are office steps on the web; they appear only as history in the made-up data. (Inter-origin transfers are in the Warehouse phase, because the prototype has them.)
- Real login security, push notifications, iOS.

## 5. Anti-goals (would make it a failure even if it works)

- **Any real data.** No real client, consignee, staff name, phone number or address, including those in the prototype PDF and canvas. All data is invented, like "Sample Trading" and "Demo Store".
- **Connecting to the real Cerro API or web app.** It is production.
- **Company code in this repo.** If the developer later gets read access to `cerrov5-client` or the backend, they may read it, but not copy it here.
- **Pushing to public GitHub.** Keep the repo local or private.
- **A messy codebase.** The senior may read it, so folder names and comments must make the Cerro parts easy to find.

## 6. Constraints

- About 2.5 weeks, including New Year, at roughly 2 hours a day: 25 to 35 hours of work in total.
- **Machine:** Windows laptop with WSL. Node, Android Studio and the Android SDK are installed on Windows. Run Expo and the fake server from **Windows PowerShell**, not WSL, because the emulator runs on Windows.
- **Way of working:** code is shown in chat and the developer types it in. Claude does not write app code files in this project. **Exception (developer's decision, Dec 28):** Claude writes the test files, for the fake server endpoints and the offline queue only. The developer runs them with `npm test`.
- **Emulator limits:** camera is a virtual scene, barcode scanning is unreliable, GPS uses fake locations. Every scan step also has a "type the TN or HWB" input.

### If time runs short (developer's decision, Dec 28)

Checkpoint on **Jan 4, 2027**. If the work is behind, cut in this order:

1. Location on proof of delivery
2. ~~Odometer photo~~ now part of the main build, because the prototype requires it
3. Barcode scanning (the "type the TN or HWB" box stays)
4. Sync logs detail

Cutting here means moving to phase 2, not dropping.

Never cut: signature, status timeline, offline queue.

## 7. Approaches considered

| | A. Fake data inside the app | **B. Small fake server on the laptop (picked)** |
|---|---|---|
| How | JavaScript functions return made-up data, no network | A small Express server; the app calls it over HTTP with Axios |
| Closeness to real Cerro | Low | High: same paths, real status codes |
| Switching to the real API | Rewrite the API layer | Change `baseURL` |
| Offline demo | Has to be faked | Stop the server |
| Extra work | None | About 3 to 4 hours |

A third option, MSW (a request-mocking library), was dropped: awkward in React Native and gives nothing B doesn't.

**Picked: B**, by the developer, because it teaches how the real app talks to the API and makes the offline demo real.

## 8. Decided how

### Stack (decided by the developer)

| Job | Choice |
|---|---|
| Language | JavaScript |
| App | Expo **SDK 57** (React Native), blank JavaScript template, Expo Router added. SDK 57 is pinned because the current NativeWind release (4.2.7) lists support for it, not for SDK 58 *(Claude's call)* |
| API calls and caching | Axios + TanStack Query |
| Shared state | Zustand |
| Forms | React Hook Form + Zod |
| Styling | NativeWind |
| Offline queue | `expo-sqlite` |
| Token storage | `expo-secure-store` |
| Camera and scan | `expo-camera` |
| Location on POD | `expo-location` |
| Signature | `react-native-signature-canvas` |
| Fake server | Node + Express, data loaded from seed files and saved to a local JSON file |

### Project layout

```
cerro-mobile-practice/
  app/                 screens (Expo Router, one file per screen), one folder per role; full tree in docs/STRUCTURE.md
  src/api/             Axios client and one file per area (auth, trips, pickup, delivery)
  src/store/           Zustand stores (session, role, offline queue)
  src/offline/         queue saved in expo-sqlite, sender, sync log
  src/constants/       statuses and failure reasons
  mock-server/         Express fake API
    seed/              made-up bookings, TNs, HWBs, manifests, trips, drivers, vehicles
  docs/                this design and the plan
  IDEAS.md
```

### Screens (Driver role)

The developer's own prototype ("NEW Cerro Mobile", 38 screens, shared Dec 28) is the reference for how the Driver screens look and flow. A cleaned copy is in `docs/prototype/`: the PDF for a quick look, and the HTML to click through in a browser. People, companies, contact details and street addresses in it were replaced with made-up ones. Use it for looks and flow only; the app has its own made-up data.

1. **Sign in**, then a **"Sign in as"** sheet with the five roles. Only Driver is active in phase 1; the others say "Coming soon" until their phase.
2. **Driver home**: this week's numbers, three tiles (Vehicle check, My trips, Report incident), the trip in progress, an offline banner, and a bottom bar with Home, Scan and Settings. Everything except Vehicle check and Settings stays locked until today's check is submitted.
3. **Vehicle check**: a sheet for the odometer reading and photo (both required), then the BLOWBAGETS checklist (Battery, Lights, Oil, Water, Brakes, Air, Gas, Engine, Tires, Self), each OK or Defect, with "Mark rest OK". A defect opens a note, a photo and a "Critical defect" switch.
4. **My trips**: Pending and Completed tabs. Tapping a new trip opens a sheet with **Acknowledge** and **Can't take**. Tapping any other trip shows its pickup and delivery manifests.
5. **Pickup manifests** and **Delivery manifests**: the lists of PMs and DMs in the trip.
6. **One manifest**: Pending and Completed tabs. A PM lists its TNs. A DM lists its HWBs, shown by TN, as in the prototype. Tapping a row opens a details sheet with two sliders: successful or failed.
7. **Update form**, the same three steps for pickups and deliveries: Details, Photo, Signature.
   - Success needs who released or received the cargo, a name, a photo and a signature.
   - Failure needs a reason and remarks. Photo and signature are optional.
8. **TN / HWB history**: the status timeline, opened from the details sheet. The prototype has this only for customers; it stays here because it is what shows the whole Cerro flow.
9. **Sync logs**: waiting, sent and failed updates, with "Sync now".
10. **Settings**: sign out, reset demo data.

**Settled by the prototype** (these were guesses before): the failure reasons, the proof needed for a pickup, the vehicle check fields, declining a trip, and that a dispatcher verifies the check before handing over the key.

**Where the prototype is unclear or disagrees with itself.** What we build is Claude's call. These are good questions for the senior:

| Prototype | What we build |
|---|---|
| Scanning for a successful pickup or delivery finishes it at once, but sliding asks for a photo and signature | Scanning opens the same form, so nothing is finished without proof |
| A photo step exists, but the form can be sent without a photo | The photo is required for a success |
| Trips show "Ready" and "In progress", but nothing starts a trip | The first pickup or delivery result starts it |
| After a critical defect it says to wait for another vehicle, yet the trips unlock | The trips stay locked |
| Progress is in "stops", and the totals don't match the lists | Progress counts TNs and HWBs |
| Signing out loses unsent updates | We follow it, with the warning, and suggest blocking it in `IDEAS.md` |

**Gaps in the other roles and between roles** (checked Dec 29, all 38 screens). Every link opens a screen that exists. What is missing is mostly the step between two roles. Defaults are Claude's call:

| Missing in the prototype | What we build | Phase |
|---|---|---|
| No screen turns an accepted TN into an HWB, or puts HWBs on a delivery manifest | The server makes the HWB when Warehouse accepts the cargo, and makes the PM and DM when Dispatcher assigns the trip. On the web these are done by people | 3, 4 |
| Dispatcher has no list of assigned trips. A declined trip is "sent back to dispatch" but shows nowhere, and a trip's driver or vehicle can't be changed | A "Trips" list with status and "Change driver or vehicle" | 3 |
| "Can't take" asks for no reason | Ask for a short reason, shown to Dispatcher | 3 |
| A vehicle on hold can never come back into use, even after Management approves the repair | A "Back in service" button in the On hold tab, usable after the approval | 3, 6 |
| Failed pickups and deliveries have no next step | They go back to "Stops to assign" for the second attempt | 3 |
| A pickup request goes "to Dispatch", but no Dispatcher screen shows it | It appears as a pickup in "Stops to assign", and its status follows the trip | 5 |
| The pickup request doesn't ask where the cargo goes or who receives it | Add destination, receiver name, address and contact | 5 |
| Customer concerns go to "Customer service", which is not one of the five roles | They stay "Received"; sample answers come from the seed data | 5 |
| Only maintenance approvals have a source. Discount, fuel advance, write-off and overtime come from nowhere | Those four come from the seed data | 6 |
| Customers see "Out for delivery" and "Departed origin hub", which are not in the 14 Cerro statuses | Customer wording is only a label made from the real status and the trip | 5 |

None of these change the setup or the phase 1 server. Phase 1 already keeps one record per TN and HWB with its history, and `roles` as a list on each user, which is what the later roles need.

**Not in phase 1:** everything listed under phases 2 to 6 in section 3. Driver ranking, language and help are single rows in the prototype with nothing behind them, so they are shown but do nothing.

### Statuses and records

Use the Cerro names from `cerro_docs` (`03-main-flow.md`, `05-data-model.md`): booking, booking_meta, TN (`booking_trn` with a status history), pickup info, HWB, delivery run. Status names as in the web:
Initiated, For pickup first attempt, Accepted by courier, Failed, For pickup second attempt, Accepted to warehouse, Ready for shipment, CTL created, CTL In-Progress, In-Transit, Received at Destination, Delivery attempt, Delivery Successful, Failed Delivery.

Trips (`TRP-…`) and vehicle checks do not exist on the web. Their fields come from the mobile canvas (Cerro Mobile design, Dec 2026). *(Claude's call where the canvas is silent.)*

- **Trip**: `trip_no` (`TRP-YYYYMMDD-NNNN`), route name (for example "Area A → Area B"), date, start time, driver, helper, vehicle plate, status (`for_acknowledgement`, `ready`, `in_progress`, `completed`, `declined`). **One trip holds both pickup manifests (PM) and delivery manifests (DM).**
- **Acknowledge**: moves a trip from `for_acknowledgement` to `ready`. **Can't take** sets `declined` and removes it from the driver's list. The first pickup or delivery result on a `ready` trip sets `in_progress`. A trip is `completed` when every TN and HWB in it has a result.
- **Vehicle check**: vehicle plate, type (pre-trip), odometer km, odometer photo, 10 BLOWBAGETS items each `ok` or `defect`, with a note, a photo and a "critical" flag for a defect.
- **Lock rule**: Driver home stays locked until today's pre-trip check is submitted. In the real design a dispatcher then verifies it and releases the key; the Dispatcher role comes in phase 3, so until then the fake server **releases it automatically**, except that a **critical defect puts the vehicle on hold** and trips stay locked (shown in the demo as a message). Post-trip check is out of scope.

### Fake API endpoints

Where the web has a call, use its path. Where it doesn't, the path is invented and marked so in the server code.

| Action | Path | Source |
|---|---|---|
| Sign in | `POST /api/login` | web |
| Current user | `GET /api/user` | web |
| Accept pickup | `POST /api/pickup-updater/accept` | web |
| Fail pickup | `POST /api/pickup-updater/failed` | web |
| Record delivery results on a DM | `POST /api/delivery-run` | web (same call that creates the list, per `04-modules/06-delivery.md`) |
| My trips | `GET /api/mobile/trips` | invented |
| Acknowledge trip | `POST /api/mobile/trips/{id}/acknowledge` | invented |
| Decline trip | `POST /api/mobile/trips/{id}/decline` | invented |
| Vehicle check | `POST /api/mobile/vehicle-checks` | invented |
| TN timeline | `GET /api/booking-trns/{id}` | invented shape |
| HWB timeline | `GET /api/mobile/hwbs/{id}` | invented |
| Reset demo | `POST /api/mock/reset` | mock only |

Login returns a token, sent as `Authorization: Bearer <token>`. One demo driver account. Exact request and response fields are in the plan, `docs/superpowers/plans/2026-12-28-cerro-mobile-practice.md`.

**The server's data must survive a restart** *(Claude's call)*. The demo stops and restarts the server (section 9, steps 4 and 5). With data only in memory, that restart would erase the accepted pickups, the vehicle check and the login token. So after every change the server saves its data, including tokens, to `mock-server/data.json` (git-ignored) and loads that file when it starts. If the file is missing, it loads the seed files. "Reset demo" goes back to the seed files, but keeps the current login.

### Offline rule

- Every driver update goes into the queue first, then is sent. If sending fails because the server can't be reached, it waits and retries when the app sees the server again.
- Each update keeps the **time it was tapped**, not the time it was sent.
- If the server says the TN was already updated, the log shows "Already inputted" and the update is not sent again.

## 9. Demo script (to shape the build)

1. Start the fake server and the app in PowerShell; open the emulator.
2. Sign in, pick Driver, do the vehicle check, acknowledge a trip.
3. Record two pickups with photo and signature, fail one; open a TN and show its timeline.
4. Stop the fake server. Record a delivery with photo and signature. Show it waiting in Sync logs.
5. Start the server again. Show it sent.
6. Walk through the code: `src/api/`, `mock-server/`, `src/offline/`.
7. Present `IDEAS.md`.

## 10. Starting ideas for IDEAS.md

1. Block sign-out while updates are unsent (Cerro docs Q39).
2. Scan by record ID, not only the HWB number, because duplicate HWB numbers have happened (Q33).
3. Save the time of the tap for offline updates, since the web blocks past dates (Q23).
4. Shrink photos before upload to stay under the 10 MB proof limit.
5. Use the same failure reason list as the web (Q38).

## 11. Left to the builder

- Exact screen layout and styling, as long as it follows the prototype.
- How much made-up data: about 5 bookings, 2 trips, 10 to 15 TNs is enough.
- Retry timing for the offline queue.
- Order of building, as long as goals 1 to 3 come before goal 4.
