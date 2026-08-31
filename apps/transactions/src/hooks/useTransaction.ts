import { useCallback, useRef, useState } from 'react';
import type { TransactionFormData, TransactionStatus } from '../types/transaction.types';
import { ApiError, getAccount, postTransaction } from '../lib/api';

interface Options {
  // Called after a transaction posts, so the caller can refresh balance + history.
  onPosted?: () => void;
}

export interface UseTransaction {
  status: TransactionStatus;
  submit: (data: TransactionFormData) => Promise<void>;
}

// Owns the submit lifecycle for one account: idle -> submitting -> posted | failed.
export function useTransaction(accountId: string, options: Options = {}): UseTransaction {
  const [status, setStatus] = useState<TransactionStatus>({ kind: 'idle' });

  // One idempotency key per attempt. Reused if a submit is retried after failure
  // (so the backend can dedupe a retry), rotated once a transaction posts.
  const keyRef = useRef<string>(crypto.randomUUID());
  const { onPosted } = options;

  const submit = useCallback(
    async (data: TransactionFormData): Promise<void> => {
      setStatus({ kind: 'submitting' });
      try {
        const result = await postTransaction({ ...data, accountId }, keyRef.current);

        // POST doesn't return the balance, so read the account back for it.
        const account = await getAccount(accountId);

        keyRef.current = crypto.randomUUID();
        setStatus({
          kind: 'posted',
          transactionId: result.transactionId,
          newBalance: account.balance,
        });
        onPosted?.();
      } catch (err) {
        const reason =
          err instanceof ApiError
            ? err.message
            : err instanceof Error
              ? err.message
              : 'Something went wrong';
        setStatus({ kind: 'failed', reason });
      }
    },
    [accountId, onPosted],
  );

  return { status, submit };
}
