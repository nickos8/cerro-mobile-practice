# Instructions for AI assistants (Claude, Copilot, Codex, Gemini, etc.)

Read this file first, then `PROGRESS.md`, then the design doc in `docs/superpowers/specs/`.

## What this repo is

A **practice** version of "Cerro Mobile", a field app (drivers, warehouse) for the company's logistics/forwarder system "Cerro" (web: "Cerro v5"). The developer's senior assigned it to learn the Cerro flow and bring ideas to the real project. The code will **not** be reused in the company codebase.

- Demo to the senior: second week of January 2027, on an Android emulator, with the code open.
- Stack: React Native (Expo, **JavaScript**, not TypeScript) + a Node/Express fake API in `mock-server/`.
- Scope: the full prototype, all five roles. Driver first, for the January demo; then the rest of Driver, Dispatcher, Warehouse, Customer, Management. Build order: `ROADMAP.md`. Full details: `docs/superpowers/specs/2026-12-26-cerro-mobile-practice-design.md`.

## Rules you must follow

1. **Do not write app code files.** Show code in chat; the developer types it in to learn. Docs (like this file) are fine.
   - Exception, confirmed by the developer on 2026-12-28: the AI writes the **test files** (fake server endpoints + offline queue only, run with `npm test`).
2. **No real data.** No real client, consignee, staff name, phone number or address, including from the company's prototype PDF or design canvas. Invent everything ("Sample Trading", "Demo Store"). `docs/prototype/` holds a cleaned copy of the prototype; never add the original files.
3. **Never connect to the real Cerro API or web app.** It is production. Use only `mock-server/`.
4. **No company code** copied into this repo.
5. **Keep this repo private.** Never make it public.
6. **The project lives on the Windows drive**, `C:\dev\cerro-mobile-practice`. Claude Code and `git` run in WSL, from `/mnt/c/dev/cerro-mobile-practice`. `node`, `npm`, `npx`, Expo, the fake server and the tests run only on **Windows, through PowerShell** (`powershell.exe -NoProfile -Command "..."` when the AI runs one). Never run `npm` or `npx` directly in WSL. If the folder starts with `/home`, stop and follow step 0 of `docs/SETUP.md`. The Android emulator reaches the laptop at `10.0.2.2`.
7. Explain simply (Feynman style) when the developer is confused. Ask one question at a time.

## Workflow being used

The "superpowers" skills (Claude Code plugin): brainstorming, then writing-plans, then building. If your tool has no such skills, follow the same order by hand: finish and approve the design, then write a step-by-step plan, then build.

## Related repo

`cerro_docs` (separate repo by the same developer) holds study notes on the real Cerro web system: glossary, roles, main flow, modules, data model, API notes (`09-shared-api.md`), open questions (`99-questions.md`). The design doc refers to it by file name.
