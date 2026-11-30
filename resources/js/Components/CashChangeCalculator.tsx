import React from 'react';
import { formatMoney } from '../utils/formatters';

interface CashChangeCalculatorProps {
  /** Amount being charged in this payment, in bolivianos. */
  amountDue: number;
  /** Cash handed over by the client, as typed. */
  value: string;
  onChange: (value: string) => void;
  error?: string;
}

const toCents = (value: string | number): number => {
  const parsed = typeof value === 'number' ? value : parseFloat(value.replace(',', '.'));

  return Number.isFinite(parsed) ? Math.round(parsed * 100) : 0;
};

/**
 * Helper for cash payments: the cashier types what the client handed over and sees the change
 * to give back (or how much is missing). The value is sent with the payment and printed on the receipt.
 */
export function CashChangeCalculator({ amountDue, value: tendered, onChange, error }: CashChangeCalculatorProps) {
  const dueCents = toCents(amountDue);
  const tenderedCents = toCents(tendered);
  const hasTendered = tendered.trim() !== '' && tenderedCents > 0;
  const differenceCents = tenderedCents - dueCents;

  return (
    <div className="grid grid-cols-1 gap-3 rounded-lg border border-surface-container-high/60 bg-surface-container-lowest p-3 sm:grid-cols-2 sm:items-end">
      <label className="block text-xs font-semibold text-on-surface">
        Efectivo entregado por el cliente (Bs)
        <input
          type="number"
          step="0.01"
          min="0"
          inputMode="decimal"
          value={tendered}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Opcional"
          className="mt-1.5 w-full rounded-lg bg-surface-container-low px-3 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
        />
        {error && <span className="mt-1 block text-[11px] font-semibold text-error">{error}</span>}
      </label>
      <div
        aria-live="polite"
        className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-bold ${
          !hasTendered
            ? 'bg-surface-container text-on-surface-variant'
            : differenceCents >= 0
              ? 'bg-secondary-container text-on-secondary-container'
              : 'bg-error-container text-on-error-container'
        }`}
      >
        <span>{!hasTendered ? 'Cambio a entregar' : differenceCents >= 0 ? 'Cambio a entregar' : 'Falta'}</span>
        <span>{hasTendered ? formatMoney(Math.abs(differenceCents) / 100) : '—'}</span>
      </div>
    </div>
  );
}
