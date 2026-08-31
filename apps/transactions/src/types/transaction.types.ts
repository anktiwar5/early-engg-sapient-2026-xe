// Domain + UI-status types for the transaction screen.
//
// These mirror what the branch-02 Express API actually sends. Money is a plain
// rupee number (the backend stores `balance` / `amount` in INR); the ₹ sign and
// the decimal point only appear in the display layer.

export type AccountType = 'savings' | 'current';
export type TransactionType = 'deposit' | 'withdrawal' | 'transfer';
export type PostingStatus = 'posted' | 'reversed' | 'failed';

export interface Account {
  id: string; // Mongo _id, hex string
  customerId: string;
  type: AccountType;
  balance: number; // INR
  currency: 'INR';
  createdAt: string; // ISO
}

export interface Transaction {
  id: string;
  accountId: string;
  type: TransactionType;
  amount: number; // INR
  status: PostingStatus;
  description?: string;
  createdAt: string; // ISO
}

// The fields a teller fills in. `amount` is what they typed, in rupees.
export interface TransactionFormData {
  accountId: string;
  type: TransactionType;
  amount: number;
  description?: string;
}

// Consistent envelope for the client-side load state of any API call.
export interface ApiResponse<T> {
  data: T;
  error: string | null;
  loading: boolean;
}

// Discriminated union — `kind` is the discriminant. `posted` is the only variant
// that carries a transaction id and the refreshed balance. Add a variant here and
// getStatusMessage() stops compiling until it has a branch for it.
export type TransactionStatus =
  | { kind: 'idle' }
  | { kind: 'submitting' }
  | { kind: 'posted'; transactionId: string; newBalance: number }
  | { kind: 'failed'; reason: string };
