import React, { memo, useCallback, useState } from 'react';
import { Transaction } from '../types/transaction.types';
import { formatInr } from '../utils/money';

interface TransactionRowProps {
  transaction: Transaction;
  isSelected: boolean;
  onClick: (id: string) => void;
}

const TransactionRow = memo(({ transaction, isSelected, onClick }: TransactionRowProps) => (
  <tr
    onClick={() => onClick(transaction.id)}
    style={{ cursor: 'pointer', background: isSelected ? '#eef' : undefined }}
  >
    <td>{new Date(transaction.createdAt).toLocaleDateString('en-IN')}</td>
    <td>{transaction.type}</td>
    <td style={{ textAlign: 'right' }}>{formatInr(transaction.amount)}</td>
    <td>{transaction.description || '—'}</td>
    <td>{isSelected ? 'Selected' : ''}</td>
  </tr>
));

TransactionRow.displayName = 'TransactionRow';

interface Props {
  transactions: Transaction[];
}

// React.memo on the row is not enough on its own: the parent passes each row an
// onClick, and a new arrow function every render reads as a changed prop, so
// every row re-renders anyway unless the handler identity is held stable.
export const TransactionList: React.FC<Props> = ({ transactions }) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const handleSelect = useCallback((id: string) => {
    setSelectedId((current) => (current === id ? null : id));
  }, []);

  return (
    <table aria-label="Transaction history">
      <thead>
        <tr>
          <th>Date</th>
          <th>Type</th>
          <th>Amount</th>
          <th>Description</th>
          <th />
        </tr>
      </thead>
      <tbody>
        {transactions.map((tx) => (
          <TransactionRow
            key={tx.id}
            transaction={tx}
            isSelected={tx.id === selectedId}
            onClick={handleSelect}
          />
        ))}
      </tbody>
    </table>
  );
};
