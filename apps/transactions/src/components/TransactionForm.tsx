import React, { useState } from 'react';
import type {
  TransactionFormData,
  TransactionStatus,
  TransactionType,
} from '../types/transaction.types';
import { getStatusMessage } from '../utils/statusMessage';
import { formatInr } from '../utils/money';

interface Props {
  accountId: string;
  onSubmit: (data: TransactionFormData) => void;
  status: TransactionStatus;
}

const TYPES: TransactionType[] = ['deposit', 'withdrawal', 'transfer'];

export const TransactionForm: React.FC<Props> = ({ accountId, onSubmit, status }) => {
  const [type, setType] = useState<TransactionType>('deposit');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');

  const isSubmitting = status.kind === 'submitting';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const value = parseFloat(amount);
    if (isNaN(value) || value <= 0) return;

    onSubmit({
      accountId,
      type,
      amount: value,
      description: description.trim() || undefined,
    });
  };

  return (
    <div>
      <form onSubmit={handleSubmit} aria-label="Transaction form">
        <div>
          <label htmlFor="tx-type">Type</label>{' '}
          <select
            id="tx-type"
            value={type}
            onChange={(e) => setType(e.target.value as TransactionType)}
          >
            {TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="tx-amount">Amount (INR)</label>{' '}
          <input
            id="tx-amount"
            type="number"
            min="1"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="tx-desc">Description</label>{' '}
          <input
            id="tx-desc"
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <button type="submit" disabled={isSubmitting} aria-busy={isSubmitting}>
          {isSubmitting ? 'Processing…' : 'Submit'}
        </button>
      </form>

      <p role="status">{getStatusMessage(status)}</p>

      {status.kind === 'posted' && (
        <p style={{ color: 'green' }}>New balance: {formatInr(status.newBalance)}</p>
      )}
    </div>
  );
};
