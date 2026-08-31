// Wire shape of a row from GET /api/transactions/:accountId (branch-02 backend).
export interface TransactionDTO {
  _id: string;
  accountId: string;
  type: 'deposit' | 'withdrawal' | 'transfer';
  amount: number;
  status: string;
  description: string | null;
  createdAt: string; // ISO
}

// Mapped type: copy every field of TransactionDTO, then add the fields the
// statement view needs. Adding a field to TransactionDTO carries through here for
// free; the intersection is what makes the row printable.
export type StatementRow = {
  [K in keyof TransactionDTO]: TransactionDTO[K];
} & {
  displayDate: string; // "05 Aug 2026"
  signedAmount: number; // + money in, - money out
  displayAmount: string; // "+₹1,200.00" / "-₹500.00"
  balance: number; // running balance after this transaction
};
