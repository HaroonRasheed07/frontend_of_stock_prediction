'use client';

import { useState } from 'react';
import {
  calculateAtrPosition,
  type AtrPositionDirection,
} from '@/lib/atr-position-sizing';

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 2,
});

const sharesFormat = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

export function AtrPositionCalculator() {
  const [accountBalance, setAccountBalance] = useState('10000');
  const [riskPercent, setRiskPercent] = useState('0.5');
  const [entryPrice, setEntryPrice] = useState('100');
  const [atr, setAtr] = useState('2.5');
  const [multiplier, setMultiplier] = useState('1.5');
  const [direction, setDirection] = useState<AtrPositionDirection>('long');

  const result = calculateAtrPosition({
    accountBalance: Number(accountBalance),
    riskPercent: Number(riskPercent),
    entryPrice: Number(entryPrice),
    atr: Number(atr),
    multiplier: Number(multiplier),
    direction,
  });

  const fields = [
    { id: 'atr-account-balance', label: 'Account balance ($)', value: accountBalance, update: setAccountBalance, step: '100' },
    { id: 'atr-risk-percent', label: 'Risk budget (%)', value: riskPercent, update: setRiskPercent, step: '0.1' },
    { id: 'atr-entry-price', label: 'Entry price ($)', value: entryPrice, update: setEntryPrice, step: '0.01' },
    { id: 'atr-value', label: 'ATR value ($)', value: atr, update: setAtr, step: '0.01' },
    { id: 'atr-multiplier', label: 'ATR multiplier', value: multiplier, update: setMultiplier, step: '0.1' },
  ];

  return (
    <section
      aria-labelledby="atr-position-calculator-heading"
      className="not-prose my-6 rounded-xl border border-border/60 bg-muted/30 p-4 sm:p-6"
    >
      <h3 id="atr-position-calculator-heading" className="text-lg font-semibold">
        ATR position-size calculator
      </h3>
      <p className="mt-1 text-sm text-muted-foreground">
        Adjust the example inputs to see how stop distance affects a hypothetical whole-share position.
      </p>

      <fieldset className="mt-4">
        <legend className="mb-2 text-sm font-medium">Position direction</legend>
        <div className="inline-flex rounded-md border border-input bg-background p-1">
          {(['long', 'short'] as const).map((option) => (
            <label
              key={option}
              className={`cursor-pointer rounded px-3 py-1.5 text-sm font-medium ${
                direction === option ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'
              }`}
            >
              <input
                type="radio"
                name="atr-position-direction"
                value={option}
                checked={direction === option}
                onChange={() => setDirection(option)}
                className="sr-only"
              />
              {option === 'long' ? 'Long' : 'Short'}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {fields.map((field) => (
          <div key={field.id}>
            <label htmlFor={field.id} className="mb-1 block text-sm font-medium">{field.label}</label>
            <input
              id={field.id}
              type="number"
              min="0"
              step={field.step}
              inputMode="decimal"
              value={field.value}
              onChange={(event) => field.update(event.target.value)}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"
            />
          </div>
        ))}
      </div>

      {!result.inputsValid || !result.canCalculate ? (
        <p role="alert" className="mt-4 text-sm text-destructive">
          {direction === 'long'
            ? 'Enter positive values for all fields, a risk budget no greater than 100%, and an entry price above the calculated stop.'
            : 'Enter positive values for all fields and a risk budget no greater than 100%.'}
        </p>
      ) : (
        <>
          {result.insufficientBudget && (
            <p role="status" className="mt-4 text-sm text-amber-700 dark:text-amber-400">
              The dollar risk budget cannot support one whole share at this stop distance.
            </p>
          )}
          <dl aria-live="polite" className="mt-4 grid gap-3 sm:grid-cols-2">
            {[
              ['Stop-loss distance', currency.format(result.stopDistance)],
              [`${direction === 'long' ? 'Long' : 'Short'} stop price`, currency.format(result.stopPrice)],
              ['Maximum dollar risk', currency.format(result.riskBudget)],
              ['Risk per share', currency.format(result.riskPerShare)],
              ['Maximum whole-share size', sharesFormat.format(result.wholeShares)],
              ['Estimated planned risk', currency.format(result.plannedRisk)],
            ].map(([label, value]) => (
              <div key={label} className="rounded-lg border border-border/60 bg-card p-3">
                <dt className="text-xs text-muted-foreground">{label}</dt>
                <dd className="mt-1 font-semibold tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
      <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
        Educational illustration only. This calculator does not place trades or account for fees, slippage, gaps,
        taxes, fractional-share rules or changes in volatility. Actual losses can exceed the planned amount.
      </p>
    </section>
  );
}
