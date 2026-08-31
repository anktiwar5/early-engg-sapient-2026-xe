import type { TransactionStatus } from '../types/transaction.types';

// User-facing text for each status. The switch is exhaustive: add a variant to
// TransactionStatus without handling it here and `rest` stops being `never`,
// which is a compile error rather than something that reaches runtime.
export function getStatusMessage(status: TransactionStatus): string {
  switch (status.kind) {
    case 'idle':
      return 'Ready to submit';
    case 'submitting':
      return 'Processing…';
    case 'posted':
      return 'Transaction posted';
    case 'failed':
      return status.reason;
    default: {
      const rest: never = status;
      throw new Error(`Unhandled transaction status: ${JSON.stringify(rest)}`);
    }
  }
}
