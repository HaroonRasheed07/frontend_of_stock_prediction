export type AtrPositionDirection = 'long' | 'short';

export interface AtrPositionInputs {
  accountBalance: number;
  riskPercent: number;
  entryPrice: number;
  atr: number;
  multiplier: number;
  direction: AtrPositionDirection;
}

export interface AtrPositionResult {
  inputsValid: boolean;
  canCalculate: boolean;
  insufficientBudget: boolean;
  stopDistance: number;
  stopPrice: number;
  riskPerShare: number;
  riskBudget: number;
  wholeShares: number;
  plannedRisk: number;
}

export function calculateAtrPosition(inputs: AtrPositionInputs): AtrPositionResult {
  const { accountBalance, riskPercent, entryPrice, atr, multiplier, direction } = inputs;
  const values = [accountBalance, riskPercent, entryPrice, atr, multiplier];
  const inputsValid =
    values.every(Number.isFinite) &&
    accountBalance > 0 &&
    riskPercent > 0 &&
    riskPercent <= 100 &&
    entryPrice > 0 &&
    atr > 0 &&
    multiplier > 0;

  const stopDistance = atr * multiplier;
  const stopPrice =
    direction === 'long' ? entryPrice - stopDistance : entryPrice + stopDistance;
  const riskPerShare = Math.abs(stopPrice - entryPrice);
  const riskBudget = accountBalance * (riskPercent / 100);
  const stopPriceValid =
    Number.isFinite(stopPrice) &&
    (direction === 'short' || stopPrice > 0);
  const canCalculate =
    inputsValid &&
    Number.isFinite(stopDistance) &&
    Number.isFinite(riskBudget) &&
    Number.isFinite(riskPerShare) &&
    riskPerShare > 0 &&
    stopPriceValid;
  const wholeShares =
    canCalculate && riskPerShare > 0
      ? Math.max(0, Math.floor(riskBudget / riskPerShare))
      : 0;

  return {
    inputsValid,
    canCalculate,
    insufficientBudget: canCalculate && wholeShares === 0,
    stopDistance,
    stopPrice,
    riskPerShare,
    riskBudget,
    wholeShares,
    plannedRisk: wholeShares * riskPerShare,
  };
}
