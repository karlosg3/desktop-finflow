/**
 * Nu-Box ("Caixinha") compound interest engine.
 *
 * Nubank's Caixinha pays ~100% of the CDI rate, compounded daily (including weekends,
 * unlike traditional savings accounts which only credit on the deposit anniversary).
 * With the CDI/Selic near 13-14% p.a. as of mid-2026, 13% p.a. is used as the default
 * yield. See docs/06_WII_V2_REBUILD_PLAN.md §6 item 3 for the product decision.
 *
 * This models gross yield only — no income-tax withholding (Brazilian fixed-income IR
 * follows a regressive table from 22.5% down to 15% based on holding period) is applied.
 */

export const NUBOX_DEFAULT_ANNUAL_YIELD_PCT = 13;

export const PROJECTION_HORIZONS_DAYS = [15, 30, 90, 365] as const;

const dailyRateFromAnnualPct = (annualPct: number): number => {
  const annualRate = annualPct / 100;
  return Math.pow(1 + annualRate, 1 / 365) - 1;
};

export const daysBetween = (from: Date, to: Date): number => {
  const ms = to.getTime() - from.getTime();
  return Math.max(0, ms / (1000 * 60 * 60 * 24));
};

/** Compounds `principal` forward by `days` calendar days at `annualPct` p.a. */
export const compoundForward = (principal: number, annualPct: number, days: number): number => {
  if (principal <= 0 || days <= 0) return principal;
  const dailyRate = dailyRateFromAnnualPct(annualPct);
  return principal * Math.pow(1 + dailyRate, days);
};

/** Settles interest accrued between `lastAccrualAt` and `now` into the balance. */
export const accrueToNow = (
  principal: number,
  annualPct: number,
  lastAccrualAt: Date,
  now: Date = new Date()
): number => compoundForward(principal, annualPct, daysBetween(lastAccrualAt, now));

export interface BoxProjection {
  days: number;
  amount: number;
  gained: number;
}

/** Forward projections from `currentAmount`, ignoring any future deposits/withdrawals. */
export const projectBox = (currentAmount: number, annualPct: number): BoxProjection[] =>
  PROJECTION_HORIZONS_DAYS.map((days) => {
    const amount = compoundForward(currentAmount, annualPct, days);
    return { days, amount, gained: amount - currentAmount };
  });
