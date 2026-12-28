# File structure when everything is built

Driver files come first (phase 1). The other roles are added in their own phases, see `ROADMAP.md`. Names for phases 2 to 6 may still change a little when we get there.

```
cerro-mobile-practice/
├── app/                              SCREENS: one file = one screen
│   ├── _layout.js                    font, data and login setup around every screen
│   ├── index.js                      sends you to sign-in or to your role's home
│   ├── sign-in.js                    form and "Sign in as" sheet
│   ├── sign-up.js
│   ├── forgot-password.js
│   ├── change-password.js
│   ├── sync-logs.js                  used by Driver and Warehouse
│   ├── history/[type]/[id].js        status timeline of a TN or HWB
│   ├── hwb/[id].js                   signed HWB, share and print
│   │
│   ├── driver/
│   │   ├── (tabs)/                   bottom bar
│   │   │   ├── _layout.js
│   │   │   ├── index.js              home
│   │   │   ├── scan.js
│   │   │   └── settings.js
│   │   ├── vehicle-check.js
│   │   ├── trips.js
│   │   ├── manifests/[tripId]/[type].js    list of PMs or DMs
│   │   ├── manifest/[type]/[id].js         one PM or DM
│   │   ├── update/[type]/[id].js           details, photo, signature
│   │   ├── labels/[trnId].js               QR labels
│   │   ├── report-incident.js
│   │   ├── notifications.js
│   │   └── offline-download.js
│   │
│   ├── dispatcher/
│   │   ├── (tabs)/                   _layout.js, index.js, settings.js
│   │   ├── inspections.js
│   │   ├── assign-trip.js
│   │   ├── incidents.js
│   │   └── live-tracking.js
│   │
│   ├── warehouse/
│   │   ├── (tabs)/                   _layout.js, index.js, scan.js, settings.js
│   │   ├── cargo-acceptance.js
│   │   ├── loading.js                loading and unloading
│   │   ├── transfers/index.js        transfer list
│   │   ├── transfers/new.js          two-step form
│   │   └── exceptions.js
│   │
│   ├── customer/
│   │   ├── (tabs)/                   _layout.js, index.js, shipments.js, requests.js, alerts.js
│   │   ├── track/[hwbId].js
│   │   └── proof/[hwbId].js
│   │
│   └── management/
│       └── (tabs)/                   _layout.js, index.js, approvals.js, billing.js, alerts.js
│
├── src/                              CODE THE SCREENS SHARE
│   ├── api/                          every call to the server, one file per topic
│   │   ├── client.js                 Axios, base URL, token
│   │   ├── submitUpdate.js           the one door for updates that must work offline
│   │   ├── auth.js  trips.js  vehicleCheck.js  pickup.js  delivery.js  history.js
│   │   ├── incidents.js  tracking.js                         Driver, Dispatcher
│   │   ├── cargo.js  loading.js  transfers.js  exceptions.js     Warehouse
│   │   ├── shipments.js  requests.js                             Customer
│   │   └── dashboard.js  approvals.js  billing.js  alerts.js     Management
│   ├── components/                   Button, Header, Tabs, Sheet, StatusBadge, ProgressCard,
│   │                                 PhotoField, SignatureField, SlideToConfirm, CodeInput, Chart
│   ├── constants/                    statuses.js, reasons.js, blowbagets.js
│   ├── offline/                      queue.js, sqliteStorage.js, index.js
│   └── store/                        session.js, theme.js
│
├── mock-server/                      THE FAKE CERRO API
│   ├── server.js                     starts on port 3000
│   ├── src/
│   │   ├── app.js                    puts the routes together
│   │   ├── store.js                  loads and saves the data
│   │   └── routes/                   same topics as src/api/, plus mock.js for the demo reset
│   ├── seed/                         made-up data
│   ├── tests/                        server tests, written by the AI
│   └── data.json                     created when it runs, not in git
│
├── tests/offline/                    queue tests, written by the AI
├── assets/                           icon and splash image
├── docs/                             design, plan, prototype, this file
├── app.json  babel.config.js  metro.config.js  tailwind.config.js  global.css  package.json
├── AGENTS.md  CLAUDE.md  PROGRESS.md  ROADMAP.md
└── README.md  IDEAS.md
```

## Where does a new file go?

- Is it a **screen**? `app/`, in the folder of its role. Used by more than one role? Directly in `app/`.
- Does it **call the server**? `src/api/`. Screens never call Axios themselves.
- Is it a **piece of a screen used twice**? `src/components/`.
- Is it the **server's answer** to a call? `mock-server/src/routes/`, in the file with the same topic.

## One example: accepting a pickup

```
app/driver/update/[type]/[id].js    the driver taps Submit
  → src/api/pickup.js               builds the request
  → src/api/submitUpdate.js         puts it in the queue
  → src/offline/queue.js            saves it, then sends it
  → mock-server/src/routes/pickup.js    checks it and changes the status
```
