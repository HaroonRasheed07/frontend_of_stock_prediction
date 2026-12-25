import assert from 'node:assert/strict';
import { calculateAtrPosition } from '../src/lib/atr-position-sizing.ts';

const longResult = calculateAtrPosition({
  accountBalance: 10000,
  riskPercent: 0.5,
  entryPrice: 100,
  atr: 2.5,
  multiplier: 1.5,
  direction: 'long',
});

assert.equal(longResult.stopDistance, 3.75);
assert.equal(longResult.stopPrice, 96.25);
assert.equal(longResult.riskPerShare, 3.75);
assert.equal(longResult.riskBudget, 50);
assert.equal(longResult.wholeShares, 13);
assert.equal(longResult.plannedRisk, 48.75);

const shortResult = calculateAtrPosition({
  accountBalance: 10000,
  riskPercent: 0.5,
  entryPrice: 100,
  atr: 2.5,
  multiplier: 1.5,
  direction: 'short',
});

assert.equal(shortResult.stopPrice, 103.75);
assert.equal(shortResult.riskPerShare, 3.75);
assert.equal(shortResult.wholeShares, 13);
assert.equal(shortResult.plannedRisk, 48.75);

const insufficient = calculateAtrPosition({
  accountBalance: 100,
  riskPercent: 0.1,
  entryPrice: 100,
  atr: 2.5,
  multiplier: 1.5,
  direction: 'long',
});

assert.equal(insufficient.riskBudget, 0.1);
assert.equal(insufficient.wholeShares, 0);
assert.equal(insufficient.insufficientBudget, true);

const invalid = calculateAtrPosition({
  accountBalance: 10000,
  riskPercent: 0,
  entryPrice: 100,
  atr: 2.5,
  multiplier: 1.5,
  direction: 'long',
});

assert.equal(invalid.inputsValid, false);
assert.equal(invalid.canCalculate, false);

const invalidLongStop = calculateAtrPosition({
  accountBalance: 10000,
  riskPercent: 0.5,
  entryPrice: 100,
  atr: 100,
  multiplier: 1.5,
  direction: 'long',
});

assert.equal(invalidLongStop.canCalculate, false);

console.log('ATR calculator checks passed');
