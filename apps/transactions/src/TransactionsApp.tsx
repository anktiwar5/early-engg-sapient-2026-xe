import React, { useCallback, useEffect, useState } from "react";
import { TransactionForm } from "./components/TransactionForm";
import { TransactionList } from "./components/TransactionList";
import { useTransaction } from "./hooks/useTransaction";
import { getTransactions } from "./lib/api";
import type { ApiResponse, Transaction } from "./types/transaction.types";

// The account the screen operates on. Point this at a real _id from your
// `accounts` collection (mongosh: db.accounts.find()) before running.
const DEMO_ACCOUNT_ID = "6a952fb2dc4361fc011ab7b8";

export const TransactionsApp: React.FC = () => {
  const [history, setHistory] = useState<ApiResponse<Transaction[]>>({
    data: [],
    error: null,
    loading: true,
  });

  const load = useCallback(async () => {
    setHistory((s) => ({ ...s, loading: true }));
    try {
      const transactions = await getTransactions(DEMO_ACCOUNT_ID);
      setHistory({ data: transactions, error: null, loading: false });
    } catch (err) {
      setHistory({
        data: [],
        error:
          err instanceof Error ? err.message : "Failed to load transactions",
        loading: false,
      });
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  // Balance shown by the form on a posted transaction comes from the status
  // itself; the list refreshes here once a transaction goes through.
  const { status, submit } = useTransaction(DEMO_ACCOUNT_ID, {
    onPosted: load,
  });

  return (
    <div style={{ maxWidth: 800, margin: "0 auto", padding: 24 }}>
      <h1>Meridian — Transactions</h1>

      <TransactionForm
        accountId={DEMO_ACCOUNT_ID}
        onSubmit={submit}
        status={status}
      />
      <hr />

      {history.loading && history.data.length === 0 && <p>Loading…</p>}
      {history.error && <p style={{ color: "red" }}>{history.error}</p>}
      <TransactionList transactions={history.data} />
    </div>
  );
};
