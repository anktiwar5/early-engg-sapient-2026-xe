import type {
  Account,
  Transaction,
  TransactionFormData,
} from "../types/transaction.types";

// Empty base -> same origin, which in dev is proxied to the API by vite.config.ts.
// Set VITE_API_URL to point a production build at the backend directly.
const BASE = import.meta.env.VITE_API_URL ?? "";

// What POST /api/transactions returns on success.
interface PostResult {
  transactionId: string;
  status: string;
}

// The backend's error body: { code, message }, where message is a string for
// most errors but a zod flatten object for validation failures.
interface ErrorBody {
  code?: string;
  message?:
    | string
    | { fieldErrors?: Record<string, string[]>; formErrors?: string[] };
}

function messageFrom(body: ErrorBody, fallback: string): string {
  const { message, code } = body;
  if (typeof message === "string") return message;
  if (message && typeof message === "object") {
    const firstField = Object.values(message.fieldErrors ?? {}).flat()[0];
    if (firstField) return firstField;
    if (message.formErrors && message.formErrors[0])
      return message.formErrors[0];
  }
  return code ?? fallback;
}

export class ApiError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function json<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, init);
  const body: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(
      res.status,
      messageFrom((body ?? {}) as ErrorBody, res.statusText),
    );
  }
  return body as T;
}

// GET /api/customers/accounts/:id  (customerRouter is mounted at /api/customers)
export async function getAccount(accountId: string): Promise<Account> {
  const doc = await json<{ _id: string } & Omit<Account, "id">>(
    `/api/customers/accounts/${accountId}`,
  );
  const { _id, ...rest } = doc;
  return { id: _id, ...rest };
}

// GET /api/transactions/:accountId
export async function getTransactions(
  accountId: string,
): Promise<Transaction[]> {
  const docs = await json<Array<{ _id: string } & Omit<Transaction, "id">>>(
    `/api/transactions/${accountId}`,
  );
  return docs.map(({ _id, ...rest }) => ({ id: _id, ...rest }));
}

export async function postTransaction(
  data: TransactionFormData,
  idempotencyKey: string,
): Promise<PostResult> {
  return json<PostResult>("/api/transactions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Idempotency-Key": idempotencyKey,
    },
    body: JSON.stringify(data),
  });
}
