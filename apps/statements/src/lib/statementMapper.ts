import { TransactionDTO, StatementRow } from '../types/statement.types';

// A deposit adds to the balance; a withdrawal or transfer takes from it.
function signed(tx: TransactionDTO): number {
  return tx.type === 'deposit' ? tx.amount : -tx.amount;
}

// Pure: one transaction + the balance standing after it -> one printable row.
export function mapTransactionToRow(tx: TransactionDTO, balanceAfter: number): StatementRow {
  const displayDate = new Date(tx.createdAt).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const signedAmount = signed(tx);
  const displayAmount = `${signedAmount >= 0 ? '+' : '-'}₹${Math.abs(signedAmount).toFixed(2)}`;

  return { ...tx, displayDate, signedAmount, displayAmount, balance: balanceAfter };
}

// The transactions endpoint returns newest first and carries no per-row balance,
// so walk back from the account's current balance to reconstruct one.
export function buildStatementRows(
  txns: TransactionDTO[],
  closingBalance: number,
): StatementRow[] {
  let running = closingBalance;
  return txns.map((tx) => {
    const row = mapTransactionToRow(tx, running);
    running -= row.signedAmount;
    return row;
  });
}
