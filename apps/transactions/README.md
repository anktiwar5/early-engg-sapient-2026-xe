# Meridian — Transactions

Transaction entry screen. React 18 + TypeScript 5 (strict), Vite. No component or
state libraries. Talks to the branch-02 Express API over real MongoDB — no mock,
no seeded data.

## Run

Start the backend (needs MongoDB on `mongodb://localhost:27017`):

    npm run dev:backend        # from the repo root -> http://localhost:4000

Then this app:

    npm run dev:transactions   # from the repo root -> http://localhost:3002

The Vite dev server proxies `/api` to `http://localhost:4000` (see
`vite.config.ts`; override with `API_PROXY_TARGET`). For a production build set
`VITE_API_URL` to the backend origin.

### Point it at an account

`src/TransactionsApp.tsx` has one constant to edit:

    const DEMO_ACCOUNT_ID = '6a952fb2dc4361fc011ab7b8';

Set it to an `_id` from your `accounts` collection (`mongosh`:
`db.accounts.find({}, { _id: 1 })`). The screen loads that account's balance and
history on mount, and re-reads both after every posted transaction.

## Where each technique is

| Technique | File |
|---|---|
| Domain types + generic `ApiResponse<T>` | `src/types/transaction.types.ts` |
| `TransactionStatus` discriminated union (`kind` discriminant) | `src/types/transaction.types.ts` |
| Exhaustive `switch` + `never` guard | `src/utils/statusMessage.ts` |
| `TransactionForm` — reads `status`, emits `TransactionFormData` | `src/components/TransactionForm.tsx` |
| `useTransaction` — submit lifecycle, native `fetch`, `Idempotency-Key` per attempt | `src/hooks/useTransaction.ts` |
| Typed API boundary (`_id` -> `id` mapping, error-body parsing) | `src/lib/api.ts` |
| `React.memo` row + `useCallback` handler | `src/components/TransactionList.tsx` |

## Notes

- The backend stores money in rupees (`balance`, `amount`), so the app works in
  rupees end to end. `src/utils/money.ts` is the only place `₹` or a decimal
  point appears.
- `POST /api/transactions` doesn't return the new balance, so `useTransaction`
  re-reads the account after a successful post to fill in `newBalance`.
- Double-submit protection is the backend's: each attempt sends an
  `Idempotency-Key`. The key is reused if a failed submit is retried and rotated
  once a transaction posts, so a retried request is de-duplicated server-side
  while a genuinely new one is not.
- Adding a status variant: add the member to `TransactionStatus` and one `case`
  to `getStatusMessage`. Until the `case` exists the `const rest: never = status`
  line fails to compile.
- No `any`, no `@ts-ignore`. The only assertion is `e.target.value as
  TransactionType` on the `<select>`, whose options are exactly that union.
