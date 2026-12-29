# File structure when everything is built

Driver files come first (phase 1). The other roles are added in their own phases, see `ROADMAP.md`. Names for phases 2 to 6 may still change a little when we get there.

In file names, `[id]` means the value changes: `history/[type]/[id].js` is one screen that shows any TN or HWB. `(tabs)` groups the screens in the bottom bar.

```
cerro-mobile-practice/
│
├── app/                               SCREENS: one file = one screen
│   ├── _layout.js                     wraps every screen: font, data, login check
│   ├── index.js                       sends you to sign-in or your role's home
│   ├── sign-in.js                     email, password, "Sign in as" sheet
│   ├── sign-up.js                     create an account
│   ├── forgot-password.js             ask for a reset
│   ├── change-password.js             opened from Settings
│   ├── sync-logs.js                   waiting, sent and failed updates
│   ├── history/
│   │   └── [type]/[id].js             status timeline of a TN or HWB
│   ├── hwb/
│   │   └── [id].js                    signed HWB: view, share, print
│   │
│   ├── driver/
│   │   ├── _layout.js                 lets only the Driver role in
│   │   ├── (tabs)/
│   │   │   ├── _layout.js             bottom bar: Home, Scan, Settings
│   │   │   ├── index.js               home: week numbers, tiles, lock
│   │   │   ├── scan.js                scan a TN or HWB
│   │   │   └── settings.js            sync logs, dark mode, sign out
│   │   ├── vehicle-check.js           odometer and BLOWBAGETS, before and after
│   │   ├── trips.js                   trip list, Acknowledge, Can't take
│   │   ├── manifests/
│   │   │   └── [tripId]/[type].js     PMs or DMs of one trip
│   │   ├── manifest/
│   │   │   └── [type]/[id].js         TNs or HWBs of one manifest, sliders
│   │   ├── update/
│   │   │   └── [type]/[id].js         details, photo, signature
│   │   ├── labels/
│   │   │   └── [id].js                QR labels, one per piece
│   │   ├── report-incident.js         type, what happened, photos
│   │   ├── notifications.js           new trips, checks, announcements
│   │   └── start.js                   update check, gets today's data ready
│   │
│   ├── dispatcher/
│   │   ├── _layout.js                 lets only the Dispatcher role in
│   │   ├── (tabs)/
│   │   │   ├── _layout.js             bottom bar: Home, + (assign trip), Settings
│   │   │   ├── index.js               home: numbers, "Needs attention"
│   │   │   └── settings.js
│   │   ├── inspections.js             verify and release key, or hold
│   │   ├── assign-trip.js             driver, vehicle, time, stops
│   │   ├── incidents.js               open and resolved incidents
│   │   └── live-tracking.js           map and vehicle list
│   │
│   ├── warehouse/
│   │   ├── _layout.js                 lets only the Warehouse role in
│   │   ├── (tabs)/
│   │   │   ├── _layout.js             bottom bar: Home, Scan, Settings
│   │   │   ├── index.js               home: numbers, "Needs attention"
│   │   │   ├── scan.js                scan and validate: receive, process, move
│   │   │   └── settings.js
│   │   ├── cargo-acceptance.js        accept picked-up TNs, one or many
│   │   ├── loading.js                 count pieces on and off a truck
│   │   ├── transfers/
│   │   │   ├── index.js               transfer list: dispatch, receive
│   │   │   └── new.js                 pick HWBs, then manifest details
│   │   └── exceptions.js              damaged or missing, supervisor review
│   │
│   ├── customer/
│   │   ├── _layout.js                 lets only the Customer role in
│   │   ├── (tabs)/
│   │   │   ├── _layout.js             bottom bar: Home, Shipments, Requests, Alerts
│   │   │   ├── index.js               home: search, numbers, shipments
│   │   │   ├── shipments.js           list with filters
│   │   │   ├── requests.js            new request, my requests
│   │   │   └── alerts.js              updates and which ones to get
│   │   ├── track/
│   │   │   └── [hwbId].js             map, arrival time, history
│   │   └── proof/
│   │       └── [hwbId].js             signature and photos
│   │
│   └── management/
│       ├── _layout.js                 lets only the Management role in
│       └── (tabs)/
│           ├── _layout.js             bottom bar: Dashboard, Approvals, Billing, Alerts
│           ├── index.js               dashboard: numbers and charts
│           ├── approvals.js           approve, reject, return
│           ├── billing.js             receivables, billed, collected
│           └── alerts.js              delays, incidents, vehicles on hold
│
├── src/                               CODE THE SCREENS SHARE
│   ├── api/                           calls to the server
│   │   ├── client.js                  Axios, base URL, token
│   │   ├── queryClient.js             keeps loaded data and refreshes it
│   │   ├── submitUpdate.js            one door for updates that work offline
│   │   ├── auth.js                    sign in, sign up, passwords
│   │   ├── trips.js                   list, acknowledge, decline, assign
│   │   ├── vehicleCheck.js            send, verify, hold
│   │   ├── pickup.js                  accept or fail a TN
│   │   ├── delivery.js                deliver or fail an HWB
│   │   ├── history.js                 timeline of a TN or HWB
│   │   ├── notifications.js           list, mark as read
│   │   ├── incidents.js               report, take, resolve
│   │   ├── tracking.js                vehicle positions
│   │   ├── cargo.js                   accept cargo, scan and validate
│   │   ├── loading.js                 load and unload pieces
│   │   ├── transfers.js               create, dispatch, receive
│   │   ├── exceptions.js              report, close
│   │   ├── shipments.js               customer's shipments and proof
│   │   ├── requests.js                customer's requests
│   │   ├── dashboard.js               management numbers
│   │   ├── approvals.js               list, decide
│   │   ├── billing.js                 receivables
│   │   └── alerts.js                  customer and management alerts
│   │
│   ├── components/                    pieces used on many screens
│   │   ├── Button.js
│   │   ├── Screen.js                  teal top bar with back arrow, page, footer
│   │   ├── Input.js                   text box
│   │   ├── TextField.js               text box joined to a form
│   │   ├── Choice.js                  pick one of a few
│   │   ├── Row.js                     lines with a link, switch or fact
│   │   ├── Toast.js                   short message that goes away
│   │   ├── DoneBanner.js              "Pickup successful"
│   │   ├── DocumentScreen.js          shows a paper, share and print
│   │   ├── CameraModal.js             camera, and asking permission
│   │   ├── Tabs.js                    "Pending · 4 / Completed · 2"
│   │   ├── Sheet.js                   panel that slides up
│   │   ├── StatusBadge.js             Ready, In progress, Failed...
│   │   ├── ProgressCard.js            trip or manifest with a bar
│   │   ├── StatTile.js                one number with a label
│   │   ├── PhotoField.js              take or retake a photo
│   │   ├── SignatureField.js          sign with a finger
│   │   ├── SlideToConfirm.js          slider for success or failure
│   │   ├── Scanner.js                 type or scan a TN or HWB
│   │   ├── MapView.js                 simple drawn map
│   │   ├── BarChart.js
│   │   └── LineChart.js
│   │
│   ├── constants/
│   │   ├── statuses.js                the 14 Cerro statuses
│   │   ├── blowbagets.js              the 10 checklist items
│   │   ├── incidents.js               types of incident
│   │   ├── manifestTypes.js           words and failure reasons for pickup, delivery
│   │   ├── formRules.js               rules for email and password
│   │   └── roles.js                   the five roles and their home screens
│   │
│   ├── documents/                     papers, written as HTML
│   │   ├── html.js                    the page around them
│   │   ├── hwb.js                     the signed HWB
│   │   └── labels.js                  QR labels
│   │
│   ├── offline/
│   │   ├── queue.js                   rules: save, send, retry
│   │   ├── sqliteStorage.js           keeps the queue on the phone
│   │   ├── tripView.js                shows waiting updates in the lists
│   │   └── index.js                   joins queue, storage and API
│   │
│   ├── store/
│   │   ├── session.js                 token, user, role
│   │   ├── prefs.js                   dark mode and other choices
│   │   └── toast.js                   text of the short message
│   │
│   ├── theme.js                       light and dark colours
│   │
│   └── utils/
│       ├── dates.js                   "Today, 1:30 PM"
│       ├── words.js                   counts, phone numbers, joining text
│       ├── names.js                   a name's initials
│       ├── location.js                where a delivery happened
│       ├── feedback.js                beep and vibration
│       ├── useDiscardGuard.js         "Discard changes?"
│       └── useServerForm.js           form that shows the server's errors
│
├── mock-server/                       THE FAKE CERRO API
│   ├── server.js                      starts on port 3000
│   ├── package.json                   the server's own packages
│   ├── data.json                      made when it runs, not in git
│   ├── src/
│   │   ├── app.js                     puts the routes together
│   │   ├── store.js                   loads and saves data.json
│   │   ├── auth.js                    checks the token and role
│   │   ├── check.js                   checks what the app sent
│   │   ├── dates.js                   days counted from today
│   │   ├── tripRules.js               when a trip is ready or done
│   │   └── routes/
│   │       ├── auth.js
│   │       ├── trips.js
│   │       ├── vehicleChecks.js
│   │       ├── pickup.js
│   │       ├── delivery.js
│   │       ├── history.js
│   │       ├── notifications.js
│   │       ├── incidents.js
│   │       ├── tracking.js
│   │       ├── cargo.js
│   │       ├── loading.js
│   │       ├── transfers.js
│   │       ├── exceptions.js
│   │       ├── shipments.js
│   │       ├── requests.js
│   │       ├── dashboard.js
│   │       ├── approvals.js
│   │       ├── billing.js
│   │       ├── alerts.js
│   │       └── mock.js                reset the demo data
│   ├── seed/
│   │   ├── seed.js                    trips, PMs, DMs; puts it all together
│   │   ├── users.js                   the accounts from the prototype
│   │   ├── shipments.js               companies and addresses of TNs, HWBs
│   │   ├── history.js                 status steps of TNs and HWBs
│   │   ├── worstCase.js               hard test data, see localhost:3000/mock
│   │   ├── warehouse.js               transfers, exceptions
│   │   └── management.js              sales, approvals, billing
│   └── tests/                         written by Claude
│       ├── account.test.js            sign up, passwords
│       ├── auth.test.js
│       ├── data.test.js
│       ├── testData.test.js           switching the test data
│       ├── trips.test.js
│       ├── updates.test.js            pickup and delivery
│       ├── dispatcher.test.js
│       ├── warehouse.test.js
│       ├── customer.test.js
│       └── management.test.js
│
├── tests/
│   └── offline/
│       ├── queue.test.js              written by Claude
│       ├── words.test.js              written by Claude
│       └── tripView.test.js           written by Claude
│
├── assets/                            app icon and splash image
│
├── docs/
│   ├── STRUCTURE.md                   this tree
│   ├── prototype/                     cleaned PDF and HTML
│   └── superpowers/
│       ├── specs/                     the design
│       └── plans/                     one plan per phase
│
├── app.json                           app name, icon, permissions
├── package.json                       packages and npm commands
├── package-lock.json                  exact versions, made by npm
├── babel.config.js                    lets NativeWind read className
├── metro.config.js                    bundles the app
├── tailwind.config.js                 colours and font
├── global.css                         loads Tailwind
├── .gitignore                         files git must skip
├── AGENTS.md                          rules for AI assistants
├── CLAUDE.md                          points to AGENTS.md
├── PROGRESS.md                        where we are now
├── ROADMAP.md                         modules in order
├── README.md                          how to start it
└── IDEAS.md                           your ideas for the real app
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
