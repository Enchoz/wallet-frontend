# Frontend implementation steps

Level 1 React client for the Mini Wallet API. The screen contract is `docs/plan/05-frontend-plan.md` in the exercise workspace. This file is the slice order for `wallet-frontend`. Each slice is one conventional commit and leaves `npm test` and `npm run build` green.

The app is Vite, React, and TypeScript. There is no login, no global store, and no CSS framework. One stylesheet is enough for the walkthrough.

## Decisions locked before coding

These follow the API contract and the frontend plan.

- One page. `wallet === null` is Home. A wallet object is the open wallet. React Router is not used.
- The API base URL is `import.meta.env.VITE_API_BASE_URL`, default `http://localhost:8080`, with a trailing slash stripped. Vite reads env vars when the dev server starts.
- `request` sends `Content-Type: application/json`. It sends `Idempotency-Key` only when the caller passes one. A non-2xx body becomes `{ status, code, message, fields }`. A network failure becomes `{ status: 0, code: "NETWORK", message: "Could not reach the wallet API.", fields: [] }`.
- Money and card last-4 are text inputs. Amount must match `/^\d+(\.\d{1,2})?$/` and be greater than 0. Card must be four digits. Merchant is required on debit. Those checks are convenience. The server stays the source of truth, and its errors still render.
- Each form has its own `inFlight` flag. The handler returns immediately when the flag is set, and the button is disabled. The flag clears in `finally`.
- The idempotency key is created on Fund or Debit click and stored in a ref with the exact JSON body. It is not created inside `fetch`. Status `0` or `>= 500` keeps the key, and the same button retries that body. Any other response, including `201` and `422`, clears it. Editing amount, description, merchant, or card clears it so the next click is a new submission.
- After a successful fund or debit, the screen shows `balanceAfter` immediately, then reloads `GET /api/wallets/{id}` and the history. A failed reload is not presented as a failed payment, and it does not reuse the movement key.
- History Level 1 is the array the server returns, in that order. The client also accepts a Level 2 page object and renders `items`, without Previous / Next controls. Those controls stay out of scope until pagination is a product requirement.

## Step 1 — Scaffold

**Commit:** `chore: scaffold the vite react app`

Vite, React, TypeScript, ESLint, and Vitest. Strict compiler options. A root component that only renders the page title. `.gitignore` excludes `node_modules`, `dist`, and local env files.

Done when `npm run build` produces `dist`.

## Step 2 — Create a wallet and open one by username

**Commit:** `feat: create a wallet and open one by username`

- `src/api/client.ts` and `src/api/wallets.ts` for create, get by id, and get by username.
- Home: create form (username, full name) and open form (username). Errors render above the form that failed: `message`, then `fields` when the list is not empty.
- Submit sets that form’s `inFlight` flag and disables its button.
- Opening a wallet shows id, username, full name, balance, and currency, plus a control that returns to Home.

Done when both forms call the API, a second click is ignored while the request is in flight, and a down API shows the network error instead of a blank failure.

## Step 3 — Balance, fund, and debit

**Commit:** `feat: show balance and fund or debit with idempotency keys`

- Fund form: amount, optional description.
- Debit form: amount, merchant, card last 4, optional description.
- Client checks for amount, card, and merchant run before a key is minted.
- Key retention follows the rules above. A held key shows that the next submit retries the same request.
- Success writes `balanceAfter` onto the open wallet, clears the form and the key, then reloads the wallet.

Done when a network or `5xx` failure retries with the same key and body, an edit or a `4xx`/`422` starts a new key, and the button cannot double-submit.

## Step 4 — History and API errors on the wallet

**Commit:** `feat: show transaction history and api errors`

- Load `GET /api/wallets/{id}/transactions` when the wallet opens and after every successful fund or debit.
- Render server order: type, amount, balance after, description, and for debits the merchant and card.
- History failures render with the same error shape as the forms. Reloading history is separate from retrying a fund or debit.

Done when a fund or debit appears in the list after the follow-up load, newest row first as the server sent it.

## Step 5 — How to point the app at the API

**Commit:** `docs: explain how to point the app at the api`

`.env.example` sets `VITE_API_BASE_URL=http://localhost:8080`. The README states the Node version, `npm install`, `npm run dev`, the default origin, that changing the variable retargets the app, and that the dev server must be restarted after a change. It also states that the backend must already be running and must allow the Vite origin.

## Not in these steps

Login, React Router, a state library, a component library, transfer, pagination controls, and the daily debit limit. Those are outside Level 1 or listed as later work in the exercise plan.
