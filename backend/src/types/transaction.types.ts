import { ObjectId } from "mongodb";

export type TransactionType = "deposit" | "withdrawal" | "transfer";
export type TransactionStatus = "idle" | "posted" | "reversed" | "failed";

export interface TransactionDocument {
  _id?: ObjectId;
  accountId: string;
  type: TransactionType;
  amount: number;
  status: TransactionStatus;
  idempotencyKey: string;
  description?: string;
  toAccountId?: string;
  createdAt: Date;
}

export interface CreateTransactionRequest {
  accountId: string;
  type: TransactionType;
  amount: number;
  description?: string;
  toAccountId?: string;
}
