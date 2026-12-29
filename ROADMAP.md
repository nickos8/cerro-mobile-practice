# Roadmap

The goal is the full prototype: all five roles. The Driver role comes first, for the demo in the week of Jan 11.

Build one module at a time, from top to bottom. A module is done when you can do its "Done when" on the emulator, or when `npm test` passes for the server ones. Then tick it and commit.

The details of each step are in the [plan](docs/superpowers/plans/2026-12-28-cerro-mobile-practice.md). The screens are in the [prototype](docs/prototype/cerro-mobile-prototype.pdf); the page numbers below are its PDF pages.

## Phase 1: Driver, for the demo (16 sessions, by Jan 11)

| | Module | What you build | Prototype page | Done when | Day | Plan task |
|---|---|---|---|---|---|---|
| ✅ | **1. Setup** | Expo app and an empty fake server | | "Hello Cerro" shows, and login works on the server | Dec 29 | 1 |
| ✅ | **2. Fake server** | Made-up data, vehicle check, trips, pickup, delivery | | All server tests pass | Dec 30, Jan 2 | 2, 3, 4 |
| ✅ | **3. Sign in** | Sign-in form, "Sign in as" sheet | 1 | You sign in as Driver | Jan 3 | 5 |
| ✅ | **4. Driver home** | Week numbers, three tiles, bottom bar, lock | 7 | Home shows, and trips are locked | Jan 3 | 6 |
| ✅ | **5. Vehicle check** | Odometer with photo, BLOWBAGETS checklist | 14 | Submitting it unlocks the trips | Jan 4 | 7 |
| ✅ | **6. My trips** | Trip list, Acknowledge, Can't take, PM and DM lists | 8, 9, 10 | You acknowledge a trip and open its PMs | Jan 5 | 8 |
| ✅ | **7. Pickup and delivery** | TN and HWB lists, sliders, form with details, photo and signature | 11, 12 | You finish one pickup and one delivery with proof | Jan 6, 7 | 9, 10 |
| ✅ | **8. History** | Status timeline of a TN or HWB | 30 (customer version) | You see the office steps and your own | Jan 8 | 11 |
| ✅ | **9. Offline and sync** | Saved updates, Sync logs, Settings | 3, 16 | An update made with the server off is sent when it is back on | Jan 9 | 12, 13 |
| ✅ | **10. Extras** | Sync log detail, barcode scan, location, report incident, notifications | 3, 7, 15 | As many as fit | Jan 10 | 14 |
| ⬜ | **11. Demo** | `IDEAS.md`, `README.md`, two rehearsals | | The demo runs twice without a problem | Jan 11 | 15 |

## Why this order

- The **server comes first**, so every screen has data to show.
- Modules 3 to 7 follow the **driver's day**: sign in, check the vehicle, take a trip, pick up, deliver.
- **Offline comes after** the normal flow works, because it saves and resends the same updates.
- **Extras come last**. Any that don't fit move to phase 2.

If module 5 isn't done by **Jan 4**, move module 10 to phase 2.

## After the demo: the other phases

One session is about 2 hours. These counts are estimates; the first modules of phase 1 will show how fast you really go. Each phase gets its own detailed plan just before it starts.

### Phase 2: the rest of the Driver role (about 6 sessions)

| | Module | What you build | Prototype page | Sessions |
|---|---|---|---|---|
| ✅ | **12. Incidents and notifications** | Report incident, the bell and its list (whatever module 10 didn't reach) | 7, 15 | 1 |
| ✅ | **13. Return check and offline screens** | Post-trip vehicle check, "Preparing offline data", update check when the app opens | 5, 6, 14 | 2 |
| ✅ | **14. Signed HWB and labels** | HWB as a PDF with the signature, share, QR labels for each piece | 13 | 2 |
| ✅ | **15. Accounts and dark mode** | Sign-up, forgot and change password, dark mode | 1, 2, 4 | 1 |

### Phase 3: Dispatcher (about 8 sessions)

| | Module | What you build | Prototype page | Sessions |
|---|---|---|---|---|
| ⬜ | **16. Dispatcher server and home** | Data and calls for this role, numbers of the day, "Needs attention" | 17 | 2 |
| ⬜ | **17. Vehicle inspections** | Verify and release the key, or hold the vehicle. The Driver's lock now waits for this. "Back in service" ends a hold *(not in the prototype)* | 20 | 1 |
| ⬜ | **18. Assign trip** | Pick driver, vehicle, time and stops. The trip appears in the Driver's list. Trips list with declined trips and "Change driver or vehicle"; failed stops come back for a second attempt *(not in the prototype)* | 18 | 3 |
| ⬜ | **19. Incidents and live tracking** | Incident list and status; map with made-up positions | 19, 21 | 2 |

### Phase 4: Warehouse (about 11 sessions)

| | Module | What you build | Prototype page | Sessions |
|---|---|---|---|---|
| ⬜ | **20. Warehouse server and home** | Data and calls for this role, numbers of the day | 22 | 2 |
| ⬜ | **21. Cargo acceptance** | Accept picked-up TNs one by one or in bulk, with condition and remarks. The server then makes the HWB | 23 | 2 |
| ⬜ | **22. Scan, load and unload** | Scan and validate; count pieces on and off a truck; confirm a shortage | 24, 25 | 3 |
| ⬜ | **23. Inter-origin transfer** | Two-step form, transfer list, dispatch, receive, transmittal | 26, 27 | 3 |
| ⬜ | **24. Exceptions** | Report damaged or missing cargo, supervisor review | 28 | 1 |

### Phase 5: Customer (about 6 sessions)

| | Module | What you build | Prototype page | Sessions |
|---|---|---|---|---|
| ⬜ | **25. Customer server, home and shipments** | Data and calls for this role, search, list with filters | 29, 31 | 2 |
| ⬜ | **26. Track shipment and proof of delivery** | Arrival time, history, signature and photos from the Driver | 30, 33 | 2 |
| ⬜ | **27. Requests and alerts** | Request a pickup (with destination and receiver; it reaches Dispatcher), ask a question, updates and their settings | 32, 34 | 2 |

### Phase 6: Management (about 6 sessions)

| | Module | What you build | Prototype page | Sessions |
|---|---|---|---|---|
| ⬜ | **28. Management server and dashboard** | Data and calls for this role, numbers and charts | 35 | 3 |
| ⬜ | **29. Approvals** | Approve, reject or return, with remarks | 36 | 1 |
| ⬜ | **30. Billing and alerts** | Receivables and aging, operational alerts | 37, 38 | 2 |

### Finish (about 2 sessions)

| | Module | What you build | Prototype page | Sessions |
|---|---|---|---|---|
| ⬜ | **31. One shipment through all roles** | Follow one shipment from trip to customer, fix what doesn't connect, rehearse | | 2 |

**Total after the demo: about 39 sessions, or 78 hours.** At one session a day from Jan 12, that ends around Feb 19.
