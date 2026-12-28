# Roadmap

Build one module at a time, from top to bottom. A module is done when you can do its "Done when" on the emulator, or when `npm test` passes for the server ones. Then tick it and commit.

The details of each step are in the [plan](docs/superpowers/plans/2026-12-28-cerro-mobile-practice.md). The screens are in the [prototype](docs/prototype/cerro-mobile-prototype.pdf); the page numbers below are its PDF pages.

| | Module | What you build | Prototype page | Done when | Day | Plan task |
|---|---|---|---|---|---|---|
| ⬜ | **1. Setup** | Expo app and an empty fake server | | "Hello Cerro" shows, and login works on the server | Dec 29 | 1 |
| ⬜ | **2. Fake server** | Made-up data, vehicle check, trips, pickup, delivery | | All server tests pass | Dec 30, Jan 2 | 2, 3, 4 |
| ⬜ | **3. Sign in** | Sign-in form, "Sign in as" sheet | 1 | You sign in as Driver | Jan 3 | 5 |
| ⬜ | **4. Driver home** | Week numbers, three tiles, bottom bar, lock | 7 | Home shows, and trips are locked | Jan 3 | 6 |
| ⬜ | **5. Vehicle check** | Odometer with photo, BLOWBAGETS checklist | 14 | Submitting it unlocks the trips | Jan 4 | 7 |
| ⬜ | **6. My trips** | Trip list, Acknowledge, Can't take, PM and DM lists | 8, 9, 10 | You acknowledge a trip and open its PMs | Jan 5 | 8 |
| ⬜ | **7. Pickup and delivery** | TN and HWB lists, sliders, form with details, photo and signature | 11, 12 | You finish one pickup and one delivery with proof | Jan 6, 7 | 9, 10 |
| ⬜ | **8. History** | Status timeline of a TN or HWB | 28 (customer version) | You see the office steps and your own | Jan 8 | 11 |
| ⬜ | **9. Offline and sync** | Saved updates, Sync logs, Settings | 3, 16 | An update made with the server off is sent when it is back on | Jan 9 | 12, 13 |
| ⬜ | **10. Extras** | Sync log detail, barcode scan, location, report incident, notifications | 3, 7, 15 | As many as fit | Jan 10 | 14 |
| ⬜ | **11. Demo** | `IDEAS.md`, `README.md`, two rehearsals | | The demo runs twice without a problem | Jan 11 | 15 |

## Why this order

- The **server comes first**, so every screen has data to show.
- Modules 3 to 7 follow the **driver's day**: sign in, check the vehicle, take a trip, pick up, deliver.
- **Offline comes after** the normal flow works, because it saves and resends the same updates.
- **Extras come last**, so they are the first to drop if time runs out.

If module 5 isn't done by **Jan 4**, skip module 10.
